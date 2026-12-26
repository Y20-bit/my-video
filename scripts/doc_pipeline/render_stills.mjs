#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

export function parseArgs(argv) {
  const args = {
    composition: "KnightCapitalDoc",
    slug: "knight",
    frames: "auto",
    outDir: "",
    scale: 0.5,
    manifestOut: "",
    maxStills: 0,
    timeline: "",
    planOnly: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--composition" && v) {
      args.composition = v;
      i++;
    } else if (k === "--slug" && v) {
      args.slug = v;
      i++;
    } else if (k === "--frames" && v) {
      args.frames = v;
      i++;
    } else if (k === "--out-dir" && v) {
      args.outDir = v;
      i++;
    } else if (k === "--scale" && v) {
      args.scale = parseFloat(v);
      i++;
    } else if (k === "--manifest-out" && v) {
      args.manifestOut = v;
      i++;
    } else if (k === "--max-stills" && v) {
      args.maxStills = parseInt(v, 10) || 0;
      i++;
    } else if (k === "--timeline" && v) {
      args.timeline = v;
      i++;
    } else if (k === "--plan-only") {
      args.planOnly = true;
    }
  }
  if (!args.outDir) {
    args.outDir = path.resolve("out", args.slug, "stills");
  } else {
    args.outDir = path.resolve(args.outDir);
  }
  return args;
}

function uniformSampleIndices(length, count) {
  if (count <= 0 || length <= 0) return [];
  if (count >= length) return Array.from({ length }, (_, i) => i);
  if (count === 1) return [0];
  const picked = new Set();
  for (let j = 0; j < count; j++) {
    let idx = Math.round((j * (length - 1)) / (count - 1));
    if (picked.has(idx)) {
      // Step to nearest unused index if rounding collided
      for (let delta = 1; delta < length; delta++) {
        if (idx + delta < length && !picked.has(idx + delta)) {
          idx = idx + delta;
          break;
        }
        if (idx - delta >= 0 && !picked.has(idx - delta)) {
          idx = idx - delta;
          break;
        }
      }
    }
    picked.add(idx);
  }
  return Array.from(picked).sort((a, b) => a - b);
}

export function buildAutoFrames(timeline, maxStills = 0) {
  const total = timeline.totalFrames;
  const beats = timeline.beats || [];
  const entries = [];
  const seen = new Set();

  const add = (frame, kind, beatId, extra = {}) => {
    const f = Math.max(0, Math.min(total - 1, Math.round(frame)));
    if (!seen.has(f)) {
      seen.add(f);
      entries.push({ frame: f, kind, beatId, ...extra });
    }
  };

  // Candidate interior keyframes (2 per beat: early-mid & late-mid inside active beat content)
  const keyCandidates = [];
  const keySeen = new Set();
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    const span = Math.max(1, b.endFrame - b.startFrame);
    const f1 = Math.max(0, Math.min(total - 1, Math.round(b.startFrame + span * (i === 0 ? 0.22 : 0.34))));
    const f2 = Math.max(0, Math.min(total - 1, Math.round(b.startFrame + span * (i === beats.length - 1 ? 0.78 : 0.74))));
    for (const f of [f1, f2]) {
      if (!keySeen.has(f)) {
        keySeen.add(f);
        keyCandidates.push({
          frame: f,
          kind: "keyframe",
          beatId: b.id,
          beatIndex: i,
          act: b.act ?? null,
        });
      }
    }
  }

  // Candidate transition midpoints (non-cut beat transitions)
  const transitions = [];
  for (let i = 1; i < beats.length; i++) {
    const b = beats[i];
    const kind = b.transitionIn || "cut";
    if (kind === "cut") continue;
    // TransitionDeck overlaps around beat.startFrame (typically +4..+7 frames into incoming beat)
    const offset = kind === "flash-cut" ? 1 : 5;
    transitions.push({
      frame: Math.max(0, Math.min(total - 1, Math.round(b.startFrame + offset))),
      kind: `transition:${kind}`,
      beatId: b.id,
      beatIndex: i,
      act: b.act ?? null,
    });
  }

  // Preserve exact legacy behavior when --max-stills is omitted (<= 0) or fits within legacy 26-still envelope
  if (!maxStills || maxStills <= 0 || beats.length * 2 <= maxStills) {
    for (const kc of keyCandidates) {
      add(kc.frame, kc.kind, kc.beatId);
    }

    const cap = maxStills > 0 ? maxStills : 26;
    const maxTransitions = Math.max(0, cap - entries.length);
    const selectedTransitions =
      transitions.length <= maxTransitions
        ? transitions
        : transitions
            .filter(
              (_, idx) =>
                Math.floor((idx * maxTransitions) / transitions.length) !==
                Math.floor(((idx - 1) * maxTransitions) / transitions.length)
            )
            .slice(0, maxTransitions);

    for (const tr of selectedTransitions) {
      add(tr.frame, tr.kind, tr.beatId);
    }

    entries.sort((a, b) => a.frame - b.frame);
    return entries;
  }

  // Uniform downsampling across interior keyframes AND transitions spanning beat 0..beats.length-1
  const targetTotal = Math.max(1, maxStills);
  let transBudget = 0;
  if (transitions.length > 0 && targetTotal >= 4) {
    transBudget = Math.min(transitions.length, Math.max(2, Math.round(targetTotal * 0.25)));
  }
  const keyBudget = Math.min(keyCandidates.length, targetTotal - transBudget);
  if (keyBudget + transBudget < targetTotal && transitions.length > transBudget) {
    transBudget = Math.min(transitions.length, targetTotal - keyBudget);
  }

  const pickedKeyIdxs = new Set(uniformSampleIndices(keyCandidates.length, keyBudget));

  // Ensure every act present in keyCandidates gets at least 1 keyframe if budget permits
  const actsOrder = [];
  const actToCandidateIdxs = new Map();
  keyCandidates.forEach((kc, idx) => {
    if (kc.act !== null && kc.act !== undefined) {
      if (!actToCandidateIdxs.has(kc.act)) {
        actToCandidateIdxs.set(kc.act, []);
        actsOrder.push(kc.act);
      }
      actToCandidateIdxs.get(kc.act).push(idx);
    }
  });
  if (actsOrder.length > 0 && keyBudget >= actsOrder.length) {
    const missingActs = actsOrder.filter(
      (act) => !actToCandidateIdxs.get(act).some((idx) => pickedKeyIdxs.has(idx))
    );
    if (missingActs.length > 0) {
      const actCounts = new Map();
      for (const idx of pickedKeyIdxs) {
        const a = keyCandidates[idx].act;
        actCounts.set(a, (actCounts.get(a) || 0) + 1);
      }
      for (const act of missingActs) {
        const cands = actToCandidateIdxs.get(act);
        const midCand = cands[Math.floor(cands.length / 2)];
        // Swap out a non-endpoint candidate from the most-represented act
        let donorIdx = -1;
        let bestCount = 1;
        for (const idx of pickedKeyIdxs) {
          if (idx === 0 || idx === keyCandidates.length - 1) continue;
          const cnt = actCounts.get(keyCandidates[idx].act) || 0;
          if (cnt > bestCount) {
            bestCount = cnt;
            donorIdx = idx;
          }
        }
        if (donorIdx !== -1) {
          const donorAct = keyCandidates[donorIdx].act;
          pickedKeyIdxs.delete(donorIdx);
          actCounts.set(donorAct, actCounts.get(donorAct) - 1);
          pickedKeyIdxs.add(midCand);
          actCounts.set(act, (actCounts.get(act) || 0) + 1);
        }
      }
    }
  }

  for (const idx of Array.from(pickedKeyIdxs).sort((a, b) => a - b)) {
    const kc = keyCandidates[idx];
    add(kc.frame, kc.kind, kc.beatId);
  }

  const pickedTransIdxs = uniformSampleIndices(transitions.length, transBudget);
  for (const idx of pickedTransIdxs) {
    if (entries.length >= targetTotal) break;
    const tr = transitions[idx];
    add(tr.frame, tr.kind, tr.beatId);
  }

  entries.sort((a, b) => a.frame - b.frame);
  return entries.slice(0, targetTotal);
}

async function main() {
  const args = parseArgs(process.argv);
  const timelinePath = args.timeline
    ? path.resolve(args.timeline)
    : path.resolve("public", args.slug, "timeline.json");
  if (!fs.existsSync(timelinePath)) {
    throw new Error(`Timeline not found: ${timelinePath}`);
  }
  const timeline = JSON.parse(fs.readFileSync(timelinePath, "utf8"));

  let framePlan;
  if (args.frames === "auto") {
    framePlan = buildAutoFrames(timeline, args.maxStills);
  } else {
    framePlan = args.frames
      .split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n))
      .map((f) => ({
        frame: Math.max(0, Math.min(timeline.totalFrames - 1, f)),
        kind: "manual",
        beatId:
          (timeline.beats || []).find((b) => f >= b.startFrame && f < b.endFrame)?.id ||
          "unknown",
      }));
  }

  if (args.planOnly) {
    console.log(
      JSON.stringify(
        {
          composition: args.composition,
          slug: args.slug,
          totalFrames: timeline.totalFrames,
          maxStills: args.maxStills,
          count: framePlan.length,
          stills: framePlan,
        },
        null,
        2
      )
    );
    return;
  }

  fs.rmSync(args.outDir, { recursive: true, force: true });
  fs.mkdirSync(args.outDir, { recursive: true });

  console.error(`[render_stills] Bundling src/index.ts for ${args.composition}...`);
  const serveUrl = await bundle({
    entryPoint: path.resolve("src/index.ts"),
  });

  const composition = await selectComposition({
    serveUrl,
    id: args.composition,
    inputProps: { withAudio: false },
  });

  const rendered = [];
  for (let i = 0; i < framePlan.length; i++) {
    const item = framePlan[i];
    const safeFrame = Math.min(item.frame, composition.durationInFrames - 1);
    const outFile = path.join(
      args.outDir,
      `still_${String(i).padStart(2, "0")}_f${String(safeFrame).padStart(4, "0")}.png`
    );
    await renderStill({
      composition,
      serveUrl,
      frame: safeFrame,
      output: outFile,
      scale: args.scale,
      imageFormat: "png",
      inputProps: { withAudio: false },
      chromiumOptions: { gl: "swangle" },
    });
    rendered.push({
      index: i,
      frame: safeFrame,
      sec: Number((safeFrame / (timeline.fps || 60)).toFixed(3)),
      kind: item.kind,
      beatId: item.beatId,
      path: outFile,
    });
    console.error(`[render_stills] Rendered ${i + 1}/${framePlan.length}: f${safeFrame} (${item.kind})`);
  }

  const manifest = {
    composition: args.composition,
    slug: args.slug,
    totalFrames: composition.durationInFrames,
    fps: composition.fps,
    scale: args.scale,
    count: rendered.length,
    stills: rendered,
  };

  const manifestPath = args.manifestOut
    ? path.resolve(args.manifestOut)
    : path.join(path.dirname(args.outDir), "stills_manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
