#!/usr/bin/env python3
"""
Automated QA Validator for Fern-Style Storyboard-First Documentaries.

Implements pre-render QA gates G1-G5 (+ composition hygiene checks):
  1. Schema validity (`fern_beatsheet.json` contract)
  2. Exact narration coverage (contiguous timing, optional word-level verbatim match)
  3. Zero `EXTRA_POOL` round-robin filler & zero `rejected_media.md` / unapproved stock refs
  4. Zero `> 5.0 s` unsplit static holds & zero `< 0.40 s` micro-flashes
  5. `<= 1` raw clip reuse (`worldSetId` persistent set reuse is encouraged!)
  6. Semantic `literalSubject` / `worldSetId` completeness & off-domain asset guard
  7. Palette tokens discipline (`#RRGGBB`, <= 3 narrative accents, no neon rainbow slop)

Usage:
  python scripts/doc_pipeline/validate_fern.py \
    --beatsheet src/videos/<slug>/fern_beatsheet.json \
    [--composition-dir src/videos/<slug>] \
    [--words words.json] \
    [--world-bible world_bible.json] \
    [--rejected-md .agents/skills/faceless-documentary/references/rejected_media.md] \
    [--max-hold-sec 5.0] \
    [--max-gap-sec 0.02] \
    [--strict-assets] \
    [--json]
"""

from __future__ import annotations

import argparse
import colorsys
import json
import os
import re
import sys
from collections import Counter
from typing import Any, Dict, List, Optional, Set, Tuple

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_REJECTED_MD = os.path.join(
    REPO_ROOT, ".agents", "skills", "faceless-documentary", "references", "rejected_media.md"
)

VALID_ENGINES = {"A_threejs", "B_omni_i2v", "C_depth25d", "D_diegetic_rig"}
HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
HEX_ANY_RE = re.compile(r"#[0-9A-Fa-f]{6}\b")
WORLD_SET_ID_RE = re.compile(r"^set_[a-z0-9_]+$")
BEAT_ID_RE = re.compile(r"^b[0-9]{3}[a-z]?$")
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v"}
ASSET_FILE_RE = re.compile(r"[A-Za-z0-9_./\\-]+\.(?:mp4|mov|webm|mkv|avi|jpg|jpeg|png|webp|mp3|wav)", re.IGNORECASE)
EXTRA_POOL_RE = re.compile(r"\bEXTRA_POOL\b", re.IGNORECASE)
NEGATION_CONTEXT_RE = re.compile(r"\b(?:zero|no|never|ban(?:ned)?|without|forbid(?:den)?|block(?:ed)?|anti|reject(?:ed)?)\b", re.IGNORECASE)

VAGUE_SUBJECT_RE = re.compile(
    r"\b(?:tech\s+vibe|generic\s+hacker|random\s+office|cool\s+background|"
    r"stock\s+footage|b-?roll\s+filler|placeholder|tbd|todo)\b",
    re.IGNORECASE,
)
STATIC_CAMERA_VALUES = {"", "none", "static", "hold", "freeze", "frozen", "still", "n/a", "na", "tbd", "todo"}

OFF_DOMAIN_TOKENS = (
    "satellite",
    "cleanroom",
    "factory",
    "tractor",
    "tbilisi",
    "gondola",
    "scooter",
    "capitol",
    "supermarket",
    "grocery",
    "turbine",
    "microscope",
    "baxter",
    "airport",
)

FALLBACK_REJECTED_BASENAMES = {
    "v6_office_dev_4k.mp4",
    "v6_datacenter_clean1.mp4",
    "factory_assembly_line.mp4",
    "solar_array_cleanroom.mp4",
    "tbilisi_street_life.mp4",
    "airport_crowd.mp4",
    "river_aerial.mp4",
    "robot_lab_baxter.mp4",
    "v6_empty_office.mp4",
    "ever_moving_city.mp4",
    "office_workspace.mp4",
    "supercomputer_sim.mp4",
    "innovation_desk.mp4",
    "earth_night_lights.mp4",
    "protest_washington.mp4",
    "flow_a1_09_drama_arguing.mp4",
}

STOPWORDS = {
    "the", "and", "for", "that", "this", "with", "from", "into", "over", "under",
    "are", "was", "were", "been", "have", "has", "had", "not", "but", "just",
    "then", "than", "when", "what", "who", "its", "their", "they", "them",
    "your", "you", "our", "his", "her", "she", "him", "will", "would", "can",
    "could", "about", "like", "out", "all", "one", "two", "very", "more",
}


def _norm_path(p: str) -> str:
    return p.strip().replace("\\", "/").lstrip("./").lower()


def _safe_relpath(fp: str, base: str) -> str:
    try:
        return os.path.relpath(fp, base).replace("\\", "/")
    except ValueError:
        return os.path.abspath(fp).replace("\\", "/")


def _tokenize(text: str) -> List[str]:
    clean = re.sub(r"['’]", "", text.lower())
    return [t for t in re.findall(r"[a-z0-9]+", clean) if t]


def _stem(tok: str) -> str:
    for suf in ("ization", "ation", "ment", "ness", "ing", "ers", "ies", "ed", "es", "s"):
        if len(tok) > len(suf) + 2 and tok.endswith(suf):
            if suf == "ies":
                return tok[:-3] + "y"
            return tok[: -len(suf)]
    return tok


def _tokens_match(a: str, b: str) -> bool:
    if a == b:
        return True
    sa, sb = _stem(a), _stem(b)
    if sa == sb and len(sa) >= 3:
        return True
    if min(len(a), len(b)) >= 5 and a[:5] == b[:5]:
        return True
    return False


def _is_comment_line(line: str) -> bool:
    s = line.strip()
    return s.startswith(("//", "/*", "*", "#", "<!--"))


def parse_rejected_media(md_path: Optional[str]) -> Tuple[Set[str], Set[str], Set[str], Set[str]]:
    """Parse REJECT/EXCLUDE and RESTRICT entries from rejected_media.md."""
    rej_paths: Set[str] = set()
    rej_bases: Set[str] = set(FALLBACK_REJECTED_BASENAMES)
    res_paths: Set[str] = set()
    res_bases: Set[str] = set()

    if not md_path or not os.path.isfile(md_path):
        return rej_paths, rej_bases, res_paths, res_bases

    with open(md_path, "r", encoding="utf-8") as f:
        for line in f:
            s = line.strip()
            if not s.startswith("|") or s.startswith("|---") or s.startswith("| :---"):
                continue
            cols = [c.strip() for c in s.strip("|").split("|")]
            if len(cols) < 3:
                continue
            asset_col, status_col = cols[0], cols[2].upper()
            if "FIXED" in status_col and "REJECT" not in status_col and "EXCLUDE" not in status_col:
                continue
            matches = ASSET_FILE_RE.findall(asset_col)
            if not matches:
                continue
            if "REJECT" in status_col or "EXCLUDE" in status_col:
                for m in matches:
                    np = _norm_path(m)
                    rej_paths.add(np)
                    rej_bases.add(os.path.basename(np))
            elif "RESTRICT" in status_col:
                for m in matches:
                    np = _norm_path(m)
                    res_paths.add(np)
                    res_bases.add(os.path.basename(np))

    return rej_paths, rej_bases, res_paths, res_bases


def _load_word_timings(words_path: str) -> List[Tuple[str, float, float]]:
    """Load word timestamps from Whisper words.json or spliced audio_events.json."""
    with open(words_path, "r", encoding="utf-8") as f:
        raw = json.load(f)

    out: List[Tuple[str, float, float]] = []

    def _push_word(obj: Dict[str, Any]) -> None:
        txt = obj.get("word") or obj.get("text") or ""
        if not isinstance(txt, str) or not txt.strip():
            return
        if "start" in obj and "end" in obj:
            s, e = float(obj["start"]), float(obj["end"])
        elif "startSec" in obj and "endSec" in obj:
            s, e = float(obj["startSec"]), float(obj["endSec"])
        elif "startMs" in obj and "endMs" in obj:
            s, e = float(obj["startMs"]) / 1000.0, float(obj["endMs"]) / 1000.0
        elif "ms" in obj and "endMs" in obj:
            s, e = float(obj["ms"]) / 1000.0, float(obj["endMs"]) / 1000.0
        else:
            return
        for tok in _tokenize(txt):
            out.append((tok, s, e))

    if isinstance(raw, list):
        for item in raw:
            if isinstance(item, dict):
                _push_word(item)
    elif isinstance(raw, dict):
        if isinstance(raw.get("words"), list):
            for item in raw["words"]:
                if isinstance(item, dict):
                    _push_word(item)
        elif isinstance(raw.get("segments"), list):
            for seg in raw["segments"]:
                if not isinstance(seg, dict):
                    continue
                if isinstance(seg.get("words"), list) and seg["words"]:
                    for item in seg["words"]:
                        if isinstance(item, dict):
                            _push_word(item)
                else:
                    txt = seg.get("text", "")
                    if "ms" in seg and "endMs" in seg:
                        s, e = float(seg["ms"]) / 1000.0, float(seg["endMs"]) / 1000.0
                    elif "start" in seg and "end" in seg:
                        s, e = float(seg["start"]), float(seg["end"])
                    else:
                        continue
                    toks = _tokenize(str(txt))
                    if toks:
                        step = max(0.01, (e - s) / len(toks))
                        for i, tok in enumerate(toks):
                            out.append((tok, s + i * step, s + (i + 1) * step))
    return out


def check_schema(data: Any) -> Tuple[List[str], List[str]]:
    errors: List[str] = []
    warnings: List[str] = []

    if not isinstance(data, dict):
        return ["Beat sheet root must be a JSON object."], warnings

    for key in ("projectId", "fps", "worldBibleRef", "totalDurationSec", "worldSets", "beats"):
        if key not in data or data[key] in (None, ""):
            errors.append(f"[schema] Missing required top-level key: '{key}'")

    fps = data.get("fps")
    if fps is not None:
        if not isinstance(fps, int) or isinstance(fps, bool) or fps <= 0:
            errors.append(f"[schema] 'fps' must be a positive integer, got {fps!r}")
        elif fps != 60:
            warnings.append(f"[schema] 'fps' is {fps} (workspace standard is 60)")

    tot = data.get("totalDurationSec")
    if tot is not None and (not isinstance(tot, (int, float)) or isinstance(tot, bool) or tot <= 0):
        errors.append(f"[schema] 'totalDurationSec' must be a positive number, got {tot!r}")

    world_set_ids: Set[str] = set()
    world_sets = data.get("worldSets")
    if not isinstance(world_sets, list) or len(world_sets) == 0:
        errors.append("[schema] 'worldSets' must be a non-empty array")
    else:
        for i, ws in enumerate(world_sets):
            if not isinstance(ws, dict):
                errors.append(f"[schema] worldSets[{i}] must be an object")
                continue
            for rk in ("worldSetId", "description", "primaryEngine", "lightingMood", "paletteAccent"):
                if rk not in ws or not str(ws[rk]).strip():
                    errors.append(f"[schema] worldSets[{i}] missing required key '{rk}'")
            wsid = str(ws.get("worldSetId", ""))
            if wsid:
                if not WORLD_SET_ID_RE.match(wsid):
                    errors.append(f"[schema] worldSets[{i}].worldSetId {wsid!r} must match ^set_[a-z0-9_]+$")
                if wsid in world_set_ids:
                    errors.append(f"[schema] Duplicate worldSetId: {wsid!r}")
                world_set_ids.add(wsid)
            eng = ws.get("primaryEngine")
            if eng is not None and eng not in VALID_ENGINES:
                errors.append(f"[schema] worldSets[{i}].primaryEngine {eng!r} not in {sorted(VALID_ENGINES)}")
            desc = str(ws.get("description", ""))
            if desc and len(desc.strip()) < 8:
                errors.append(f"[schema] worldSets[{i}].description too short (<8 chars)")
            acc = str(ws.get("paletteAccent", ""))
            if acc and not HEX_RE.match(acc):
                errors.append(f"[schema] worldSets[{i}].paletteAccent {acc!r} must be #RRGGBB")

    beats = data.get("beats")
    if not isinstance(beats, list) or len(beats) == 0:
        errors.append("[schema] 'beats' must be a non-empty array")
        return errors, warnings

    seen_ids: Set[str] = set()
    req_beat_keys = (
        "id",
        "startSec",
        "endSec",
        "narrationQuote",
        "literalSubject",
        "visualEngine",
        "worldSetId",
        "cameraMove",
        "matchCutFromPrev",
        "startFramePrompt",
        "endFramePrompt",
        "sfxCue",
        "bannedStockCheck",
    )
    for i, b in enumerate(beats):
        if not isinstance(b, dict):
            errors.append(f"[schema] beats[{i}] must be an object")
            continue
        bid = str(b.get("id", f"index_{i}"))
        for rk in req_beat_keys:
            if rk not in b:
                errors.append(f"[schema] Beat {bid}: missing required key '{rk}'")

        if "id" in b:
            raw_id = str(b["id"])
            if not BEAT_ID_RE.match(raw_id):
                errors.append(f"[schema] Beat id {raw_id!r} must match ^b[0-9]{{3}}[a-z]?$")
            if raw_id in seen_ids:
                errors.append(f"[schema] Duplicate beat id: {raw_id!r}")
            seen_ids.add(raw_id)

        s, e = b.get("startSec"), b.get("endSec")
        if isinstance(s, (int, float)) and isinstance(e, (int, float)) and not isinstance(s, bool) and not isinstance(e, bool):
            if s < 0:
                errors.append(f"[schema] Beat {bid}: startSec {s} < 0")
            if e <= s:
                errors.append(f"[schema] Beat {bid}: endSec {e} <= startSec {s}")
            if "durationSec" in b and isinstance(b["durationSec"], (int, float)) and not isinstance(b["durationSec"], bool):
                if abs(float(b["durationSec"]) - (float(e) - float(s))) > 0.05:
                    errors.append(
                        f"[schema] Beat {bid}: durationSec {b['durationSec']} != endSec - startSec ({e - s:.3f})"
                    )
        else:
            errors.append(f"[schema] Beat {bid}: startSec/endSec must be numbers")

        eng = b.get("visualEngine")
        if eng is not None and eng not in VALID_ENGINES:
            errors.append(f"[schema] Beat {bid}: visualEngine {eng!r} not in {sorted(VALID_ENGINES)}")

        wsid = b.get("worldSetId")
        if wsid and world_set_ids and wsid not in world_set_ids:
            errors.append(f"[schema] Beat {bid}: worldSetId {wsid!r} not declared in worldSets")

        nq = b.get("narrationQuote")
        if not isinstance(nq, str) or len(nq.strip()) < 3:
            errors.append(f"[schema] Beat {bid}: narrationQuote must be >= 3 chars")

        is_ev = bool(b.get("isPrimaryEvidence", False))
        ev_label = b.get("evidenceLabel")
        if is_ev and (not isinstance(ev_label, str) or not ev_label.strip()):
            errors.append(f"[schema] Beat {bid}: isPrimaryEvidence=true requires non-empty evidenceLabel")

        sfp = b.get("startFramePrompt")
        if sfp is not None and not isinstance(sfp, str):
            errors.append(f"[schema] Beat {bid}: startFramePrompt must be string or null")
        elif eng in {"B_omni_i2v", "C_depth25d"} and not is_ev and (sfp is None or not sfp.strip()):
            errors.append(f"[schema] Beat {bid}: engine {eng} requires startFramePrompt (unless isPrimaryEvidence=true)")

        efp = b.get("endFramePrompt")
        if efp is not None and not isinstance(efp, str):
            errors.append(f"[schema] Beat {bid}: endFramePrompt must be string or null")

        sfx = b.get("sfxCue")
        if not isinstance(sfx, str) or not sfx.strip():
            errors.append(f"[schema] Beat {bid}: sfxCue must be a non-empty string (use 'NONE' if silent)")

        bsc = b.get("bannedStockCheck")
        if not isinstance(bsc, dict):
            errors.append(f"[schema] Beat {bid}: bannedStockCheck must be an object")
        else:
            if bsc.get("usesGenericStock") is not False:
                errors.append(f"[schema] Beat {bid}: bannedStockCheck.usesGenericStock must be false")
            if bsc.get("verifiedAgainstRejectedList") is not True:
                errors.append(f"[schema] Beat {bid}: bannedStockCheck.verifiedAgainstRejectedList must be true")
            score = bsc.get("semanticAlignmentSelfScore")
            if not isinstance(score, int) or isinstance(score, bool) or score not in (4, 5):
                errors.append(f"[schema] Beat {bid}: semanticAlignmentSelfScore must be integer 4 or 5, got {score!r}")
            rat = bsc.get("rationale")
            if not isinstance(rat, str) or len(rat.strip()) < 10:
                errors.append(f"[schema] Beat {bid}: bannedStockCheck.rationale must be >= 10 chars")

    return errors, warnings


def check_narration_coverage(
    data: Dict[str, Any], words_path: Optional[str], max_gap_sec: float
) -> Tuple[List[str], List[str], Dict[str, Any]]:
    errors: List[str] = []
    warnings: List[str] = []
    stats: Dict[str, Any] = {}

    beats = [b for b in data.get("beats", []) if isinstance(b, dict)]
    if not beats:
        return errors, warnings, stats

    valid_beats = [
        b for b in beats
        if isinstance(b.get("startSec"), (int, float)) and isinstance(b.get("endSec"), (int, float))
    ]
    if not valid_beats:
        return errors, warnings, stats

    sorted_beats = sorted(valid_beats, key=lambda b: (float(b["startSec"]), float(b["endSec"])))
    if [b.get("id") for b in sorted_beats] != [b.get("id") for b in valid_beats]:
        errors.append("[narration_coverage] Beats array is not sorted chronologically by startSec")

    first_s = float(sorted_beats[0]["startSec"])
    if abs(first_s) > 0.05:
        errors.append(f"[narration_coverage] First beat starts at {first_s:.3f}s (expected 0.000s ±0.05s)")

    total_dur = data.get("totalDurationSec")
    last_e = float(sorted_beats[-1]["endSec"])
    if isinstance(total_dur, (int, float)) and abs(last_e - float(total_dur)) > 0.05:
        errors.append(
            f"[narration_coverage] Last beat ends at {last_e:.3f}s != totalDurationSec {float(total_dur):.3f}s"
        )

    max_gap = 0.0
    max_overlap = 0.0
    for i in range(1, len(sorted_beats)):
        prev_b, cur_b = sorted_beats[i - 1], sorted_beats[i]
        diff = float(cur_b["startSec"]) - float(prev_b["endSec"])
        if diff > max_gap:
            max_gap = diff
        if diff < -max_overlap:
            max_overlap = -diff
        if diff > max_gap_sec + 1e-3:
            errors.append(
                f"[narration_coverage] Timeline gap of {diff:.3f}s between {prev_b.get('id')} "
                f"({prev_b['endSec']}) and {cur_b.get('id')} ({cur_b['startSec']}) > {max_gap_sec:.2f}s"
            )
        elif diff < -(max_gap_sec + 1e-3):
            errors.append(
                f"[narration_coverage] Timeline overlap of {-diff:.3f}s between {prev_b.get('id')} "
                f"({prev_b['endSec']}) and {cur_b.get('id')} ({cur_b['startSec']}) > {max_gap_sec:.2f}s"
            )

    stats["maxGapSec"] = round(max_gap, 4)
    stats["maxOverlapSec"] = round(max_overlap, 4)
    stats["coveredSpanSec"] = round(last_e - first_s, 3)

    if words_path:
        if not os.path.isfile(words_path):
            errors.append(f"[narration_coverage] --words file not found: {words_path}")
        else:
            words = _load_word_timings(words_path)
            if not words:
                errors.append(f"[narration_coverage] No timed words parsed from {words_path}")
            else:
                total_quote_toks = 0
                matched_quote_toks = 0
                for b in sorted_beats:
                    nq = str(b.get("narrationQuote", "")).strip()
                    if re.fullmatch(r"[\[(].*(?:silence|pause|music|sfx|black).*[\])]", nq, re.IGNORECASE):
                        continue
                    q_toks = _tokenize(nq)
                    if not q_toks:
                        continue
                    s = float(b["startSec"]) - 0.25
                    e = float(b["endSec"]) + 0.25
                    win_toks = {w for w, ws, we in words if we >= s and ws <= e}
                    hits = sum(1 for qt in q_toks if qt in win_toks or any(_tokens_match(qt, wt) for wt in win_toks))
                    total_quote_toks += len(q_toks)
                    matched_quote_toks += hits
                    ratio = hits / len(q_toks)
                    if ratio < 0.65:
                        errors.append(
                            f"[narration_coverage] Beat {b.get('id')}: narrationQuote matches only "
                            f"{hits}/{len(q_toks)} ({ratio:.0%}) words spoken in [{b['startSec']}s, {b['endSec']}s]"
                        )
                if total_quote_toks > 0:
                    overall = matched_quote_toks / total_quote_toks
                    stats["wordMatchPct"] = round(overall * 100.0, 2)
                    if overall < 0.98:
                        errors.append(
                            f"[narration_coverage] Overall verbatim word match {overall:.1%} < 98.0% "
                            f"({matched_quote_toks}/{total_quote_toks})"
                        )

    return errors, warnings, stats


def check_banned_and_rejected(
    data: Dict[str, Any],
    rejected_md: Optional[str],
    comp_dir: Optional[str],
    strict_assets: bool,
) -> Tuple[List[str], List[str]]:
    errors: List[str] = []
    warnings: List[str] = []

    rej_paths, rej_bases, res_paths, res_bases = parse_rejected_media(rejected_md)
    if rejected_md and not os.path.isfile(rejected_md):
        warnings.append(f"[banned_and_rejected] rejected_media.md not found at {rejected_md}; using fallback list.")

    # Check beatsheet JSON for any EXTRA_POOL reference (excluding explicit negation prose in rationale)
    for b in data.get("beats", []):
        if not isinstance(b, dict):
            continue
        bid = b.get("id", "?")
        for field in ("assetPath", "literalSubject", "cameraMove", "matchCutFromPrev", "startFramePrompt", "endFramePrompt"):
            val = b.get(field)
            if isinstance(val, str) and EXTRA_POOL_RE.search(val) and not NEGATION_CONTEXT_RE.search(val):
                errors.append(f"[banned_and_rejected] Beat {bid}.{field} references banned EXTRA_POOL")

        asset = b.get("assetPath")
        if not asset:
            continue
        if not isinstance(asset, str):
            errors.append(f"[banned_and_rejected] Beat {bid}: assetPath must be string or null")
            continue

        norm = _norm_path(asset)
        base = os.path.basename(norm)
        if norm in rej_paths or base in rej_bases or any(norm.endswith("/" + rp) for rp in rej_paths):
            errors.append(f"[banned_and_rejected] Beat {bid}: REJECTED media referenced -> {asset}")
        elif norm in res_paths or base in res_bases or any(norm.endswith("/" + rp) for rp in res_paths):
            warnings.append(f"[banned_and_rejected] Beat {bid}: RESTRICTED media used -> {asset} (verify wrapping/grading)")

        is_ev = bool(b.get("isPrimaryEvidence", False))
        ev_label = str(b.get("evidenceLabel") or "").strip()
        if "ai2027/video/" in norm and not (is_ev and ev_label):
            errors.append(
                f"[banned_and_rejected] Beat {bid}: legacy stock path '{asset}' banned unless "
                "isPrimaryEvidence=true with non-empty evidenceLabel"
            )

        if strict_assets:
            cand_paths = [
                asset,
                os.path.join(REPO_ROOT, asset),
                os.path.join(REPO_ROOT, "public", asset),
            ]
            if not any(os.path.isfile(c) for c in cand_paths):
                errors.append(f"[banned_and_rejected] Beat {bid}: --strict-assets missing file '{asset}'")

    for i, ws in enumerate(data.get("worldSets", [])):
        if isinstance(ws, dict) and isinstance(ws.get("styleRefImage"), str):
            sref = ws["styleRefImage"]
            snorm = _norm_path(sref)
            if snorm in rej_paths or os.path.basename(snorm) in rej_bases:
                errors.append(f"[banned_and_rejected] worldSets[{i}].styleRefImage references REJECTED media -> {sref}")

    if comp_dir:
        if not os.path.isdir(comp_dir):
            errors.append(f"[banned_and_rejected] --composition-dir not found: {comp_dir}")
        else:
            scan_exts = {".ts", ".tsx", ".js", ".mjs", ".cjs", ".py", ".json"}
            for root, dirs, files in os.walk(comp_dir):
                dirs[:] = [d for d in dirs if d not in {"node_modules", "__pycache__", ".git"}]
                for fn in files:
                    ext = os.path.splitext(fn)[1].lower()
                    if ext not in scan_exts:
                        continue
                    fp = os.path.join(root, fn)
                    rel = _safe_relpath(fp, REPO_ROOT)
                    with open(fp, "r", encoding="utf-8", errors="ignore") as f:
                        lines = f.readlines()
                    for ln_no, line in enumerate(lines, 1):
                        is_cmt = _is_comment_line(line)
                        is_neg = bool(NEGATION_CONTEXT_RE.search(line))
                        if EXTRA_POOL_RE.search(line) and not (is_cmt and is_neg):
                            errors.append(f"[banned_and_rejected] {rel}:{ln_no} references banned EXTRA_POOL")
                        if not is_cmt:
                            if ext in {".ts", ".tsx", ".js", ".mjs", ".cjs"}:
                                if "<EffectComposer" in line and not is_neg:
                                    errors.append(
                                        f"[banned_and_rejected] {rel}:{ln_no} uses swangle-unsafe <EffectComposer>"
                                    )
                                if "PMREMGenerator" in line and not is_neg:
                                    errors.append(
                                        f"[banned_and_rejected] {rel}:{ln_no} uses swangle-unsafe PMREMGenerator"
                                    )
                                if "clock.getDelta(" in line and not is_neg:
                                    errors.append(
                                        f"[banned_and_rejected] {rel}:{ln_no} uses non-deterministic clock.getDelta()"
                                    )
                                if "sweepPct" in line and not is_neg:
                                    warnings.append(
                                        f"[banned_and_rejected] {rel}:{ln_no} contains banned chart sheen token 'sweepPct'"
                                    )
                            if ext == ".py" and "def find_ms(" in line:
                                warnings.append(
                                    f"[banned_and_rejected] {rel}:{ln_no} defines find_ms() — verify word-level matching only!"
                                )
                        # Check rejected media filenames in string literals / JSON
                        if not (is_cmt and is_neg):
                            low = line.lower()
                            for rb in rej_bases:
                                if rb in low:
                                    errors.append(
                                        f"[banned_and_rejected] {rel}:{ln_no} references REJECTED media '{rb}'"
                                    )

    return errors, warnings


def _substates_cover_hold(beat: Dict[str, Any], start: float, end: float, max_hold_sec: float) -> bool:
    """Return True iff explicit subStates / internalStateShifts break [start, end] into spans <= max_hold_sec."""
    shifts = beat.get("internalStateShifts")
    if not isinstance(shifts, list) or not shifts:
        shifts = beat.get("subStates")
    if not isinstance(shifts, list) or not shifts:
        return False

    # Format A: list of {startSec, endSec}
    if all(isinstance(x, dict) and isinstance(x.get("startSec"), (int, float)) and isinstance(x.get("endSec"), (int, float)) for x in shifts):
        spans = sorted((float(x["startSec"]), float(x["endSec"])) for x in shifts)
        if abs(spans[0][0] - start) > 0.05 or abs(spans[-1][1] - end) > 0.05:
            return False
        prev_e = spans[0][0]
        for ss, se in spans:
            if ss - prev_e > 0.05 or se <= ss or (se - ss) > max_hold_sec + 1e-3:
                return False
            prev_e = se
        return True

    # Format B: list of cut-point timestamps {atSec}
    if all(isinstance(x, dict) and isinstance(x.get("atSec"), (int, float)) for x in shifts):
        pts = sorted({start, end} | {float(x["atSec"]) for x in shifts if start <= float(x["atSec"]) <= end})
        return all((pts[i + 1] - pts[i]) <= max_hold_sec + 1e-3 for i in range(len(pts) - 1))

    return False


def check_pacing_and_holds(
    data: Dict[str, Any], max_hold_sec: float, min_beat_sec: float
) -> Tuple[List[str], List[str], Dict[str, Any]]:
    errors: List[str] = []
    warnings: List[str] = []
    durs: List[float] = []

    for b in data.get("beats", []):
        if not isinstance(b, dict):
            continue
        bid = b.get("id", "?")
        s, e = b.get("startSec"), b.get("endSec")
        if not (isinstance(s, (int, float)) and isinstance(e, (int, float))):
            continue
        sf, ef = float(s), float(e)
        dur = ef - sf
        durs.append(dur)

        if dur < min_beat_sec - 1e-3:
            errors.append(
                f"[pacing_holds] Beat {bid}: micro-flash duration {dur:.3f}s < {min_beat_sec:.2f}s minimum"
            )
        if dur > max_hold_sec + 1e-3:
            if not _substates_cover_hold(b, sf, ef, max_hold_sec):
                errors.append(
                    f"[pacing_holds] Beat {bid}: hold duration {dur:.3f}s > {max_hold_sec:.2f}s "
                    "without subStates/internalStateShifts breaking every span <= 5.0s"
                )
            else:
                warnings.append(
                    f"[pacing_holds] Beat {bid}: duration {dur:.3f}s > {max_hold_sec:.2f}s (allowed via subStates)"
                )

        cam = str(b.get("cameraMove", "")).strip()
        if cam.lower() in STATIC_CAMERA_VALUES or len(cam) < 4:
            errors.append(
                f"[pacing_holds] Beat {bid}: cameraMove {cam!r} is empty/static — every beat needs camera or state motion"
            )

    stats: Dict[str, Any] = {}
    if durs:
        durs_sorted = sorted(durs)
        mid = len(durs_sorted) // 2
        med = durs_sorted[mid] if len(durs_sorted) % 2 else (durs_sorted[mid - 1] + durs_sorted[mid]) / 2.0
        stats = {
            "beatCount": len(durs),
            "meanSec": round(sum(durs) / len(durs), 3),
            "medianSec": round(med, 3),
            "maxSec": round(max(durs), 3),
            "minSec": round(min(durs), 3),
        }
        if stats["meanSec"] > 4.2:
            warnings.append(f"[pacing_holds] Mean beat duration {stats['meanSec']}s exceeds Fern 2.5-4.0s target")
    return errors, warnings, stats


def check_clip_reuse(data: Dict[str, Any]) -> Tuple[List[str], List[str], Dict[str, Any]]:
    errors: List[str] = []
    warnings: List[str] = []
    asset_counter: Counter[str] = Counter()
    video_base_counter: Counter[str] = Counter()
    asset_beats: Dict[str, List[str]] = {}
    video_base_beats: Dict[str, List[str]] = {}
    world_set_counter: Counter[str] = Counter()

    for b in data.get("beats", []):
        if not isinstance(b, dict):
            continue
        bid = str(b.get("id", "?"))
        wsid = b.get("worldSetId")
        if isinstance(wsid, str) and wsid:
            world_set_counter[wsid] += 1

        asset = b.get("assetPath")
        if not asset or not isinstance(asset, str):
            continue
        norm = _norm_path(asset)
        asset_counter[norm] += 1
        asset_beats.setdefault(norm, []).append(bid)

        ext = os.path.splitext(norm)[1].lower()
        if ext in VIDEO_EXTS:
            base = os.path.basename(norm)
            video_base_counter[base] += 1
            video_base_beats.setdefault(base, []).append(bid)

    for norm, cnt in asset_counter.items():
        if cnt > 1:
            errors.append(
                f"[clip_reuse] assetPath reused {cnt}x (max 1): '{norm}' in beats {asset_beats[norm]}"
            )

    for base, cnt in video_base_counter.items():
        if cnt > 1:
            # Avoid duplicate identical message if exact same beat list already reported above
            same_as_path = any(
                cnt == asset_counter[p] and video_base_beats[base] == asset_beats[p]
                for p in asset_counter
                if os.path.basename(p) == base
            )
            if not same_as_path:
                errors.append(
                    f"[clip_reuse] raw video clip basename reused {cnt}x (max 1): '{base}' in beats {video_base_beats[base]}"
                )

    stats = {
        "uniqueAssets": len(asset_counter),
        "maxAssetReuse": max(asset_counter.values()) if asset_counter else 0,
        "uniqueWorldSetsUsed": len(world_set_counter),
        "worldSetCounts": dict(world_set_counter),
    }
    return errors, warnings, stats


def check_semantic_completeness(data: Dict[str, Any]) -> Tuple[List[str], List[str]]:
    errors: List[str] = []
    warnings: List[str] = []
    ws_ids = {
        str(ws.get("worldSetId"))
        for ws in data.get("worldSets", [])
        if isinstance(ws, dict) and ws.get("worldSetId")
    }

    for b in data.get("beats", []):
        if not isinstance(b, dict):
            continue
        bid = str(b.get("id", "?"))
        subj = str(b.get("literalSubject", "")).strip()
        if len(subj) < 12:
            errors.append(f"[semantic] Beat {bid}: literalSubject too short (<12 chars): {subj!r}")
        elif VAGUE_SUBJECT_RE.search(subj):
            errors.append(f"[semantic] Beat {bid}: literalSubject contains vague wallpaper phrasing: {subj!r}")

        wsid = str(b.get("worldSetId", ""))
        if not wsid or wsid not in ws_ids:
            errors.append(f"[semantic] Beat {bid}: invalid/missing worldSetId {wsid!r}")

        mc = str(b.get("matchCutFromPrev", "")).strip()
        if len(mc) < 3:
            errors.append(f"[semantic] Beat {bid}: matchCutFromPrev must be populated (>=3 chars)")

        nq = str(b.get("narrationQuote", ""))
        sfp = str(b.get("startFramePrompt") or "")
        ev_lbl = str(b.get("evidenceLabel") or "")
        visual_text = f"{subj} {sfp} {ev_lbl}"
        visual_toks = {t for t in _tokenize(visual_text) if t not in STOPWORDS}

        key_nouns = b.get("keyNouns")
        if isinstance(key_nouns, list) and key_nouns:
            kn_toks = [t for phrase in key_nouns for t in _tokenize(str(phrase)) if t not in STOPWORDS and len(t) >= 3]
            if kn_toks:
                overlap = any(
                    kt in visual_toks or any(_tokens_match(kt, vt) for vt in visual_toks)
                    for kt in kn_toks
                )
                if not overlap:
                    errors.append(
                        f"[semantic] Beat {bid}: zero semantic overlap between keyNouns {key_nouns} "
                        "and literalSubject/startFramePrompt"
                    )
        else:
            warnings.append(f"[semantic] Beat {bid}: keyNouns omitted (recommended for Tier-1 overlap checks)")

        # Off-domain asset filename guard: prevent cleanroom/factory/tbilisi mismatch when unspoken
        asset = b.get("assetPath")
        if isinstance(asset, str) and asset.strip():
            spoken_text = f"{nq} {' '.join(str(x) for x in (key_nouns or []))}"
            spoken_toks = set(_tokenize(spoken_text))
            base_low = os.path.basename(asset).lower()
            for tok in OFF_DOMAIN_TOKENS:
                if tok in base_low:
                    matched = tok in spoken_toks or any(_tokens_match(tok, st) for st in spoken_toks)
                    if not matched:
                        errors.append(
                            f"[semantic] Beat {bid}: off-domain asset token '{tok}' in '{asset}' "
                            f"not supported by narrationQuote {nq!r}"
                        )

    return errors, warnings


def _extract_palette_hexes(obj: Any, prefix: str = "") -> Dict[str, str]:
    out: Dict[str, str] = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            full_k = f"{prefix}.{k}" if prefix else str(k)
            if isinstance(v, str) and HEX_RE.match(v.strip()):
                out[full_k] = v.strip().upper()
            elif isinstance(v, (dict, list)):
                out.update(_extract_palette_hexes(v, full_k))
    return out


def _is_banned_neon(hex_code: str) -> bool:
    h_hex = hex_code.lstrip("#")
    r, g, b = int(h_hex[0:2], 16) / 255.0, int(h_hex[2:4], 16) / 255.0, int(h_hex[4:6], 16) / 255.0
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    hue_deg = h * 360.0
    in_neon_band = (105.0 <= hue_deg <= 195.0) or (275.0 <= hue_deg <= 335.0)
    return in_neon_band and s > 0.92 and v > 0.85


def check_palette_tokens(
    data: Dict[str, Any],
    beatsheet_path: str,
    world_bible_path: Optional[str],
    comp_dir: Optional[str],
) -> Tuple[List[str], List[str], Dict[str, Any]]:
    errors: List[str] = []
    warnings: List[str] = []

    accents: Set[str] = set()
    for i, ws in enumerate(data.get("worldSets", [])):
        if not isinstance(ws, dict):
            continue
        acc = str(ws.get("paletteAccent", "")).strip()
        if not acc:
            continue
        if not HEX_RE.match(acc):
            errors.append(f"[palette] worldSets[{i}].paletteAccent invalid hex: {acc!r}")
            continue
        acc_u = acc.upper()
        accents.add(acc_u)
        if _is_banned_neon(acc_u):
            errors.append(
                f"[palette] worldSets[{i}].paletteAccent {acc_u} is banned hyper-saturated neon slop"
            )

    if len(accents) > 3:
        errors.append(
            f"[palette] Too many narrative accents across worldSets ({len(accents)} > 3 max): {sorted(accents)}"
        )
    elif len(accents) > 2:
        warnings.append(
            f"[palette] {len(accents)} distinct accents across worldSets {sorted(accents)} (target 1 primary + 1 override)"
        )

    # Resolve world_bible.json / worldBible.ts (incl. sibling/pilot dir fallback)
    resolved_bible: Optional[str] = None
    used_sibling_fallback = False
    candidates: List[str] = []
    if world_bible_path:
        candidates.append(world_bible_path)
    else:
        wb_ref = data.get("worldBibleRef")
        if isinstance(wb_ref, str) and wb_ref.strip():
            candidates.extend(
                [
                    os.path.join(os.path.dirname(os.path.abspath(beatsheet_path)), wb_ref),
                    os.path.join(REPO_ROOT, wb_ref),
                ]
            )
            if comp_dir:
                candidates.append(os.path.join(comp_dir, wb_ref))
    for c in candidates:
        if os.path.isfile(c):
            resolved_bible = c
            break

    # Direct companion file inside comp_dir
    if not resolved_bible and not world_bible_path and comp_dir and os.path.isdir(comp_dir):
        for name in ("worldBible.ts", "world_bible.ts", "world_bible.json"):
            cand = os.path.join(comp_dir, name)
            if os.path.isfile(cand):
                resolved_bible = cand
                break

    # Sibling/pilot fallback (e.g., src/videos/fern_full -> src/videos/fern_pilot_v2/worldBible.ts)
    if not resolved_bible and not world_bible_path and comp_dir:
        parent_dir = os.path.dirname(os.path.abspath(comp_dir))
        if os.path.isdir(parent_dir):
            comp_base = os.path.basename(os.path.abspath(comp_dir)).lower()
            prefix = comp_base.split("_")[0]
            sib_names = sorted(os.listdir(parent_dir))
            preferred = sorted(
                (n for n in sib_names if n.lower().startswith(prefix) and "pilot" in n.lower()),
                reverse=True,
            )
            others = [n for n in sib_names if n.lower().startswith(prefix) and n not in preferred]
            for sib in preferred + others:
                sib_dir = os.path.join(parent_dir, sib)
                if not os.path.isdir(sib_dir) or os.path.abspath(sib_dir) == os.path.abspath(comp_dir):
                    continue
                for name in ("worldBible.ts", "world_bible.ts", "world_bible.json"):
                    cand = os.path.join(sib_dir, name)
                    if os.path.isfile(cand):
                        resolved_bible = cand
                        used_sibling_fallback = True
                        break
                if resolved_bible:
                    break

    bible_tokens: Dict[str, str] = {}
    if resolved_bible and resolved_bible.lower().endswith(".json"):
        try:
            with open(resolved_bible, "r", encoding="utf-8") as f:
                wb = json.load(f)
            pal = wb.get("palette", wb)
            bible_tokens = _extract_palette_hexes(pal)
            if len(bible_tokens) < 3:
                errors.append(
                    f"[palette] World bible '{resolved_bible}' defines fewer than 3 valid #RRGGBB palette tokens"
                )
            keys_low = " ".join(bible_tokens.keys()).lower()
            has_base = any(t in keys_low for t in ("void", "bg", "background", "base", "slate", "paper"))
            has_surface = any(t in keys_low for t in ("surface", "steel", "concrete", "clay", "mid", "neutral"))
            has_accent = "accent" in keys_low
            if not (has_base and has_surface and has_accent):
                warnings.append(
                    f"[palette] World bible '{resolved_bible}' should define base/void, surface/clay, and accent token roles"
                )
            allowed_accents = wb.get("allowedAccents")
            if isinstance(allowed_accents, list) and allowed_accents:
                allowed_u = {str(x).upper() for x in allowed_accents}
                for a in accents:
                    if a not in allowed_u:
                        errors.append(f"[palette] Accent {a} not in world_bible.allowedAccents {sorted(allowed_u)}")
            elif has_accent:
                accent_hexes = {v for k, v in bible_tokens.items() if "accent" in k.lower() or "highlight" in k.lower()}
                for a in accents:
                    if accent_hexes and a not in accent_hexes:
                        warnings.append(f"[palette] worldSet accent {a} differs from bible accent tokens {sorted(accent_hexes)}")
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"[palette] Failed parsing world bible '{resolved_bible}': {exc}")
    elif resolved_bible and resolved_bible.lower().endswith(".ts"):
        with open(resolved_bible, "r", encoding="utf-8", errors="ignore") as f:
            hexes = set(h.upper() for h in HEX_ANY_RE.findall(f.read()))
        if len(hexes) < 3:
            errors.append(f"[palette] {resolved_bible} contains fewer than 3 #RRGGBB palette tokens")
        else:
            bible_tokens = {f"token_{i}": h for i, h in enumerate(sorted(hexes))}
            for a in accents:
                if a not in hexes:
                    warnings.append(
                        f"[palette] worldSet accent {a} not present in resolved bible {_safe_relpath(resolved_bible, REPO_ROOT)}"
                    )
        if used_sibling_fallback:
            warnings.append(
                f"[palette] worldBibleRef '{data.get('worldBibleRef')}' missing; resolved sibling bible "
                f"'{_safe_relpath(resolved_bible, REPO_ROOT)}' (create local worldBible.ts/world_bible.json for self-containment)"
            )
    elif world_bible_path:
        errors.append(f"[palette] --world-bible not found: {world_bible_path}")
    elif comp_dir and os.path.isdir(comp_dir):
        warnings.append(f"[palette] No world_bible.json / worldBible.ts found alongside {comp_dir} or sibling dirs")

    stats = {
        "distinctWorldSetAccents": sorted(accents),
        "worldBibleResolved": _safe_relpath(resolved_bible, REPO_ROOT) if resolved_bible else None,
        "worldBibleFallback": used_sibling_fallback,
        "bibleTokenCount": len(bible_tokens),
    }
    return errors, warnings, stats


# ---------------------------------------------------------------------------
# Fern 10-Video Empirical Quality & Packaging Gates (Recent 5 + Top 5, Dec 2026)
# ---------------------------------------------------------------------------

TEMPORAL_ANCHOR_RE = re.compile(
    r"\b(?:\d{4}|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|"
    r"aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|day\s+\d+|"
    r"morning|dawn|tonight|midnight|years?\s+ago|months?\s+later|hours?\s+ago|\d{1,2}:\d{2}|"
    r"today|yesterday|now)\b",
    re.IGNORECASE,
)
SPATIAL_ANCHOR_RE = re.compile(
    r"\b(?:inside|outside|in\s+[a-z]{3,}|at\s+[a-z]{3,}|room|chamber|villa|cabin|mall|"
    r"street|office|building|city|factory|lab|rally|field|highway|airport|bank|vault|"
    r"california|beijing|washington|bangkok|alabama|montana|taiwan|london|tokyo|seoul|"
    r"berlin|cologne|dubai|pacific|atlantic|pennsylvania|virginia|texas|england|germany)\b",
    re.IGNORECASE,
)
LOGO_INTRO_RE = re.compile(r"\b(?:welcome\s+to\s+our\s+channel|subscribe|like\s+and\s+subscribe|intro\s+logo|channel\s+bumper)\b", re.IGNORECASE)
OPEN_LOOP_RE = re.compile(
    r"(?:\?|\b(?:but\s+|until\s+now|watch\s+what|turns\s+out|here'?s\s+the|dead\s+wrong|"
    r"flip\s+the|the\s+real|what\s+happens|nobody\s+was\s+looking|hold\s+on\s+to|"
    r"click\s+right|one\s+mistake|before\s+we|wait\s+until|read\s+that\s+again)\b)",
    re.IGNORECASE,
)


def _classify_visual_bucket(beat: Dict[str, Any]) -> str:
    kind = str(beat.get("kind") or "").lower()
    eng = str(beat.get("visualEngine") or "")
    if kind == "chapter_title" or (not kind and beat.get("worldSetId") == "set_void_stage"):
        return "chapter_title"
    if kind in {"flow_video", "live25d", "compute3d_v2", "test_room_3d", "empty_offices_3d"} or (
        not kind and eng in {"A_threejs", "B_omni_i2v", "C_depth25d"}
    ):
        return "diorama_3d_or_flow"
    if kind in {"real_video", "soundbite", "willsmith_compare"}:
        return "real_footage_or_soundbite"
    if kind.startswith("map_"):
        return "maps"
    if kind in {"press_card", "gary_marcus_quote"} or kind.startswith("fc_miss_") or kind.startswith("fc_hit_"):
        return "docs_press_ledger"
    if any(t in kind for t in ("chart", "diagram", "donut", "tracker", "time_bar", "piano_roll", "edge_split", "end_card")):
        return "editorial_charts_diagrams"
    return "ui_other"


FILTER_MULTIPLY_RE = re.compile(
    r"\{[^{}]*(?:mixBlendMode\s*:\s*['\"]multiply['\"]|mix-blend-mode\s*:\s*multiply)[^{}]*\bfilter\s*:[^{}]*\}"
    r"|\{[^{}]*\bfilter\s*:[^{}]*(?:mixBlendMode\s*:\s*['\"]multiply['\"]|mix-blend-mode\s*:\s*multiply)[^{}]*\}",
    re.IGNORECASE | re.DOTALL,
)


def _beat_is_moving_cinema(beat: Dict[str, Any]) -> bool:
    kind = str(beat.get("kind") or "").lower()
    props = beat.get("props") if isinstance(beat.get("props"), dict) else {}
    asset_candidates = [
        str(beat.get("assetPath") or ""),
        str(props.get("src") or ""),
        str(props.get("videoSrc") or ""),
    ]
    if any(p.lower().endswith((".mp4", ".webm", ".mov")) for p in asset_candidates):
        return True
    if kind in {"flow_video", "real_video", "soundbite", "willsmith_compare", "compute3d_v2", "test_room_3d", "empty_offices_3d"}:
        return True
    return str(beat.get("visualEngine") or "") == "A_threejs"


def _beat_is_bare_text_card(beat: Dict[str, Any]) -> bool:
    kind = str(beat.get("kind") or "").lower()
    props = beat.get("props") if isinstance(beat.get("props"), dict) else {}
    comp = str(props.get("component") or "").lower()
    if kind in {"chapter_title", "bare_stamp", "text_slide", "title_card"}:
        return True
    if not kind and beat.get("worldSetId") == "set_void_stage":
        return True
    return comp in {"barestamp", "demarachaptertitle", "textslide", "titlecard"}


def check_composition_blend_seams(composition_dir: str) -> List[str]:
    """Flag CSS style objects combining filter + mix-blend-mode: multiply (opaque white seams in Chromium)."""
    hits: List[str] = []
    if not composition_dir or not os.path.isdir(composition_dir):
        return hits
    for root, _, files in os.walk(composition_dir):
        for fn in sorted(files):
            if not fn.endswith((".tsx", ".ts", ".css")):
                continue
            fp = os.path.join(root, fn)
            try:
                with open(fp, "r", encoding="utf-8", errors="ignore") as f:
                    text = f.read()
            except OSError:
                continue
            for m in FILTER_MULTIPLY_RE.finditer(text):
                ln = text.count("\n", 0, m.start()) + 1
                hits.append(f"{_safe_relpath(fp, REPO_ROOT)}:{ln}")
    return hits


def check_fern_10video_gates(
    data: Dict[str, Any],
    beatsheet_path: str,
    audio_report_path: Optional[str] = None,
    strict_fern: bool = False,
    composition_dir: Optional[str] = None,
) -> Tuple[List[str], List[str], Dict[str, Any]]:
    """Evaluate empirical 10-video Fern gates (chapter restraint, engine balance, cold open, Source Vault, audio headroom, open loops)."""
    errors: List[str] = []
    warnings: List[str] = []
    sink = errors if strict_fern else warnings

    beats = [b for b in data.get("beats", []) if isinstance(b, dict)]
    dur_total = float(data.get("totalDurationSec") or (beats[-1]["endSec"] if beats else 0.0))
    is_pilot = dur_total < 120.0
    mins = max(0.1, dur_total / 60.0)

    # 1) Chapter title density & back-to-back pair check (Fern Recent 5: 0–0.23/min; Top 5: ~0.04–0.15/min)
    ch_beats = [
        b for b in beats
        if str(b.get("kind") or "").lower() == "chapter_title"
        or (not b.get("kind") and b.get("worldSetId") == "set_void_stage")
    ]
    ch_dur = sum(float(b["endSec"]) - float(b["startSec"]) for b in ch_beats)
    ch_pct = 100.0 * ch_dur / max(0.01, dur_total)
    ch_per_min = len(ch_beats) / mins
    back_to_back: List[Tuple[str, str]] = []
    for i in range(1, len(ch_beats)):
        if abs(float(ch_beats[i]["startSec"]) - float(ch_beats[i - 1]["endSec"])) <= 0.05:
            back_to_back.append((str(ch_beats[i - 1].get("id")), str(ch_beats[i].get("id"))))

    chapter_stats = {
        "count": len(ch_beats),
        "durationSec": round(ch_dur, 2),
        "pctRuntime": round(ch_pct, 2),
        "perMin": round(ch_per_min, 2),
        "backToBackPairs": back_to_back,
    }
    if not is_pilot:
        if ch_per_min > 0.40 or ch_pct > 5.0:
            sink.append(
                f"[fern10_chapters] {len(ch_beats)} chapter_title beats ({ch_dur:.1f}s = {ch_pct:.1f}%, {ch_per_min:.2f}/min) "
                "exceeds Fern 10-video ceiling (<=0.40/min, <=5.0% runtime; Recent 5 average 0-5/ep)"
            )
        if back_to_back:
            sink.append(
                f"[fern10_chapters] {len(back_to_back)} back-to-back chapter_title pairs found: {back_to_back}"
            )

    # 2) Visual-engine mix balance (declared JSON engine + semantic bucket breakdown)
    eng_sec: Counter[str] = Counter()
    bucket_sec: Counter[str] = Counter()
    bucket_cnt: Counter[str] = Counter()
    for b in beats:
        d = max(0.0, float(b["endSec"]) - float(b["startSec"]))
        eng_sec[str(b.get("visualEngine") or "unknown")] += d
        bk = _classify_visual_bucket(b)
        bucket_sec[bk] += d
        bucket_cnt[bk] += 1

    eng_pct = {k: round(100.0 * v / max(0.01, dur_total), 2) for k, v in sorted(eng_sec.items())}
    bucket_pct = {k: round(100.0 * v / max(0.01, dur_total), 2) for k, v in sorted(bucket_sec.items())}
    mix_stats = {
        "declaredEnginePct": eng_pct,
        "semanticBucketPct": bucket_pct,
        "semanticBucketCounts": dict(sorted(bucket_cnt.items())),
    }
    if not is_pilot:
        diorama_pct = bucket_pct.get("diorama_3d_or_flow", 0.0)
        real_pct = bucket_pct.get("real_footage_or_soundbite", 0.0)
        if diorama_pct < 15.0 or diorama_pct > 70.0:
            sink.append(
                f"[fern10_mix] 3D/diorama share {diorama_pct:.1f}% outside Fern 10-video hybrid band [15%, 70%] (Recent 5 mean 34.6%)"
            )
        if real_pct < 10.0:
            warnings.append(
                f"[fern10_mix] Real footage/soundbite share {real_pct:.1f}% < 10% (Fern Recent 5 mean 19.7%, Top 5 ~20-40%)"
            )
        if eng_pct.get("C_depth25d", 0.0) == 0.0:
            warnings.append(
                "[fern10_mix] Declared C_depth25d = 0.0% (use 2.5D multi-plane parallax or label live25d beats accurately)"
            )

    # 3) Cold-open 0:00–0:35 density & timestamp/spatial anchor check
    co_window = min(35.0, dur_total)
    co_beats = [b for b in beats if float(b["startSec"]) < co_window]
    co_text = " ".join(str(b.get("narrationQuote") or "") for b in co_beats)
    co_first_17 = " ".join(str(b.get("narrationQuote") or "") for b in beats if float(b["startSec"]) < 17.0)
    co_words = len(_tokenize(co_text))
    co_wpm = round(co_words / max(0.05, co_window / 60.0), 1)
    has_temporal = bool(TEMPORAL_ANCHOR_RE.search(co_first_17)) or bool(TEMPORAL_ANCHOR_RE.search(co_text))
    has_spatial = bool(SPATIAL_ANCHOR_RE.search(co_first_17)) or bool(SPATIAL_ANCHOR_RE.search(co_text))
    logo_free_0 = not bool(LOGO_INTRO_RE.search(co_first_17))
    cold_open_stats = {
        "windowSec": round(co_window, 1),
        "beatCount": len(co_beats),
        "avgBeatSec": round(co_window / max(1, len(co_beats)), 2),
        "wpmEstimate": co_wpm,
        "hasTemporalAnchor": has_temporal,
        "hasSpatialAnchor": has_spatial,
        "logoFreeFrame0": logo_free_0,
    }
    if len(co_beats) < 6 and co_window >= 30.0:
        sink.append(f"[fern10_cold_open] Cold open 0-{co_window:.0f}s has only {len(co_beats)} beats (<6 minimum)")
    if not logo_free_0:
        sink.append("[fern10_cold_open] Cold open contains logo/subscribe intro phrase in first 17s")
    if not has_spatial:
        sink.append("[fern10_cold_open] Cold open 0-35s lacks concrete spatial/location anchor (Fern Top 5: 5/5 anchor place inside 17s)")
    if not has_temporal and not is_pilot:
        warnings.append("[fern10_cold_open] Cold open 0-35s lacks explicit date/time anchor (Fern Top 5: 5/5 anchor date/time inside 17s)")

    # 4) Sources / Source Vault & Packaging completeness
    top_vault = data.get("sourceVault") or data.get("sources")
    has_vault = bool(top_vault) and (
        (isinstance(top_vault, str) and len(top_vault.strip()) >= 8)
        or (isinstance(top_vault, list) and len(top_vault) > 0)
        or (isinstance(top_vault, dict) and len(top_vault) > 0)
    )
    footnote_beats = [
        b.get("id") for b in beats
        if isinstance(b.get("props"), dict) and str(b["props"].get("source") or "").strip()
    ]
    ev_beats = [b.get("id") for b in beats if bool(b.get("isPrimaryEvidence", False))]
    packaging = data.get("packaging") if isinstance(data.get("packaging"), dict) else {}
    title_val = data.get("title") or packaging.get("title")
    thumb_val = data.get("thumbnailBrief") or packaging.get("thumbnailBrief") or packaging.get("thumbnail")
    src_stats = {
        "hasSourceVault": has_vault,
        "footnoteBeatCount": len(footnote_beats),
        "primaryEvidenceBeatCount": len(ev_beats),
        "hasTitle": bool(title_val),
        "hasThumbnailBrief": bool(thumb_val),
    }
    if not is_pilot:
        if not has_vault:
            sink.append(
                "[fern10_sources] Missing top-level 'sourceVault' or 'sources' field "
                "(10/10 Fern Recent+Top videos publish a Google Doc Source Vault)"
            )
        if not title_val or not thumb_val:
            warnings.append(
                "[fern10_packaging] Missing 'packaging.title' / 'packaging.thumbnailBrief' "
                "(lock 32-34 char title + 0-2 word curiosity-gap thumbnail before production)"
            )

    # 5) Mid-video open-loop cadence
    loop_times = [float(b["startSec"]) for b in beats if OPEN_LOOP_RE.search(str(b.get("narrationQuote") or ""))]
    max_loop_gap = 0.0
    if loop_times:
        anchors = [0.0] + sorted(loop_times) + [dur_total]
        max_loop_gap = max(anchors[i + 1] - anchors[i] for i in range(len(anchors) - 1))
    else:
        max_loop_gap = dur_total
    loop_stats = {"cueCount": len(loop_times), "maxGapSec": round(max_loop_gap, 1)}
    if not is_pilot and max_loop_gap > 150.0:
        warnings.append(
            f"[fern10_open_loops] Max gap between open-loop/re-hook phrases is {max_loop_gap:.1f}s (>150s target; keep ~2 min escalation cadence)"
        )

    # 6) Audio headroom check when audio_report.json exists
    resolved_audio_rep = audio_report_path
    if not resolved_audio_rep:
        cand = os.path.join(os.path.dirname(os.path.abspath(beatsheet_path)), "audio_report.json")
        if os.path.isfile(cand):
            resolved_audio_rep = cand
    audio_stats: Dict[str, Any] = {"audioReport": None}
    if resolved_audio_rep and os.path.isfile(resolved_audio_rep):
        try:
            with open(resolved_audio_rep, "r", encoding="utf-8") as f:
                arep = json.load(f)
            eb = arep.get("ebur128") or {}
            wav_tp = eb.get("truePeakDbfs")
            post192_tp = (arep.get("postAac192kCheck") or {}).get("truePeakDbfs")
            post320_tp = (arep.get("postAac320kCheck") or {}).get("truePeakDbfs")
            audio_stats = {
                "audioReport": _safe_relpath(resolved_audio_rep, REPO_ROOT),
                "integratedLufs": eb.get("integratedLufs"),
                "lraLu": eb.get("lraLu"),
                "wavTruePeakDbfs": wav_tp,
                "postAac192kTruePeakDbfs": post192_tp,
                "postAac320kTruePeakDbfs": post320_tp,
                "activeDensityPct": arep.get("activeDensityPct"),
            }
            if isinstance(wav_tp, (int, float)):
                if wav_tp > -1.5:
                    errors_or_warns = errors if strict_fern else warnings
                    errors_or_warns.append(
                        f"[fern10_audio] WAV True Peak {wav_tp:.1f} dBTP > -1.5 dBTP (high risk of AAC >-1.0 dBTP clipping!)"
                    )
                elif wav_tp > -2.2:
                    warnings.append(
                        f"[fern10_audio] WAV True Peak {wav_tp:.1f} dBTP > -2.2 dBTP headroom target "
                        "(320k AAC mux can overshoot by +0.9 dB — FernAi2027Full clipped to -0.9 dBTP from -1.8 WAV!)"
                    )
            if isinstance(post320_tp, (int, float)) and post320_tp > -1.0:
                errors.append(f"[fern10_audio] postAac320k True Peak {post320_tp:.1f} dBTP > -1.0 dBTP hard gate")
            elif post320_tp is None and post192_tp is not None:
                warnings.append(
                    "[fern10_audio] audio_report.json checked AAC at 192k only; verify post-mux 320k AAC matches CI"
                )
        except (OSError, json.JSONDecodeError) as exc:
            warnings.append(f"[fern10_audio] Could not parse audio_report '{resolved_audio_rep}': {exc}")

    # 7) No-slideshow hard floors (DemaraDoc post-mortem: moving MP4 >=55%, moving Frame 0, bare text <=4%, SVG preset <=2x, blend seams)
    moving_sec = sum(
        max(0.0, float(b["endSec"]) - float(b["startSec"])) for b in beats if _beat_is_moving_cinema(b)
    )
    moving_pct = round(100.0 * moving_sec / max(0.01, dur_total), 2)
    frame0_moving = bool(beats) and _beat_is_moving_cinema(beats[0])

    bare_beats = [b for b in beats if _beat_is_bare_text_card(b)]
    bare_sec = sum(max(0.0, float(b["endSec"]) - float(b["startSec"])) for b in bare_beats)
    bare_pct = round(100.0 * bare_sec / max(0.01, dur_total), 2)
    cold_bare = [str(b.get("id")) for b in bare_beats if float(b["startSec"]) < 30.0]

    preset_counts: Counter[str] = Counter()
    for b in beats:
        kind = str(b.get("kind") or "").lower()
        props = b.get("props") if isinstance(b.get("props"), dict) else {}
        comp = str(props.get("component") or "").lower()
        preset = str(
            props.get("preset")
            or props.get("scenePreset")
            or props.get("blueprintId")
            or props.get("svgPreset")
            or ""
        ).strip()
        if preset and ("blueprint" in kind or "svg" in kind or "diorama" in kind or "blueprint" in comp or "svg" in comp):
            preset_counts[preset] += 1
        elif preset and comp not in {"flowclipshot", "realvideoshot", "authenticpresscard"}:
            preset_counts[preset] += 1
    repeated_presets = {k: v for k, v in sorted(preset_counts.items()) if v > 2}

    blend_seam_hits = check_composition_blend_seams(composition_dir) if composition_dir else []
    slideshow_stats = {
        "movingVideoPct": moving_pct,
        "frame0IsMoving": frame0_moving,
        "bareTextCardPct": bare_pct,
        "coldOpenBareTextIds": cold_bare,
        "svgPresetMaxReuse": max(preset_counts.values(), default=0),
        "repeatedSvgPresets": repeated_presets,
        "filterMultiplyBlendHits": blend_seam_hits,
    }
    if not is_pilot:
        if moving_pct < 55.0:
            sink.append(
                f"[fern10_no_slideshow] Moving video/3D share {moving_pct:.1f}% < 55.0% floor "
                "(DemaraDoc post-mortem: never ship a static slideshow)"
            )
        if bare_pct > 4.0:
            sink.append(
                f"[fern10_no_slideshow] Bare text/chapter-title card share {bare_pct:.1f}% > 4.0% cap"
            )
    if beats and not frame0_moving:
        sink.append(
            f"[fern10_no_slideshow] Frame 0 beat '{beats[0].get('id')}' is not moving video/3D "
            "(cold open Frame 0 must be moving cinema)"
        )
    if cold_bare:
        sink.append(
            f"[fern10_no_slideshow] Bare text/title card(s) inside Cold Open 0-30s: {cold_bare}"
        )
    if repeated_presets:
        sink.append(
            f"[fern10_no_slideshow] Repeated SVG/scene preset(s) > 2x: {repeated_presets}"
        )
    if blend_seam_hits:
        sink.append(
            f"[fern10_blend_seam] CSS filter + mix-blend-mode:multiply creates white box seams at: {blend_seam_hits}"
        )

    stats = {
        "chapterTitles": chapter_stats,
        "engineMix": mix_stats,
        "coldOpen": cold_open_stats,
        "sourcesAndPackaging": src_stats,
        "openLoops": loop_stats,
        "audioHeadroom": audio_stats,
        "noSlideshow": slideshow_stats,
    }
    return errors, warnings, stats


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate a Fern-style storyboard-first documentary beatsheet.")
    parser.add_argument("--beatsheet", required=True, help="Path to fern_beatsheet.json")
    parser.add_argument("--composition-dir", default=None, help="Optional composition source dir to scan for EXTRA_POOL/rejected/swangle hazards")
    parser.add_argument("--words", default=None, help="Optional words.json or audio_events.json for verbatim VO match")
    parser.add_argument("--world-bible", default=None, help="Optional world_bible.json path")
    parser.add_argument("--audio-report", default=None, help="Optional audio_report.json path (auto-detected next to beatsheet)")
    parser.add_argument("--rejected-md", default=DEFAULT_REJECTED_MD, help="Path to rejected_media.md")
    parser.add_argument("--max-hold-sec", type=float, default=5.0, help="Max allowed unsplit hold duration (default 5.0)")
    parser.add_argument("--min-beat-sec", type=float, default=0.40, help="Min allowed beat duration (default 0.40)")
    parser.add_argument("--max-gap-sec", type=float, default=0.02, help="Max allowed gap/overlap between beats (default 0.02)")
    parser.add_argument("--strict-assets", action="store_true", help="Fail if referenced assetPath files do not exist on disk")
    parser.add_argument("--strict-fern", action="store_true", help="Promote Fern 10-video editorial/headroom checks from warnings to errors")
    parser.add_argument("--json", action="store_true", help="Print machine-readable JSON summary")
    args = parser.parse_args()

    if not os.path.isfile(args.beatsheet):
        print(f"ERROR: Beat sheet not found: {args.beatsheet}", file=sys.stderr)
        return 1

    try:
        with open(args.beatsheet, "r", encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: Failed to parse JSON beat sheet '{args.beatsheet}': {exc}", file=sys.stderr)
        return 1

    all_errors: List[str] = []
    all_warnings: List[str] = []

    e1, w1 = check_schema(data)
    all_errors.extend(e1)
    all_warnings.extend(w1)

    if isinstance(data, dict):
        e2, w2, cov_stats = check_narration_coverage(data, args.words, args.max_gap_sec)
        e3, w3 = check_banned_and_rejected(data, args.rejected_md, args.composition_dir, args.strict_assets)
        e4, w4, pace_stats = check_pacing_and_holds(data, args.max_hold_sec, args.min_beat_sec)
        e5, w5, reuse_stats = check_clip_reuse(data)
        e6, w6 = check_semantic_completeness(data)
        e7, w7, pal_stats = check_palette_tokens(data, args.beatsheet, args.world_bible, args.composition_dir)
        e8, w8, fern10_stats = check_fern_10video_gates(
            data,
            args.beatsheet,
            audio_report_path=args.audio_report,
            strict_fern=args.strict_fern,
            composition_dir=args.composition_dir,
        )
        for es in (e2, e3, e4, e5, e6, e7, e8):
            all_errors.extend(es)
        for ws in (w2, w3, w4, w5, w6, w7, w8):
            all_warnings.extend(ws)
    else:
        cov_stats, pace_stats, reuse_stats, pal_stats, fern10_stats = {}, {}, {}, {}, {}

    report = {
        "beatsheet": os.path.abspath(args.beatsheet),
        "compositionDir": os.path.abspath(args.composition_dir) if args.composition_dir else None,
        "passed": len(all_errors) == 0,
        "errorCount": len(all_errors),
        "warningCount": len(all_warnings),
        "errors": all_errors,
        "warnings": all_warnings,
        "stats": {
            "coverage": cov_stats,
            "pacing": pace_stats,
            "reuse": reuse_stats,
            "palette": pal_stats,
            "fern10": fern10_stats,
        },
    }

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        status = "PASS" if report["passed"] else "FAIL"
        print(f"FERN VALIDATION {status}: {args.beatsheet}")
        print(
            f"  Coverage: {cov_stats} | Pacing: {pace_stats} | Reuse: {reuse_stats} | "
            f"Accents: {pal_stats.get('distinctWorldSetAccents', [])} | Bible: {pal_stats.get('worldBibleResolved')}"
        )
        if fern10_stats:
            ch = fern10_stats["chapterTitles"]
            co = fern10_stats["coldOpen"]
            mx = fern10_stats["engineMix"]["semanticBucketPct"]
            sp = fern10_stats["sourcesAndPackaging"]
            ah = fern10_stats["audioHeadroom"]
            ol = fern10_stats["openLoops"]
            print(
                f"  Fern10: chapters={ch['count']} ({ch['perMin']}/m, {ch['pctRuntime']}%, b2b={len(ch['backToBackPairs'])}) | "
                f"coldOpen={co['beatCount']}b/{co['wpmEstimate']}wpm (date={co['hasTemporalAnchor']}, place={co['hasSpatialAnchor']}) | "
                f"sourceVault={sp['hasSourceVault']} (fn={sp['footnoteBeatCount']}) | "
                f"openLoopMaxGap={ol['maxGapSec']}s | wavTP={ah.get('wavTruePeakDbfs')}"
            )
            print(f"  EngineMix(%): {mx}")
        if all_warnings:
            print(f"  Warnings ({len(all_warnings)}):")
            for w in all_warnings:
                print(f"    WARN: {w}")
        if all_errors:
            print(f"  Errors ({len(all_errors)}):")
            for e in all_errors:
                print(f"    FAIL: {e}")
        else:
            print("  All Fern coherence gates PASSED (0 errors).")

    return 0 if report["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
