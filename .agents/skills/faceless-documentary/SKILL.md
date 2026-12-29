---
name: faceless-documentary
description: >-
  Self-improving production, cinema-grade 2D/2.5D/3D visual craft, FT/Vox
  editorial data-viz, <=4s retention pacing, QA, GitHub Actions 1080p60
  rendering, safe artifact verification, and post-render/analytics retrospective
  workflow for faceless 16:9 documentaries and 40-45s Shorts in this Remotion
  repository. Use when planning, scripting, building, auditing, upgrading, or
  rendering any documentary video so each release beats the previous one.
---

# Self-Learning Faceless Documentary Workflow

## Phase 0 — Load Prior Lessons, Packaging & Retention Plan
1. Read [quality_ledger.md](./references/quality_ledger.md), [rejected_media.md](./references/rejected_media.md), [fern_style_bible.md](./references/fern_style_bible.md), [dhruv_10_forensic_bible.md](./references/dhruv_10_forensic_bible.md), and relevant sections of [craft_playbook.md](./references/craft_playbook.md) **before** scripting, designing scenes, or picking clips.
2. Copy the latest video's metrics row and commit to **>= 3 concrete V+1 targets** that beat it (quality, cohesion, pacing, charts, and retention).
3. **Mandatory Storyboard-First Fern Workflow (`fern_beatsheet.json`):**
   - **Never build asset-pool-first.** Lock `world_bible.json` (70/20/10 *Cold Case Silicon* palette or video-specific override + `4–8` persistent `worldSetId`s + `MASTER_STYLE_PROMPT`) **before** generating or sourcing a single frame.
   - Author `fern_beatsheet.json` enforcing **`1 Spoken Sentence = 1 Literal Visual Proof`** across the **4 Visual Engines** (`A_threejs`, `B_omni_i2v`, `C_depth25d`, `D_diegetic_rig`), aligned strictly to **word-level timestamps** (never segment-start `find_ms()` guesses that cause collisions/deletions!).
   - **PERMANENTLY BANNED:**
     - **`EXTRA_POOL` round-robin stock filler** (or any automated filler loop injecting unrelated clips to hit cut-rate targets — caused `115/258` random beats in V7!).
     - **Hardcoded post-soundbite patch clips** (e.g. `v6_office_dev_4k.mp4@0.5s` spawning micro-flash glitches and `10×` reuse).
     - **Mid-read shredding** of charts or press cards with random B-roll cutaways.
     - **Non-evidence stock wallpaper** (`ai2027/video/*` requires `isPrimaryEvidence: true` + non-empty `evidenceLabel` and must pass `rejected_media.md`).
4. **Script & Retention Architecture Check (before building scenes):**
   - **Long-form:**
     - **Packaging first ("Power Transfer"):** Confirm Title + Thumbnail (`2–4` words max, never repeat title verbatim, 1 accent color, `<20 ms` mobile scan, visual curiosity gap) pulls curiosity via concrete human stakes; `0:00–0:30` has zero logos/preamble, `0–15 s` pays off the click promise immediately, then pivots into the deeper thesis.
     - **Hard black reset** exiting the cold open; music mood switches completely for the body.
     - **Emotional wave + `~2 min` forward-teasing:** Plant explicit open loops / stakes escalations every `~2 minutes` (tease the upcoming act/payoff before resolving the current question).
     - **Micro-soundbite cadence:** Weave crisp `2–6 s` real audio texture/pauses every `~30–60 s`.
   - **Shorts (`40–45 s`):**
     - `Hook (3–5 s)` visual+verbal interrupt → `Base (~35 s)` in 3 tight beats with a **`~15 s` curiosity re-spike** → `CTA (3–5 s)`.
     - Compress ruthlessly: cut every filler phrase (3 lines → 1 punchy line).
5. When a reference video is provided, perform a side-by-side contact-sheet **and** audio audit before locking the storyboard.

## Phase 1 — Visual System, Editorial Charts, 3D Bar & Media Audit
- **Reusable V4 kit** (`src/videos/ai2027/components/v4/DhruvV4Kit.tsx`):
  - `FullBleedVideoShot` (always set `verticalFrame` for `9:16` clips reused inside `16:9`!)
  - `AuthenticPressCard` (light/dark editorial card + word-synced yellow highlight + eyes-open B&W portrait cutout)
  - `VerticalPhoneReelV4` (true `9:16` moving video + offset DM popups clear of side cards)
  - `YouTubeCommentsOverlay` (staggered English comments over real moving clips)
  - `DualAiStampReveal`, `AiPromptBoxV4`, `HardBlackReset`
- **Pro Editorial Charts (*FT / Vox / Johnny Harris* standard):**
  - Matte warm archival paper (`#F4EFE6` / `#FAF7F2`, ink `#14161A`) **or** matte charcoal (`#111317`, `#F5F2EB`) + subtle `2–4%` grain overlay.
  - `1 px` hairline horizontal gridlines, crisp zero-baseline ticks, **1 accent color** (90% muted ink/gray), direct curve/bar annotations, editorial serif takeaway headline stating *what happened*, clean `Source:` footnote bottom-left.
  - **Never** use glowing rounded navy cards, neon `box-shadow` glows, diagonal plastic shine sweeps (`sweepPct`), thick gradient pills, or invented bar lengths (`FactCheckLedgerView` must be an honest `✓ / ✗` table with exact values/dates).
  - **Scaffolded camera animation:** Build progressively (`axes 0.5 s` → `Series A` → camera zoom/pan along `Series B` to outlier → `2–3 s` real-footage proof cutaway → optional climax return).
- **Cinema-Grade 3D Quality Bar (`--gl=swangle`-Safe!):**
  - High-craft 3D IS welcome whenever it elevates storytelling (persistent dark dioramas, terrain/route tables, hardware cutaways, additive volumetric shafts, curved camera flythroughs).
  - Follow `craft_playbook.md` Section 5 & `fern_style_bible.md` Section 4: `useCurrentFrame()` deterministic timing, `ACESFilmicToneMapping`, `shadows={false}` + radial contact AO decals, procedural matte `CanvasTexture` PBR (`roughness 0.78–0.94`), 3-point tungsten+teal rim lighting + `<fogExp2>`, additive Fresnel volumetric cone shaders, `<= 120` draw calls via `InstancedMesh`. **Never use R3F `<EffectComposer>` or async `PMREMGenerator` in documentary compositions** (caused V6 blank renders on `--gl=swangle`!). If a 3D frame looks plastic on contact-sheet QA, upgrade its materials/lighting/haze or swap it for Engine B/C.
- **Tactile Cohesion, Snap-Ins & Audio Mastering (full spec in [craft_playbook.md](./references/craft_playbook.md)):**
  - Unify mixed stock/archival/3D plates with subtle film grain, single-hue mood grades on tense beats, **snap-in photo easing** (6–8f exponential ease + blur clear), match-cut anchor continuity, and only 2 signature transitions (`Film Burn` peak-frame on cut, `Ink Reveal` w/ white frame-hold).
  - Master audio to **`-14.5` to `-15.5 LUFS` / `<= -1.0 dBTP`**, **`LRA 4.8–7.0 LU`** (calibrated to Dhruv 2026's `4.3–5.8 LU` — never `2.0 LU` flat synth!), **`76–84%`** active density with **`6–8+` distinct act BGM stems**, **`>= 10` dramatic `0.4–1.4 s` pause/dip pockets**, **`2.4–4.5/min` sub-bass impacts (0–5m)**, **`12–18` EQ-matched English soundbites capped at `3–7 s`**, **`1.5–3 kHz` EQ carving (`-2 to -4 dB`)**, `0.5–1.5 s` J/L-cuts, and `-28 to -34 dB` diegetic ambience beds under real footage.
- **Zero-Boredom Retention & Anti-Churn Law (Dhruv 10-Video Benchmark):**
  - Hit **`22–28` cold-open cuts/min**, **`>= 16` body cuts/min** (min 2-min bucket `>= 14`), **`20–26` outro-60s cuts/min**, **`median ASL <= 2.3 s`** (`>= 70% <= 4 s`), and keep press cards/charts **rock-steady** (`motion_diff_median 0.025–0.075`, `>= 8%` safe padding — never wavy Ken Burns that clips headlines!). Split **every** `8–14 s` beat into `3–4` visual state changes; zero redundant recaps (`0.00` heatmap trough!).
  - Default `BrollMotionScene` to `headlineVariant="hidden"`, strip duplicate bottom-center dark uppercase caption banners, use `hero-center` for rare stamps, and `chapterIntro` for minimalist serif/hollow-numeral act cards.
  - Keep `Metaphor2DScene` opaque full-bleed stages (`lily-pond`, `two-endings-fork`, `road-fork`) edge-to-edge with epic cinema footage (no tractors, no 39s algae zooms) and skip hidden `<LoopingVideoClip>` backdrops beneath them.
- **Media screen:** Cross-check every clip/image against [rejected_media.md](./references/rejected_media.md), verify `media_manifest.json`, and run a quoted-path reuse audit across **all** active scene files (not just `acts/*.tsx`). Keep audio on the 4-track English mix (narration, mood-reset music, ambience, frame-locked SFX/soundbites).

## Phase 2 — Static Checks, Pipeline Tests & Contact Sheets (PowerShell 5.1)
1. ```powershell
   npx.cmd tsc --noEmit; Write-Host "TSC_EXIT=$LASTEXITCODE"
   npx.cmd eslint src/lib/nitish-doc src/videos/ai2027 src/Root.tsx; Write-Host "ESLINT_EXIT=$LASTEXITCODE"
   python scripts/doc_pipeline/test_pipeline.py; Write-Host "TEST_EXIT=$LASTEXITCODE"
   ```
   All tests must pass (`test_04`, `test_07`, `test_08`, `test_11`, `test_12`, `test_13`).
2. ```powershell
   python scripts/doc_pipeline/validate_fern.py --beatsheet src/videos/<slug>/fern_beatsheet.json --composition-dir src/videos/<slug>
   python scripts/doc_pipeline/validate_doc.py --composition <CompId> --slug <slug> --verify-flac --motion-check --map-check --max-stills 48
   ```
   *(Pass `--words <words.json>` to `validate_fern.py` whenever word-level timestamps exist; verify `0` `EXTRA_POOL`, `0` rejected media, `<= 1` raw clip reuse, `0` unsplit holds `> 5.0 s`, semantic completeness, and palette cohesion **before** rendering!)*
3. Fast targeted spot stills (single webpack bundle pass):
   ```powershell
   node scripts/doc_pipeline/render_stills.mjs --composition <CompId> --slug <slug> --scale 0.5 --out-dir out/<slug>/verify_fixes --frames "<f1,f2,...>"
   ```

## Phase 3 — Visual QA & Side-by-Side Regression Check
Open **`100%` unique-beat contact sheets** (for Fern beatsheets: ~20 beats/sheet covering *every* unique beat!) plus `contact_sheet_1.png`, `contact_sheet_2.png`, `map_choreography_sheet.png`, and targeted close-ups via `read_file`. Check explicitly for:
- AI-slop charts (glow/gloss/arbitrary bars/cluttered legends) or cheap/plastic 3D shading.
- Single static visual states held `> 5.0 s`.
- Cropped faces/eyes (`9:16` clips inside `16:9`).
- Baked-in captions, news tickers, fake player progress bars, watermarks, or dark terminal intros (`t=0..1s`).
- Overlapping cards/DM popups/labels or low-contrast sublabels over bright horizons.
- Low luminance (`mean < 0.10`), low local contrast (`<= 0.018`), or static motion pairs (`< 0.008`).

Fix every defect, add rejected assets to `rejected_media.md`, re-render only touched frames, and re-inspect visually before committing.

## Phase 4 — Commit, Push & GitHub Actions Render
1. Stage explicit modified files only (never `git add -A`), inspect `git diff --cached --stat`, confirm no blob approaches `100 MB`.
2. Commit **without** `[skip ci]` and push to `origin main` (triggers `.github/workflows/render-1080p.yml`, ~36–40 min for ~61k frames across 12 chunks).
3. Find the run ID via `git credential fill` + GitHub Actions REST API (never print tokens).
4. Monitor with `schedule` one-shot timers (`900s`, then `420s` near assembly) — never poll in a shell loop.

## Phase 5 — Safe Artifact Download & Final MP4 Verification
1. Resolve `GET /repos/<owner>/<repo>/actions/artifacts/<id>/zip` using a **no-redirect** HTTP handler so `Authorization` is **never** forwarded to Azure Blob.
2. Download via `curl.exe -fSL --retry 5 --retry-delay 5 --retry-all-errors -C - -o E:\documentry\_tmp_render.zip "<signed_url>"` (no auth header).
3. Extract `final.mp4` to `E:\documentry\<OutputName>.mp4` and delete temp zip/folder.
4. Confirm via `ffprobe`: `1920x1080`, `60/1 fps`, exact expected `nb_frames`, `aac 48000 Hz` stereo, matching audio/video duration.
5. Extract ~8 key spot frames straight from the downloaded MP4 (`ffmpeg -y -ss <sec> -i <mp4> -frames:v 1 -q:v 3 <out.jpg>`) AND run **`python scripts/doc_pipeline/benchmark_compare.py --video <mp4>`** (must pass core 2026 pacing, `LRA >= 4.5 LU`, `TP <= -1.0 dBTP`, `mot_med 0.025–0.075`, `outro >= 20` gates) plus inspect a full 40-frame body grid & 24-frame cold-open 1s burst via `read_file`.

## Phase 6 — Mandatory Post-Render & Analytics Self-Learning Retro
1. **Update [quality_ledger.md](./references/quality_ledger.md):** Record date, version, commit SHA, run ID, specs, `validate_doc.py` stats, max single-template hold duration, verbatim user feedback, and (once published) **YouTube Studio metrics** (`CTR`, `Swipe Ratio`, `AVD`, exact retention drop-point timestamps).
2. **Update [rejected_media.md](./references/rejected_media.md):** Add any newly discovered defective clip/image/time-range.
3. **Mechanical Promotion (3-Tier Rule):**
   - *1st time:* Log in ledger / rejected list.
   - *2nd time or high-severity defect (AI-box chart, `> 5 s` static hold, cropped face, baked-in caption, cheap 3D, wrong language, repeated clip):* Propose an automated guard in `scripts/doc_pipeline/test_pipeline.py` (or `AGENTS.md`).
4. **Refresh "Open Next-Video Targets":** Leave 3–5 specific, measurable upgrades queued so the next video beats the latest one.
