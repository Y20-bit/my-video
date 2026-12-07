// Usage: node scripts/fast-preview.mjs WindowShort window 20,150,330,540,780,1055,1330,1618
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";

const [, , compId = "WindowShort", folder = "window", framesArg = "20,150,330,540,780,1055,1330,1618"] = process.argv;
const frames = framesArg.split(",").map((n) => parseInt(n.trim(), 10)).filter((n) => !Number.isNaN(n));
const outDir = path.resolve("out", folder, "previews");
fs.mkdirSync(outDir, { recursive: true });

console.log("1/4 Type-checking...");
execSync("npx tsc --noEmit", { stdio: "inherit" });

console.log("2/4 Auditing camera motion for frozen holds...");
const storyPath = path.resolve("src/videos", folder, "story.ts");
if (fs.existsSync(storyPath)) {
  const { build } = await import("esbuild");
  const built = await build({ entryPoints: [storyPath], bundle: true, write: false, format: "esm", platform: "node" });
  const tmpStory = path.join(outDir, "_audit_story.mjs");
  fs.writeFileSync(tmpStory, built.outputFiles[0].text);
  const mod = await import(`file://${tmpStory.replace(/\\/g, "/")}`);
  if (typeof mod.camAt === "function" && typeof mod.TOTAL_FRAMES === "number") {
    const px = (v) => (Array.isArray(v) ? v[0] : v.x);
    const py = (v) => (Array.isArray(v) ? v[1] : v.y);
    const pz = (v) => (Array.isArray(v) ? v[2] : v.z);
    let frozenRun = 0;
    const ranges = [];
    let prev = mod.camAt(0);
    for (let f = 1; f < mod.TOTAL_FRAMES; f++) {
      const cur = mod.camAt(f);
      const d = Math.hypot(px(cur.pos) - px(prev.pos), py(cur.pos) - py(prev.pos), pz(cur.pos) - pz(prev.pos))
        + Math.hypot(px(cur.look) - px(prev.look), py(cur.look) - py(prev.look), pz(cur.look) - pz(prev.look));
      if (d < 1e-4 && Math.abs((cur.fov ?? 40) - (prev.fov ?? 40)) < 1e-3 && Math.abs((cur.roll ?? 0) - (prev.roll ?? 0)) < 1e-3) {
        frozenRun++;
      } else {
        if (frozenRun >= 4) ranges.push(`${f - frozenRun}-${f - 1} (${frozenRun}f)`);
        frozenRun = 0;
      }
      prev = cur;
    }
    if (frozenRun >= 4) ranges.push(`${mod.TOTAL_FRAMES - frozenRun}-${mod.TOTAL_FRAMES - 1} (${frozenRun}f)`);
    if (ranges.length) console.warn("WARNING - Frozen camera spans:", ranges.join(", "));
    else console.log(`PASS - Zero frozen camera spans across ${mod.TOTAL_FRAMES} frames.`);
  }
  fs.rmSync(tmpStory, { force: true });
}

console.log(`3/4 Rendering ${frames.length} half-res stills...`);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: compId, inputProps: { withAudio: false } });
const rendered = [];
for (let i = 0; i < frames.length; i++) {
  const f = Math.min(frames[i], composition.durationInFrames - 1);
  const file = path.join(outDir, `still_${String(i).padStart(2, "0")}_f${f}.png`);
  await renderStill({
    composition, serveUrl, frame: f, output: file, scale: 0.5, imageFormat: "png",
    inputProps: { withAudio: false }, chromiumOptions: { gl: "swangle" },
    onBrowserLog: (log) => console.log("[browser]", log.type, log.text),
  });
  rendered.push(file);
  console.log(`  Rendered frame ${f}`);
}

console.log("4/4 Stitching preview_sheet.png...");
const sheetPath = path.resolve("out", folder, "preview_sheet.png");
const cols = Math.min(4, rendered.length);
const rows = Math.ceil(rendered.length / cols);
const inputs = rendered.map((p) => `-i "${p}"`).join(" ");
execSync(`ffmpeg -y ${inputs} -filter_complex "concat=n=${rendered.length}:v=1:a=0,tile=${cols}x${rows}:padding=8:color=#111318" -frames:v 1 -update 1 "${sheetPath}"`, { stdio: "inherit" });
console.log(`\nPREVIEW READY: ${sheetPath}`);
