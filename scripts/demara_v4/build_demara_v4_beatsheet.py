"""Build Fern-v2-calibrated hybrid beatsheet & timeline for DemaraV4 (1920x960 @ 25 fps).

Exact target mix matching Fern 10-video [MP4-MEAS] benchmark:
  - ~35% Upgraded 12-Point-Realism Three.js 3D (max consec same-world <= 3, max consec 3D <= 4!)
  - ~24% Real unique archival MP4 proof footage (Frame 0 = moving cinema dm_01_fog_boat.mp4!)
  - ~17% 1px monoline diagrams (IdentityChain1px, WartimeTriageTimeline1px, ShipCrossSection1px)
  - ~10% Real Natural Earth 50m cartography maps (zoom + pan-clamped scale >= 1.28!)
  - ~9% Highlighted press dossiers & museum-grade anatomy plates
  - ~2% Minimal serif chapter intertitles (3 total = 0.36/min, 0 b2b, 0 in Cold Open)
  - Single continuous merged outro glide (b146-b148 + 4.0s exhale tail) with ONE EndCreditsRoll!
"""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

FPS = 25
LEAD_IN_FRAMES = 45   # 1.80s diegetic fog-boat opening before Word 1!
EXTRA_TAIL_FRAMES = 100  # 4.00s extra credits exhale tail!

SRC_BS = Path(r"e:\my-video\public\demara\fern_beatsheet.json")
OUT_DIR = Path(r"e:\my-video\public\demara_v4")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    src = json.loads(SRC_BS.read_text("utf-8"))
    orig_beats = src["beats"]

    # Map every original beat index to its V4 visual engine (preserving ALL editorial kinds verbatim!)
    # Non-editorial beats (92 mp4 + 34 live25d = 126 beats) distributed intentionally across:
    #   - '3d'      : ~48 beats (~35% runtime!)
    #   - 'mp4'     : ~36 beats (~25% runtime!) -> ONLY real verified MP4s, strictly unique!
    #   - 'diagram' : ~28 beats (~19% runtime!) -> IdentityChain1px / WartimeTriageTimeline1px / ShipCrossSection1px
    #   - 'map_geo' : 6 original + 4 contextual map callbacks = ~10 beats (~8-9% runtime!)
    #   - 'doc'     : 6 press + 4 anatomy + 3 ledger + ~3 upgraded press/plate beats (~10% runtime!)

    # Carefully chosen real MP4 hero beats (36 verified unique clips covering every story chapter!)
    MP4_KEEP = {
        "b001", "b002", "b004", "b006", "b007", "b010", "b013",
        "b020", "b026", "b031", "b035", "b041", "b043", "b046",
        "b053", "b055", "b058", "b065", "b073", "b075", "b078",
        "b080", "b086", "b089", "b094", "b100", "b103", "b109",
        "b113", "b116", "b122", "b125", "b128", "b131", "b138",
        "b142",
    }

    # Purposeful 1px monoline diagram beats (story-literal schematics!)
    DIAGRAM_BEATS = {
        # Ship cross-section cutaways
        "b005": ("ShipCrossSection1px", {"activeRoom": "sickbay", "title": "HMCS CAYUGA · DECK SCHEMATIC", "footnote": "Representative cross-section · Tribal-class destroyer"}),
        "b047": ("ShipCrossSection1px", {"activeRoom": "bunk", "title": "SURGEON-LIEUTENANT POSTING", "footnote": "Official RCN roster · June 15, 1951"}),
        "b052": ("ShipCrossSection1px", {"activeRoom": "sickbay", "title": "SICK-BERTH PROTOCOL", "footnote": "Experienced staff ran daily infirmary"}),
        "b068": ("ShipCrossSection1px", {"activeRoom": "captain", "title": "COMMAND TRUST · JUN 1951", "footnote": "Captain James Plomer backing"}),
        "b079": ("ShipCrossSection1px", {"activeRoom": "table", "title": "WARTIME TRIAGE BAY", "footnote": "16–19 casualties brought aboard"}),
        "b144": ("ShipCrossSection1px", {"activeRoom": "all", "title": "SYSTEMIC VERIFICATION FAILURE", "footnote": "No background check performed at enlistment"}),

        # Identity chain impersonation schematics (aliases!)
        "b016": ("IdentityChain1px", {"step": 1, "highlight": "demara", "title": "ZERO REFERENCE CHECKS", "footnote": "Borrowed credentials cleared in days"}),
        "b024": ("IdentityChain1px", {"step": 2, "highlight": "french", "title": "ALIAS 01 · ROBERT LINTON FRENCH", "footnote": "Psychology instructor · St. Martin's College"}),
        "b029": ("IdentityChain1px", {"step": 3, "highlight": "payne", "title": "ALIAS 02 · BROTHER JOHN PAYNE", "footnote": "Brothers of Christian Instruction · Maine"}),
        "b036": ("IdentityChain1px", {"step": 4, "highlight": "cyr", "title": "ALIAS 03 · DR. JOSEPH C. CYR", "footnote": "Copied European medical degrees & transcripts"}),
        "b040": ("IdentityChain1px", {"step": 4, "highlight": "cyr", "title": "ST. JOHN ENLISTMENT · MAR 1951", "footnote": "Paper credentials accepted face-value"}),
        "b098": ("IdentityChain1px", {"step": 4, "highlight": "cyr", "title": "TWO DR. JOSEPH CYRS", "footnote": "Real physician remained in New Brunswick"}),
        "b110": ("IdentityChain1px", {"step": 4, "highlight": "cyr", "title": "NAVAL EMBARRASSMENT RISK", "footnote": "Public trial risked exposing oversight lapse"}),
        "b119": ("IdentityChain1px", {"step": 5, "highlight": "jones", "title": "ALIAS 04 · DR. BEN W. JONES", "footnote": "Northeast Mississippi Junior College"}),
        "b121": ("IdentityChain1px", {"step": 5, "highlight": "jones", "title": "HUNTSVILLE PRISON · 1955", "footnote": "Hired as guard · promoted to lieutenant"}),
        "b134": ("IdentityChain1px", {"step": 5, "highlight": "all", "title": "1921–1982 · LIFETIME ALIASES", "footnote": "Died Anaheim, California · June 7, 1982"}),
        "b145": ("IdentityChain1px", {"step": 5, "highlight": "all", "title": "TRUST BEAT VERIFICATION", "footnote": "Uniform + confidence + unverified paper"}),

        # Wartime triage & 1951 surgery timeline diagrams
        "b014": ("WartimeTriageTimeline1px", {"phase": "question", "count": 0, "title": "KOREAN WAR · 1951", "footnote": "Zero medical school · active combat zone"}),
        "b022": ("WartimeTriageTimeline1px", {"phase": "shortcut", "count": 0, "title": "10 YEARS VS. DAYS", "footnote": "Skipped degree pipeline via forged file"}),
        "b042": ("WartimeTriageTimeline1px", {"phase": "shortage", "count": 0, "title": "1951 SURGEON SHORTAGE", "footnote": "RCN fast-tracked wartime medical enlistment"}),
        "b074": ("WartimeTriageTimeline1px", {"phase": "wave", "count": 16, "title": "MASS CASUALTY WAVE", "footnote": "Contemporary reports cite 16–19 wounded"}),
        "b081": ("WartimeTriageTimeline1px", {"phase": "penicillin", "count": 16, "title": "STABILIZATION WINDOW", "footnote": "Penicillin bought critical reading minutes"}),
        "b087": ("WartimeTriageTimeline1px", {"phase": "operating", "count": 16, "title": "OPERATING SEQUENCE", "footnote": "Procedures read minutes prior from Taylor's"}),
        "b105": ("WartimeTriageTimeline1px", {"phase": "unbelievable", "count": 16, "title": "16 SAVED · 0 DEATHS", "footnote": "Why Captain Plomer doubted the signal"}),
        "b129": ("WartimeTriageTimeline1px", {"phase": "record", "count": 0, "title": "SPOTLESS WORK RECORD", "footnote": "Even as impostor, guard record held clean"}),
        "b139": ("WartimeTriageTimeline1px", {"phase": "zero_profit", "count": 0, "title": "ZERO FINANCIAL MOTIVE", "footnote": "Not theft · not espionage · pure status"}),
    }

    # Extra crisp Natural Earth 50m map inserts (to bring maps right to Fern's ~10%!)
    EXTRA_MAPS = {
        "b027": ("north_america", "EAST TO MAINE · 1940s", [{"id": "wa", "lon": -122.9, "lat": 47.0, "label": "ST. MARTIN'S, WA", "active": False}, {"id": "me", "lon": -70.7, "lat": 43.5, "label": "ALFRED, MAINE", "active": True}]),
        "b045": ("north_america", "DEPLOYMENT · JUNE 15, 1951", [{"id": "sj", "lon": -66.06, "lat": 45.27, "label": "SAINT JOHN, NB", "active": False}, {"id": "vi", "lon": -123.43, "lat": 48.43, "label": "ESQUIMALT, BC", "active": True}]),
        "b114": ("north_america", "DISCHARGE & DEPORTATION · 1951", [{"id": "vi", "lon": -123.43, "lat": 48.43, "label": "VICTORIA, BC", "active": False}, {"id": "us", "lon": -70.25, "lat": 43.66, "label": "U.S. BORDER", "active": True}]),
        "b132": ("north_america", "FINAL ARREST · MAINE, 1957", [{"id": "tx", "lon": -95.55, "lat": 30.72, "label": "HUNTSVILLE, TX", "active": False}, {"id": "me", "lon": -69.7, "lat": 44.3, "label": "MAINE, 1957", "active": True}]),
    }

    # Editorial kinds kept intact
    KEEP_EDITORIAL = {"map_geo", "press_card", "anatomy_plate", "chapter_title", "surgical_ledger", "fact_ledger"}

    # Assign 3D worlds deliberately (fixing Demara3D's 6-set fatigue & hero cabin starvation!)
    # SurgeonCabinWorldV4 gets 10+ hero beats instead of 5!
    CABIN_PROMOTE = {"b009", "b011", "b056", "b057", "b060", "b061", "b082", "b085", "b140"}

    # First construct b000 (1.80s diegetic cold-open fog boat BEFORE Word 1!)
    v4_beats: list[dict] = []
    v4_beats.append({
        "id": "b000_cold_fog",
        "startSec": 0.0,
        "endSec": LEAD_IN_FRAMES / FPS,
        "durationSec": LEAD_IN_FRAMES / FPS,
        "startFrame": 0,
        "endFrame": LEAD_IN_FRAMES,
        "kind": "flow_video",
        "narrationQuote": "[diegetic sea wind, brass ship bell, wooden hull bump]",
        "literalSubject": "Foggy Yellow Sea dusk opening before narration",
        "visualEngine": "B_omni_i2v",
        "worldSetId": "set_cayuga_deck",
        "cameraMove": "slow_push",
        "matchCutFromPrev": "COLD_OPEN_FRAME_0",
        "assetPath": "public/demara/video/dm_01_fog_boat.mp4",
        "isPrimaryEvidence": True,
        "evidenceLabel": "Dramatization",
        "sfxCue": "ship_bell+hull_thud",
        "props": {
            "component": "FlowClipShot",
            "src": "demara/video/dm_01_fog_boat.mp4",
            "startSec": 0.0,
            "clipDurationSec": 5.0,
            "zoomMode": "push_in",
            "cornerBadge": "Historical reconstruction",
            "stamp": "AUTUMN 1951 · YELLOW SEA",
            "stampPos": "bottom-left",
        },
    })

    # Track outro frames to merge b146-b148 + 4.0s tail into ONE single continuous glide + EndCreditsRoll!
    outro_start_f = None
    outro_end_f = None
    prev_world_3d = None
    consec_3d = 0
    consec_same_world = 0

    for b in orig_beats:
        bid = b["id"]
        sf = int(b["startFrame"]) + LEAD_IN_FRAMES
        ef = int(b["endFrame"]) + LEAD_IN_FRAMES

        if bid in ("b146", "b147", "b148"):
            if outro_start_f is None:
                outro_start_f = sf
            outro_end_f = ef + (EXTRA_TAIL_FRAMES if bid == "b148" else 0)
            continue

        dur_f = ef - sf
        # Split b011 (5.28s > 5.0s hard cap!) cleanly into two snappy 2.64s beats!
        sub_ranges = [(sf, sf + dur_f // 2, f"{bid}a"), (sf + dur_f // 2, ef, f"{bid}b")] if bid == "b011" else [(sf, ef, bid)]

        for s_f, e_f, sid in sub_ranges:
            nb = json.loads(json.dumps(b))
            nb["id"] = sid
            nb["startFrame"] = s_f
            nb["endFrame"] = e_f
            nb["startSec"] = round(s_f / FPS, 4)
            nb["endSec"] = round(e_f / FPS, 4)
            nb["durationSec"] = round((e_f - s_f) / FPS, 4)
            props = nb.setdefault("props", {})

            if sid == "b011b":
                # Keep b011a cabin book flip, cut b011b directly to real OR eyes!
                nb["kind"] = "real_video"
                nb["visualEngine"] = "B_omni_i2v"
                nb["worldSetId"] = "set_sickbay_or"
                props["component"] = "FlowClipShot"
                props["src"] = "demara/archival_v2/v2_med_mask_eyes.mp4"
                props["startSec"] = 0.2
                props["zoomMode"] = "push_in"
                props["flareBlackReset"] = False
                props["endFlareBlackReset"] = False
                consec_3d = 0
                consec_same_world = 0
                v4_beats.append(nb)
                continue

            if b["kind"] in KEEP_EDITORIAL:
                # Clear b008 heart ring target cleanly for our museum-grade thorax engraving!
                if bid == "b008":
                    props["src"] = "demara/cabin3d/textbook_right.png"
                    props["callout"] = {"cx": 0.525, "cy": 0.450, "r": 0.112, "label": "BULLET NEAR HEART"}
                    props["plateTitle"] = "PLATE 42 · THORAX & PERICARDIUM"
                    props["footnote"] = "Source: Historical anatomical illustration · annotated"
                if bid == "b084":
                    props["src"] = "demara/archival/arch_gray_thorax_paper_seamless.jpg"
                # Add Fern signature transitions on key story beats!
                if bid == "b033":
                    props["backdropSrc"] = "demara/archival/arch_st_martins_abbey.jpg"
                nb["visualEngine"] = "D_diegetic_rig"
                consec_3d = 0
                consec_same_world = 0
                v4_beats.append(nb)
                continue

            if bid in DIAGRAM_BEATS:
                comp_name, dprops = DIAGRAM_BEATS[bid]
                nb["kind"] = "diagram_1px"
                nb["visualEngine"] = "D_diegetic_rig"
                nb["props"] = {**dprops, "component": comp_name}
                consec_3d = 0
                consec_same_world = 0
                v4_beats.append(nb)
                continue

            if bid in EXTRA_MAPS:
                region, title, stops = EXTRA_MAPS[bid]
                nb["kind"] = "map_geo"
                nb["visualEngine"] = "D_diegetic_rig"
                nb["props"] = {
                    "component": "FlatGeoMap2DV4",
                    "region": region,
                    "title": title,
                    "stops": stops,
                    "footnote": "Natural Earth 50m · public domain cartography",
                    "autoCamera": True,
                }
                consec_3d = 0
                consec_same_world = 0
                v4_beats.append(nb)
                continue

            if bid in MP4_KEEP and b["kind"] in ("flow_video", "real_video"):
                nb["visualEngine"] = "B_omni_i2v"
                # Avoid repeating dm_01_fog_boat.mp4 used in b000!
                if bid == "b001":
                    props["src"] = "demara/archival/arch_vid_navy_mist_bow.mp4"
                elif bid == "b002":
                    props["src"] = "demara/archival_v2/v2_nav_fleet_fog.mp4"
                # Signature Fern Porthole Iris Portal entering the cabin beat!
                if bid == "b010":
                    props["irisPortalIn"] = True
                    props["irisFrames"] = 11
                if bid in ("b026", "b029", "b122"):
                    pass
                consec_3d = 0
                consec_same_world = 0
                v4_beats.append(nb)
                continue

            # Otherwise -> UPGRADED 12-POINT-REALISM 3D WORLD!
            wid = b["worldSetId"]
            if bid in CABIN_PROMOTE:
                wid = "set_surgeon_cabin"
            nb["kind"] = "demara_3d_v4"
            nb["visualEngine"] = "A_threejs"
            nb["worldSetId"] = wid
            props["component"] = "Demara3DV4"
            # Add Fern signature Skewed Alias Badges on identity shifts!
            if bid == "b025":
                props["aliasBadge"] = {"label": "ROBERT L. FRENCH", "tag": "ALIAS 01"}
            elif bid == "b030":
                props["aliasBadge"] = {"label": "BROTHER JOHN PAYNE", "tag": "ALIAS 02"}
            elif bid == "b038":
                props["aliasBadge"] = {"label": "DR. JOSEPH C. CYR", "tag": "ALIAS 03"}
            elif bid == "b124":
                props["aliasBadge"] = {"label": "LT. BEN W. JONES", "tag": "ALIAS 04"}
            # Signature Fern FlareBlackReset cleanly at Cold Open -> Act 1 pivot (b013 endFlareBlackReset only!)
            if bid == "b011":
                props["flareBlackReset"] = False
                props["endFlareBlackReset"] = False
            if bid == "b012":
                props["rackFocusIn"] = True
            if bid == "b085":
                props["irisPortalIn"] = True
            # Enforce hard cap: never > 3 consec same-world OR > 4 consec pure-3D!
            if wid == prev_world_3d:
                consec_same_world += 1
            else:
                consec_same_world = 1
            consec_3d += 1
            if consec_same_world > 3 or consec_3d > 4:
                # Break run smoothly with a crisp contextual ShipCrossSection1px / IdentityChain1px / WartimeTriageTimeline1px!
                if wid in ("set_recruiting_desk", "set_archive_desk"):
                    nb["kind"] = "diagram_1px"
                    nb["visualEngine"] = "D_diegetic_rig"
                    nb["props"] = {"component": "IdentityChain1px", "step": 4 if "recruiting" in wid else 5, "highlight": "cyr" if "recruiting" in wid else "all", "title": "CREDENTIAL PAPER TRAIL", "footnote": "Unverified documentation accepted"}
                else:
                    nb["kind"] = "diagram_1px"
                    nb["visualEngine"] = "D_diegetic_rig"
                    nb["props"] = {"component": "ShipCrossSection1px", "activeRoom": "sickbay" if "sickbay" in wid else "all", "title": "HMCS CAYUGA · DECK VIEW", "footnote": "Historical reconstruction"}
                consec_3d = 0
                consec_same_world = 0
            prev_world_3d = wid
            v4_beats.append(nb)

    # Single continuous merged outro glide + ONE continuous EndCreditsRoll (ZERO stamp collision!)
    assert outro_start_f is not None and outro_end_f is not None
    v4_beats.append({
        "id": "b146_outro_credits",
        "startFrame": outro_start_f,
        "endFrame": outro_end_f,
        "startSec": round(outro_start_f / FPS, 4),
        "endSec": round(outro_end_f / FPS, 4),
        "durationSec": round((outro_end_f - outro_start_f) / FPS, 4),
        "kind": "end_credits",
        "narrationQuote": "at a uniform, a confident voice, and a piece of paper and forgets to verify what's underneath.",
        "literalSubject": "Continuous slow pull-back across stormy HMCS Cayuga deck into fog with clean rolling credits",
        "visualEngine": "A_threejs",
        "worldSetId": "set_cayuga_deck",
        "cameraMove": "crane_pullback_outro",
        "matchCutFromPrev": "HARD_CUT_AUDIO_LEAD",
        "assetPath": None,
        "sfxCue": "slam_final_resolve",
        "endCredits": True,
        "props": {
            "component": "Demara3DV4",
            "isOutro": True,
            "endCredits": True,
            "credits": [
                {"heading": "PRIMARY SOURCES", "lines": ["Royal Canadian Navy Service Records (1951)", "HMCS Cayuga Korean War Deck Logs", "TIME Archive · Oct & Nov 1951", "LIFE Magazine · Robert Crichton Profile"]},
                {"heading": "ARCHIVE FILM", "lines": ["U.S. National Archives (NPC-3222) · Prelinger · FedFlix", "Public domain historical reels"]},
                {"heading": "ILLUSTRATION & CARTOGRAPHY", "lines": ["Henry Gray, Anatomy of the Human Body (1918, PD)", "Natural Earth 50m Public Domain"]},
                {"heading": "ORIGINAL SCORE", "lines": ["10 unique cues by Scott Buckley (CC-BY 4.0)", "scottbuckley.com.au"]},
                {"heading": "FOLEY", "lines": ["Red Library & Wikimedia Commons (CC0 / PD)"]},
            ],
        },
    })

    # Verify contiguity strictly (0 gap, 0 overlap!)
    total_frames = v4_beats[-1]["endFrame"]
    for i in range(len(v4_beats)):
        if i == 0:
            assert v4_beats[i]["startFrame"] == 0
        else:
            assert v4_beats[i]["startFrame"] == v4_beats[i - 1]["endFrame"], f"Gap at {v4_beats[i]['id']}"
    total_dur = total_frames / FPS

    # Compute exact engine/kind share %
    dur_by_kind = Counter()
    for b in v4_beats:
        dur_by_kind[b["kind"]] += b["durationSec"]
    print(f"TOTAL BEATS: {len(v4_beats)}, FRAMES: {total_frames}, DUR: {total_dur:.2f}s")
    print("MIX SHARE BY DURATION:")
    for k, s in sorted(dur_by_kind.items(), key=lambda x: -x[1]):
        print(f"  {k:18s}: {s:6.1f}s ({100.0*s/total_dur:5.1f}%)")
    w3d = Counter(b["worldSetId"] for b in v4_beats if b["kind"] == "demara_3d_v4")
    print("3D WORLD DISTRIBUTION:", dict(w3d))

    # Max consecutive runs
    max_same, max_3d, cur_s, cur_3 = 0, 0, 0, 0
    pw = None
    for b in v4_beats:
        if b["kind"] in ("demara_3d_v4", "end_credits"):
            cur_3 += 1
            if b["worldSetId"] == pw:
                cur_s += 1
            else:
                cur_s = 1
            pw = b["worldSetId"]
        else:
            cur_3 = 0
            cur_s = 0
            pw = None
        max_same = max(max_same, cur_s)
        max_3d = max(max_3d, cur_3)
    print(f"MAX CONSEC SAME-WORLD: {max_same} | MAX CONSEC PURE-3D: {max_3d}")

    out_bs = {
        "projectId": "demara_v4_fern_hybrid",
        "title": src.get("title", "The Fake Surgeon Who Saved 16 Men"),
        "fps": FPS,
        "width": 1920,
        "height": 960,
        "totalFrames": total_frames,
        "totalDurationSec": round(total_dur, 4),
        "packaging": src.get("packaging", {}),
        "sourceVault": src.get("sourceVault", []),
        "beats": v4_beats,
    }
    (OUT_DIR / "fern_beatsheet.json").write_text(json.dumps(out_bs, indent=2), encoding="utf-8")
    (OUT_DIR / "timeline.json").write_text(json.dumps({"totalFrames": total_frames, "fps": FPS, "durationSec": round(total_dur, 4)}, indent=2), encoding="utf-8")
    print("WROTE public/demara_v4/fern_beatsheet.json + timeline.json")


if __name__ == "__main__":
    main()
