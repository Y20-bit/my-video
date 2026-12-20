import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";

// Route all Remotion temp bundles off C: to E:/remotion-tmp
const tmpRoot = "E:/remotion-tmp";
fs.mkdirSync(tmpRoot, { recursive: true });
process.env.TEMP = tmpRoot;
process.env.TMP = tmpRoot;
process.env.REMOTION_TMP = tmpRoot;

const compId = "ToeTableShort";
const folder = "toetable";
const previewFrames = [0, 126, 278, 414, 512, 668, 711, 780, 1060, 1100, 1220, 1487];
const consistFrames = [508, 509, 510, 511, 512, 513];

const outBase = path.resolve("out", folder);
const prevDir = path.join(outBase, "previews");
const consDir = path.join(outBase, "consistency");
fs.mkdirSync(prevDir, { recursive: true });
fs.mkdirSync(consDir, { recursive: true });

console.log("1/5 Type-checking with tsc --noEmit...");
execSync("node node_modules/typescript/bin/tsc --noEmit", { stdio: "inherit" });

console.log("2/5 Auditing camera motion for frozen holds (>= 6 frames)...");
{
  const { build } = await import("esbuild");
  const built = await build({
    entryPoints: [path.resolve("src/videos", folder, "story.ts")],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
  });
  const tmpStory = path.join(outBase, "_audit_story.mjs");
  fs.writeFileSync(tmpStory, built.outputFiles[0].text);
  const mod = await import(`file://${tmpStory.replace(/\\/g, "/")}`);
  let frozenRun = 0;
  const ranges = [];
  let prev = mod.camAt(0);
  for (let f = 1; f < mod.TOTAL_FRAMES; f++) {
    const cur = mod.camAt(f);
    const d =
      Math.hypot(cur.pos[0] - prev.pos[0], cur.pos[1] - prev.pos[1], cur.pos[2] - prev.pos[2]) +
      Math.hypot(cur.look[0] - prev.look[0], cur.look[1] - prev.look[1], cur.look[2] - prev.look[2]);
    if (d < 1e-4 && Math.abs(cur.fov - prev.fov) < 1e-3 && Math.abs(cur.roll - prev.roll) < 1e-3) {
      frozenRun++;
    } else {
      if (frozenRun >= 6) ranges.push(`${f - frozenRun}-${f - 1} (${frozenRun}f)`);
      frozenRun = 0;
    }
    prev = cur;
  }
  if (frozenRun >= 6) ranges.push(`${mod.TOTAL_FRAMES - frozenRun}-${mod.TOTAL_FRAMES - 1} (${frozenRun}f)`);
  if (ranges.length) {
    console.warn("WARNING - Frozen camera spans >=6f:", ranges.join(", "));
  } else {
    console.log(`PASS - ZERO frozen camera spans >=6f across ${mod.TOTAL_FRAMES} frames!`);
  }
  fs.rmSync(tmpStory, { force: true });
}

console.log("3/5 Bundling Remotion project once...");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: compId, inputProps: { withAudio: false } });

const browserErrors = [];
const renderOne = async (f, file) => {
  await renderStill({
    composition,
    serveUrl,
    frame: Math.min(f, composition.durationInFrames - 1),
    output: file,
    scale: 0.5,
    imageFormat: "png",
    inputProps: { withAudio: false },
    chromiumOptions: { gl: "swangle" },
    timeoutInMilliseconds: 180000,
    onBrowserLog: (log) => {
      if (log.type === "error" || log.type === "warning") {
        const msg = `[browser ${log.type}] f${f}: ${log.text}`;
        console.log(msg);
        if (log.type === "error") browserErrors.push(msg);
      }
    },
  });
};

const patchOnly = process.argv.includes("--patch");
const patchTargets = new Set([126, 1220]);

console.log(`4/5 Rendering ${patchOnly ? "patched Round 3 stills" : `${previewFrames.length} key stills + ${consistFrames.length} consecutive frames`}...`);
const prevFiles = [];
for (let i = 0; i < previewFrames.length; i++) {
  const f = previewFrames[i];
  const file = path.join(prevDir, `p_${String(i).padStart(2, "0")}_f${f}.png`);
  if (!patchOnly || patchTargets.has(f) || !fs.existsSync(file)) {
    await renderOne(f, file);
    console.log(`  preview f${f} done`);
  } else {
    console.log(`  preview f${f} reused`);
  }
  prevFiles.push(file);
}
const consFiles = [];
for (let i = 0; i < consistFrames.length; i++) {
  const f = consistFrames[i];
  const file = path.join(consDir, `c_${String(i).padStart(2, "0")}_f${f}.png`);
  if (!patchOnly || !fs.existsSync(file)) {
    await renderOne(f, file);
    console.log(`  consistency f${f} done`);
  }
  consFiles.push(file);
}

console.log("5/5 Stitching preview_sheet.png and consistency_sheet.png...");
const prevSheet = path.join(outBase, "preview_sheet.png");
const prevInputs = prevFiles.map((p) => `-i "${p}"`).join(" ");
execSync(
  `ffmpeg -y -hide_banner -loglevel error ${prevInputs} -filter_complex "concat=n=${prevFiles.length}:v=1:a=0,tile=4x3:padding=8:color=#111318" -frames:v 1 -update 1 "${prevSheet}"`,
  { stdio: "inherit" }
);

const consSheet = path.join(outBase, "consistency_sheet.png");
const consInputs = consFiles.map((p) => `-i "${p}"`).join(" ");
execSync(
  `ffmpeg -y -hide_banner -loglevel error ${consInputs} -filter_complex "concat=n=${consFiles.length}:v=1:a=0,tile=3x2:padding=8:color=#111318" -frames:v 1 -update 1 "${consSheet}"`,
  { stdio: "inherit" }
);

console.log(`\nREADY:\n  ${prevSheet}\n  ${consSheet}\n  Browser errors: ${browserErrors.length}`);
