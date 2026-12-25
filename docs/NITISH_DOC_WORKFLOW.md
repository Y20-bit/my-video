# Nitish-Rajput 60 fps Documentary Workflow (`1920x1080`)

This SOP defines the repeatable, zero-mistake pipeline for turning any new voiceover recording and script into a broadcast-grade, Nitish-Rajput-style `1920x1080` `60 fps` Remotion documentary composition rendered remotely via GitHub Actions.

---

## 1. Directory Layout Convention

For any new documentary with slug `<slug>` (example: `knight`):

```text
e:\my-video\
├── <slug>-short/
│   ├── assets/                 # Deterministic asset fetch/generation scripts (optional)
│   └── audio/
│       ├── beats.json          # Committed beat & SFX manifest
│       ├── stem_voice_tight.wav# Local intermediate (do NOT commit)
│       ├── stem_score.wav      # Local intermediate (do NOT commit)
│       ├── stem_sfx.wav        # Local intermediate (do NOT commit)
│       └── mix_raw.wav         # Local intermediate (do NOT commit)
├── public/<slug>/
│   ├── mix.wav                 # Committed mastered 48kHz stereo PCM audio
│   ├── timeline.json           # Committed 60fps beat + cue + SFX frame map
│   ├── audio_report.json       # Committed ebur128 + silencedetect verification report
│   └── *.jpg / *.png           # Committed static visual assets (never fetched at CI time)
├── src/
│   ├── lib/nitish-doc/         # Shared 60fps motion-graphics engine (reused across slugs)
│   ├── videos/<slug>/
│   │   ├── timeline.ts         # Typed wrapper + getCueProgress() helpers
│   │   ├── <CompName>.tsx      # Main composition (<TransitionDeck> + <DocAtmosphere>)
│   │   └── *Scene.tsx          # Custom story scenes using nitish-doc primitives
│   └── Root.tsx                # Registers <Composition id="<CompName>" ... />
├── scripts/doc_pipeline/
│   ├── process_audio.py        # VO conditioning, pause removal, score/SFX, loudnorm, timeline.json
│   ├── validate_doc.py         # Automated 4-gate pre-render validator
│   └── render_stills.mjs       # Keyframe & transition still extractor (scale=0.5, swangle)
└── out/<slug>/                 # Local validation stills + contact_sheet.png (gitignored/untracked)
```

---

## 2. Step-by-Step Production Workflow

### Step 1 — Inspect Voiceover Speech Chunks & Pauses
Run `process_audio.py --inspect-pauses` on the raw human voiceover (`.mp3` or `.wav`) to measure exact speech chunk indices and silent gaps at `-40 dBFS`:

```bash
python scripts/doc_pipeline/process_audio.py \
  --input path/to/voiceover.mp3 \
  --inspect-pauses --silence-db -40.0 --min-pause 0.14
```

This prints deterministic JSON listing `chunks: [[idx, startSec, endSec, durSec], ...]` and `pauses: [[afterChunkIdx, startSec, endSec, durSec], ...]`.

### Step 2 — Author `<slug>-short/audio/beats.json`
Create `beats.json` dividing the story into visual beats, selecting `transitionIn` (`"cut" | "whip-slide" | "zoom-punch" | "crimson-wipe" | "flash-cut" | "paper-tear"`), and scheduling story-synced `sfx` events (`boom`, `sub_drop`, `whoosh`, `paper_rip`, `marker_swipe`, `ink_draw`, `bell_ring`, `server_ok`, `server_err`, `ticker_burst`, `alarm_pulse`, `mouse_click`).

Two chunk-mapping modes are supported:

1. **Explicit `chunkIndices` (Recommended for tight clause sync):**
   ```json
   {
     "slug": "<slug>",
     "fps": 60,
     "silenceDb": -40.0,
     "minPauseSec": 0.14,
     "leadSec": 0.06,
     "tailSec": 0.08,
     "beats": [
       {
         "id": "cold_open",
         "label": "Cold Open Hook",
         "transcript": "Opening sentence...",
         "transitionIn": "cut",
         "chunkIndices": [0, 1, 2],
         "cueTexts": ["Clause 1", "Clause 2", "Clause 3"],
         "gapAfterSec": 0.15,
         "sfx": [
           { "kind": "boom", "offsetSec": 0.0, "amp": 0.95 },
           { "kind": "whoosh", "atChunkEndIndex": 2, "offsetSec": -0.08, "amp": 0.85 }
         ]
       }
     ]
   }
   ```
   *(You can also use `sourceRangeSec: [startSec, endSec]` on a beat instead of `chunkIndices`.)*

2. **Proportional `autoMerge` Mode (Fast drafting for new scripts):**
   Omit both `chunkIndices` and `sourceRangeSec` from every beat in `beats.json`. `process_audio.py` automatically distributes detected speech chunks across beats proportionally by `transcript` character length (guaranteeing at least 1 chunk per beat) and splits `transcript` into matching `cues[]`.

### Step 3 — Process Audio, Tighten Pauses & Emit `timeline.json`
```bash
python scripts/doc_pipeline/process_audio.py \
  --input path/to/voiceover.mp3 \
  --beats <slug>-short/audio/beats.json \
  --out-dir public/<slug> \
  --work-dir <slug>-short/audio \
  --slug <slug> \
  --fps 60
```

What this enforces automatically:
- Conditions VO (80 Hz HPF, documentary warmth/presence EQ, soft-knee `3.2:1` RMS compression).
- Trims leading silence `<= 0.08s`, trailing silence `<= 0.10s`, intra-beat pauses to `0.07–0.12s`, and inter-beat pauses to `0.13–0.16s` with `12 ms` raised-cosine crossfades.
- Synthesizes evolving D-minor documentary score (`< 2.1 kHz`, drops cleanly before final beat while keeping subtle room-tone sub-tail above `-38 dB` until `<= 0.12s` from EOF) and story-synced SFX.
- Applies smooth voice-envelope sidechain ducking (`-12 dB` on score, `-3 dB` on SFX) and masters via `ffmpeg loudnorm=I=-16.0:TP=-1.5:LRA=4.0:linear=false` to `public/<slug>/mix.wav` (`48 kHz` stereo `pcm_s16le`).
- Probes final `mix.wav` via `ffprobe` to compute `totalFrames = ceil(durationSec * 60)`, emits contiguous `public/<slug>/timeline.json`, and asserts **0** silent gaps `> 0.25s` at `-40 dB` on **both** `mix.wav` and `stem_voice_tight.wav` in `public/<slug>/audio_report.json`.

### Step 4 — Prepare Verified Static Visual Assets
- Place all `.jpg`/`.png` textures, archival photos, maps, thumbnails, and `grain.png` directly inside `public/<slug>/`.
- **Never** fetch images over the network during Remotion render or GitHub Actions CI. If using a fetch script (like `knight-short/assets/fetch_assets.py`), commit the generated/downloaded files in `public/<slug>/` and verify aspect ratios & crops visually before composing.

### Step 5 — Compose 60 fps Scenes Using `src/lib/nitish-doc/`
Create `src/videos/<slug>/timeline.ts` and `src/videos/<slug>/<CompName>.tsx`:
- **Audio & Timing:** Include `<Audio src={staticFile("<slug>/mix.wav")} />` gated by `withAudio !== false`. Drive all scene boundaries and cue animations from `timeline.json` and `useVideoConfig().fps`.
- **Transitions & Atmosphere:** Wrap scenes in `<TransitionDeck scenes={...} defaultTransitionFrames={14} />` and overlay `<DocAtmosphere grainSrc="<slug>/grain.png" />` globally.
- **Local Frame Scope:** When rendering `SceneBlocks` (`MapDiorama3D`, `PrimaryDocCard`, `DataArcChart`, `NewsprintCollage`, `ChapterSlamCard`) inside `TransitionDeck`'s `render(localFrame, durationFrames)`, wrap each scene in a `<Sequence from={globalFrame - clampedLocal} durationInFrames={durationFrames} layout="none">` helper so `useCurrentFrame()` and `useVideoConfig().durationInFrames` reflect the beat's local frame window.
- **DOM-Locked Annotations:** Always wrap target inline spans with `<HighlightMark>`, `<InkCircle>`, and `<InkUnderline>` — never hardcode parent SVG coordinates.
- **Strict Remotion Hygiene:**
  - Use `<Img>` (never raw `<img>`), `random(seed)` from `"remotion"` (never `Math.random()`), and zero CSS `transition`/`animation`.
  - Use only CI-safe font stacks exported from `src/lib/nitish-doc/tokens.ts` (`FONT_SERIF`, `FONT_CONDENSED`, `FONT_BODY`, `FONT_MONO`) for identical Windows/Ubuntu text metrics.
  - Ensure zero flat `#000`/`#040404` black frames and zero text/arc/callout overlaps.

### Step 6 — Run Automated Pre-Render Validation (`validate_doc.py`)
Register `<Composition id="<CompName>" ... durationInFrames={TOTAL_FRAMES} fps={60} width={1920} height={1080} defaultProps={{ withAudio: true }} />` in `src/Root.tsx`, then run:

```bash
python scripts/doc_pipeline/validate_doc.py \
  --composition <CompName> \
  --slug <slug>
```

On Windows PowerShell, `validate_doc.py` automatically invokes `npx.cmd`; on Linux/CI it invokes `npx`. It verifies:
1. `timeline.json` contiguity (`fps === 60`, `0..totalFrames`, `ffprobe` parity) and all `staticFile()` asset paths.
2. `mix.wav` & `stem_voice_tight.wav` audio specs (`48 kHz` stereo, `-17.5..-14.0 LUFS`, `TP <= -1.0 dBFS`, `0` silences `> 0.25s`).
3. `tsc --noEmit` and `eslint src/lib/nitish-doc src/videos/<slug> src/Root.tsx`.
4. `18–22` `renderStill` frames (2 per beat + transition midpoints at `scale=0.5`, `--gl=swangle`) passing automated luminance/contrast checks and stitched into `out/<slug>/contact_sheet.png`.

**Mandatory Visual Check:** Open `out/<slug>/contact_sheet.png` and inspect every tile for text alignment, ink-circle placement, readable contrast, clean transitions, and zero overlaps before committing.

### Step 7 — Commit, Push & Render Remotely on GitHub Actions
Do **not** run a full local Remotion video render (`npx remotion render ... video.mp4`). Instead:
1. Stage **only** deliverable paths explicitly (never `git add -A` or `git add .`, and never commit `<slug>-short/audio/*.wav` intermediates or `out/`):
   ```bash
   git add <slug>-short/audio/beats.json public/<slug>/ src/lib/nitish-doc/ src/videos/<slug>/ src/Root.tsx scripts/doc_pipeline/ docs/ .github/workflows/render-1080p.yml
   ```
2. Push to `main` (`git push origin main`) to trigger `.github/workflows/render-1080p.yml` (or dispatch manually with `composition=<CompName>`, `folder=<slug>`, `scale=1`).
3. Download the rendered `<CompName>-render` (`out/<slug>/final.mp4`) artifact from the GitHub Actions run.
