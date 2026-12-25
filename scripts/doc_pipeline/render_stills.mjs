#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

function parseArgs(argv) {
  const args = {
    composition: "KnightCapitalDoc",
    slug: "knight",
    frames: "auto",
    outDir: "",
    scale: 0.5,
    manifestOut: "",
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
    }
  }
  if (!args.outDir) {
    args.outDir = path.resolve("out", args.slug, "stills");
  } else {
    args.outDir = path.resolve(args.outDir);
  }
  return args;
}

function buildAutoFrames(timeline) {
  const total = timeline.totalFrames;
  const beats = timeline.beats || [];
  const entries = [];
  const seen = new Set();

  const add = (frame, kind, beatId) => {
    const f = Math.max(0, Math.min(total - 1, Math.round(frame)));
    if (!seen.has(f)) {
      seen.add(f);
      entries.push({ frame: f, kind, beatId });
    }
  };

  // 1) 2 interior keyframes per beat (early-mid & late-mid inside active beat content)
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    const span = Math.max(1, b.endFrame - b.startFrame);
    const f1 = b.startFrame + Math.round(span * (i === 0 ? 0.22 : 0.34));
    const f2 = b.startFrame + Math.round(span * (i === beats.length - 1 ? 0.78 : 0.74));
    add(f1, "keyframe", b.id);
    add(f2, "keyframe", b.id);
  }

  // 2) Transition midpoints (include all beat transitions up to 26 total stills)
  const transitions = [];
  for (let i = 1; i < beats.length; i++) {
    const b = beats[i];
    const kind = b.transitionIn || "cut";
    if (kind === "cut") continue;
    // TransitionDeck overlaps around beat.startFrame (typically +4..+7 frames into incoming beat)
    const offset = kind === "flash-cut" ? 1 : 5;
    transitions.push({
      frame: b.startFrame + offset,
      kind: `transition:${kind}`,
      beatId: b.id,
    });
  }

  const maxTransitions = Math.max(0, 26 - entries.length);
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

async function main() {
  const args = parseArgs(process.argv);
  const timelinePath = path.resolve("public", args.slug, "timeline.json");
  if (!fs.existsSync(timelinePath)) {
    throw new Error(`Timeline not found: ${timelinePath}`);
  }
  const timeline = JSON.parse(fs.readFileSync(timelinePath, "utf8"));

  let framePlan;
  if (args.frames === "auto") {
    framePlan = buildAutoFrames(timeline);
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

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
