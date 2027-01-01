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
   - **Long-form (calibrated to `@fern-tv` 10-video forensics — 5 Recent + 5 Top All-Time):**
     - **Packaging first ("Power Transfer"):** Lock Title (`32–42` chars, blunt and topic-explicit — never vague essay abstractions; `"The Hunt for..."` / apex-institution human stakes beat abstract essays ~3×) + **watermark-free `0–2` word curiosity-gap Thumbnail** (study *live top-performing YouTube winners* in the exact topic before generating concepts; test light + dark at `168×94`; Templates A–D in `fern_style_bible.md` — **never** default to red-eyed sci-fi CGI or a lone dark 3D hero; if Flow auto-stamps a regional provenance mark, flag it clearly and never erase provenance marks). `0:00–0:30` has zero logos/preamble, anchors a **concrete Date/Time + Place (or primary quote/audio) inside `17 s`**, adapts cold-open WPM to mood (`39–158 WPM`), pays off the click promise immediately, then pivots via a **hard black reset** into the body.
     - **Radical chapter restraint:** Cap `chapter_title` beats at **`<= 0.40/min` (`0–5` per 10–35 min, `0` back-to-back pairs, `<= 5%` runtime)**.
     - **Emotional wave + `~2 min` forward-teasing + silence breaths:** Open loops every `<= 140–150 s`, **`1.0–1.4` distinct music cues/min (`42–60 s/cue`, max `<= 70–75 s`)**, and **`4–6` deliberate `1.8–3.5 s` breath/silence pockets** before major twists.
     - **Source Vault & integrity:** Populate `sourceVault` (Google Doc/URL list), add public `Correction:` timestamps if needed, stamp honest corner badges (`Representative footage`, `Abstract visualization`), **zero** subscribe begs, minimal end-credits roll over the final shot, and stay **ad-free inside the body** (Fern mid-rolls at `23–32%` trigger `1.00` skip-scrub heatmap spikes!).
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
  - **Never** use glowing rounded navy cards, neon `box-shadow` glows, diagonal plastic shine sweeps (`sweepPct`), thick gradient pills, or invented bar lengths (`FactCheckLedgerView` must be an honest `✓ / ✗` table with exact values/dates). Never stack CSS `filter` with `mix-blend-mode: multiply` (creates opaque white box seams on archival paper).
  - **No-slideshow hard visual floors:** `>= 55%` moving cinema (stock/evidence docs: `>= 55%` real MP4; Fern hybrid 3D docs: `~35%` moving cinema-grade 3D/I2V + `~20%` real proof MP4 = `~55%` combined, never `83%` sparse 3D / `0%` MP4; Frame `0` MUST be moving cinema), `<= 4%` bare text-only cards (`0` in Cold Open `0:00–0:30`), `<= 2×` identical SVG preset reuse, and zero hand-typed blocky polygon maps (use Natural Earth / TopoJSON or satellite textures). If Flow or stock sourcing hits a bot-check gate, **STOP and report** — never ship a static slideshow fallback.
  - **Scaffolded camera animation:** Build progressively (`axes 0.5 s` → `Series A` → camera zoom/pan along `Series B` to outlier → `2–3 s` real-footage proof cutaway → optional climax return).
- **Cinema-Grade 3D Quality Bar (`--gl=swangle`-Safe, Fern v2 Quantitative Spec — see `_fern_v2_audit/01..03`):**
  - High-craft 3D IS welcome whenever it elevates storytelling — keep hybrid balance near **`~35%` 3D · `~20%` real proof MP4 · `~19%` 1 px diagrams · `~10%` maps · `~9%` highlighted docs** (never `83%` sparse 3D / `0%` real video like rejected `Demara3D`!).
  - **Camera Motion Grammar:** Zero straight-line `lerp`+`smoothstep` sliders braking to `0.32×` dead-stop! Use **`CatmullRomCurve3` / `QuadraticBezierCurve3` orbital arcs & cranes**, varied easing (`easeInCubic` launch, `easeOutCubic` settle, **`carry_momentum`**), **2–4 octave Perlin drift**, **`±3–6°` dynamic FOV**, **`>= 10 px/s@1280` (`>= 1.5% H/s`)** flow on moving 3D, **`parallax_ratio >= 0.30`** via **3-layer FG occlusion**, **`<= 25%` preset reuse**, **`<= 4` consecutive same-world beats**, **`<= 12` consecutive pure-3D beats**, and single continuous outro glide (guarded by **`test_18`**).
  - **3D World Detailing, Lighting & `InstancedMesh`:** **`>= 8–15+` beveled/lathed/extruded props/room**, **4-wall+floor+ceiling enclosure**, **`>= 260×260`** exterior ocean/ground, **zero clipping/interpenetration**, **stylized/rigged humans or silhouettes** when people act (never empty ghost rooms!), **`0.25–0.51 σ` surface grain/dither** + grout/fBm scuffs + radial Contact AO decals, **genre-matched luma `85–175` (`crush <12 <= 12%`!)** (noir `80–95`, heist `100–120`, forensic `145–175`; `L<35` strictly for void diagrams/spotlight lineups), **weight detail by screen time**, `<= 120` draw calls, **`<instancedMesh frustumCulled={false}>` + `useLayoutEffect`** (never `useEffect` alone!). Avoid unverified R3F `<EffectComposer>` / async `PMREMGenerator` on `--gl=swangle` (prove blank-free frame-0 still first!).
  - **Exact Typography Scale (`% H` | `px @ 1920×960` ink height):** Display H1 **`9.69%` cap (`93 px`)**, Brand sting **`11.88%` (`114 px`)**, Kinetic `$4M` badge **`8.28%` cap (`79.5 px`)**, Doc H1 **`6.88–7.66%` (`66–73.5 px`)**, Sub-line **`4.22%` (`40.5 px`)**, Date/Place & Torn Tape **`3.12–3.75%` (`30–36 px`, pill `<= 10.5% H`)**, Mugshot/Mono **`2.19–2.50%` (`21–24 px`)**, `"Made by humans"` **`1.88–2.03%` (`18–19.5 px`)**, Corner Cite/OSM **`1.09–1.72%` (`10.5–16.5 px`, never `< 1.09%`!)**. Suppress center stamps over `EndCreditsRoll`.
  - **Maps & Transitions:** Real OSM/CARTO/Natural Earth/satellite ONLY (`1` accent, **`scale >= 1.24`** / pan clamp so zero exposed seams, halo-backed titles clear of coasts). **`~95%` 1f hard match-cuts** + `>= 2` motivated specials (`4f→22f` flare-black, `11f` iris, `14f` rack focus, `7f` cross-cut wipe @ 25 fps; `×2.4` @ 60 fps) + **`89–100%` non-zero J/L audio offsets (`±80–240 ms`)**; avoid `luma 40↔222` flash cuts!
- **Tactile Cohesion, Snap-Ins & High-Retention Organic Audio Mastering (full spec in [craft_playbook.md](./references/craft_playbook.md)):**
  - Unify mixed stock/archival/3D plates with subtle film grain, **mid-key genre-locked brightness (`luma 85–160`, NOT crushed `45.9` dark fog!)**, optional **`2.00:1` (`1920x960 @ 25/30 fps`)** Fern widescreen format on new compositions, bimodal pacing (`0.35–0.85 s` proof bursts + `8–12 s` match-cut reveals), **snap-in photo easing** (6–8f exponential ease + blur clear), match-cut anchor continuity (`photo→3D freeze`, `11f` iris portal, `7f` skewed cross-cut badge, `14f` rack focus), and rare `4f` flare → `22f` black resets.
  - **Audio Music & Real-Foley Law (v1→v2→v3 hard lessons — NEVER repeat!):**
    - **BAN cheesy/AI-sounding SFX & looping synth music:** Never use `shutter.wav` clicks on twists, phaser `whoosh.wav`, crackling `ink_draw.wav`, cartoon `ui_pop.wav`, distorted `boom.wav` braam, or looping MacLeod synth tracks (`Ethernight Club`, `Envision`). Check `rejected_media.md` Audio Registry!
    - **Use modern cinema CC-BY 4.0 scores (zero repeats across acts):** Prefer **Scott Buckley `_nomelody` / `_nosolostrings` underscore stems** (`TheLongDark`, `Icarus`, `Intervention`, `Incredulity`, `Simulacra`, `PassageOfTime`, `Nightfall`, `Red`, `Filaments`) with `45 Hz` HP + `-3.5 dB @ 2.1 kHz` vocal pocket and always include the **CC-BY 4.0 credit block** in YouTube description.
    - **100% real-recorded, PHONE-SPEAKER-AUDIBLE high-retention Foley (`~150 cues / 10 min`, synced to `fern_beatsheet.json` & `words_all.json`!):**
      - **NEVER** bury SFX below `-18 dBFS` or low-pass impacts below `300 Hz` (disappears on phones — v2 failure!). Stack sub (`35–90 Hz`) + chest (`120–260 Hz`) + crisp crack (`700–3600 Hz`)!
      - **Always audition raw Foley AND rendered mix slices via `read_file` (`AudioOptions`)** before shipping (catches voice slates like `rl_sandbag_thud.flac`, crackly hums, or over-hot `whip_cut` / `thunder_swoosh` hits!).
      - Standard retention toolkit: **reversed real `Crash Cymbal` risers (`-9.8..-12.2 dBFS`) → real drop-out breath (`0.45–0.75 s`) → full-spectrum `Door Close` + hollow wood slams (`-7.0..-10.5 dBFS`)**; **accelerating mechanical stopwatch ticks** under deadlines/countdowns; **real `heartbeat.flac`** on peak tension; **word-locked `Chime Low/High` pings (`-10.8..-12.0 dBFS`)** on key numbers; **`Thunder Swoosh` act switches (`-11.8..-12.6 dBFS`)**; trimmed **`whip_cut` transitions (`-15.8 dBFS`)**; **`wm_pen_marks.wav`** on charts; **`Turning_a_page.ogg`** on press cards; **`typing_fast.flac` / `Keychron` linear** on coding beats; full-body **`wood_tap`** on comments/misses.
    - **Zero dead `-120 dB` holes, Sub-Bass, Stereo Width, Cold-Open Slowdown & Real `LRA` (`[WF-MEAS]`):**
      - **Restore cinema sub-bass & de-mud:** Replace `hp 45 Hz` on score with **`hp 26–30 Hz`**, add muted sub-drone (`35–75 Hz`), carve **`-2.5 dB @ 180–260 Hz`**, target **`20–80 Hz` `8–25%` full / `15–40%` cold open** (floor `80–250 Hz <= 30–38%`), **`35–140 Hz` hits `28–45/min`** in cold open & climax!
      - **Stereo width & air:** Widen bed/ER/SFX panning to **`S−M -16..-9 dB` (`L-R corr <= 0.93`, VO centered)**; raise room-tone LP from `190 Hz` → **`900–2500 Hz`** (`-12 dB` shelf > `600 Hz`, `-42..-45 LUFS`, floor flatness `0.16–0.36`).
      - **Music cues & real voices:** Target **`1.0–1.4 cues/min` (`42–60 s/cue`)**, max **`<= 70–75 s`**, `_nomelody <= 50%` runtime; **`>= 1` real diegetic pocket (`3–7 s`, VO silent) in `0–60 s`** + **`>= 1` 2nd voice/soundbite every `90–120 s`**.
      - **Cold-open pacing & breath pockets:** Word 1 **at `1.2–4.0 s` (`>= 1.2 s`)**, `0–45 s` **`100–135 WPM` (`<= 0.90 × body WPM`, body `<= 160 WPM`)**; **`4–6` pockets (`1.8–3.5 s`)** with **`>= 1–2` truly `< -36 dBFS`** continuous + `1.0–1.8 s` post-payoff exhale + **`6–10 s` end credits tail**!
      - **Cap `whip_cut` / wind-swoosh transitions at `<= 0.6–0.75/min`** (`<= 6` / 8–10m), strictly on visual whip-pans! **BAN** aggressive breath-gap pumping (`duck_lin = 0.14` / `0.04`); use smooth sidechain (`-5.8 dB`, `120/400 ms`), targeting **`LRA 5.5–7.5 LU`** (mystery), climax **`>= 3.5–4.5 LU`**, cold-open 10s swing **`>= 7–9 dB`**.
    - **Headroom:** Master **`-14.5` to `-15.5 LUFS`** (`-18.5` hushed tragedy), **WAV `TP <= -2.2 dBTP` (target `-2.5 dBTP`, `alimiter=limit=0.74`)**, phone band `300–4000 Hz` **`40–58%`**, pre-verify AAC at **`320k`** (matching CI) so final MP4 clears **`<= -1.0 dBTP`**. Offset picture cuts `-6..+6 f @ 25 fps` (`±80–240 ms`).
  - **Captioning & disk hygiene:** Set `TEMP`/`TMP` to **`E:\documentry\_tmp`** before local Remotion bundling (protects `C:\` when `public/` > `1 GB`). Export spelling-verified YouTube captions via **`python scripts/doc_pipeline/export_srt.py --words <words_all.json> --out E:\documentry\<Comp>_en.srt`**.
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
   All tests must pass (`test_04`, `test_07`, `test_08`, `test_11`, `test_12`, `test_13`, `test_15`–`test_18`; `test_14` legacy known issue if unchanged).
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
- Opaque white cutout/paper seams (`filter` + `mix-blend-mode: multiply`).
- Flat-silhouette Frame `0`, bare text-slide filler `> 4%`, repeated SVG presets `> 2×`, or moving cinema `< 55%` (stock docs: real MP4; Fern hybrid: `~35%` moving 3D/I2V + `~20%` real proof MP4 — never `83%` sparse 3D / `0%` MP4; HARD STOP — do not push!).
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
4. Confirm via `ffprobe`: composition's declared `WxH @ fps` (`1920x1080 @ 60/1` or `1920x960 @ 25/1` Univisium), exact expected `nb_frames`, `aac 48000 Hz` stereo, matching audio/video duration.
5. Extract ~8 key spot frames straight from the downloaded MP4 (`ffmpeg -y -ss <sec> -i <mp4> -frames:v 1 -q:v 3 <out.jpg>`), run **`python scripts/doc_pipeline/benchmark_compare.py --video <mp4> --beatsheet <fern_beatsheet.json>`** (verifies all 16 legacy gates, dark-cinema adaptive `scdet` recall, true structural edit pacing, `TP <= -1.0 dBTP` headroom — HARD FAIL if `> -1.0`, `LRA >= 4.5 LU`, `mot_med 0.025–0.075` — HARD FAIL if `< 0.025`, `outro >= 20`; never rationalize away failing gates to ship), export **`export_srt.py`**, and inspect a full 40-frame body grid & 24-frame cold-open 1s burst via `read_file`.

## Phase 6 — Mandatory Post-Render & Analytics Self-Learning Retro
1. **Update [quality_ledger.md](./references/quality_ledger.md):** Record date, version, commit SHA, run ID, specs, `validate_doc.py` stats, max single-template hold duration, verbatim user feedback, and (once published) **YouTube Studio metrics** (`CTR`, `Swipe Ratio`, `AVD`, exact retention drop-point timestamps).
2. **Update [rejected_media.md](./references/rejected_media.md):** Add any newly discovered defective clip/image/time-range.
3. **Mechanical Promotion (3-Tier Rule):**
   - *1st time:* Log in ledger / rejected list.
   - *2nd time or high-severity defect (AI-box chart, `> 5 s` static hold, cropped face, baked-in caption, cheap 3D, wrong language, repeated clip):* Propose an automated guard in `scripts/doc_pipeline/test_pipeline.py` (or `AGENTS.md`).
4. **Refresh "Open Next-Video Targets":** Leave 3–5 specific, measurable upgrades queued so the next video beats the latest one.
