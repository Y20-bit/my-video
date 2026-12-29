# Faceless Documentary Master Craft Playbook

Consolidates **all empirical prior audits** (Nitish Rajput #1 long-form `46.3M` & Short `50.3M`, Dhruv Rathee `53:13` editing breakdown + real `24:12` *2027 Will Be Brutal* side-by-side audit, *Gen-Z Way* `34:53` retention/algorithm breakdown, our `Ai2027Doc` V1–V4 builds) **plus** deep craft research (*Lemmino / Fern / MagnatesMedia / Vox / Johnny Harris / Financial Times*, R3F/Three.js filmic rendering, and broadcast audio engineering).

Read selectively during **Phase 0 & Phase 1** when building or upgrading any scene, chart, 3D shot, thumbnail, or audio mix.

---

## 1. Empirical Benchmark Numbers (Updated from 10-Video Dhruv Rathee Study, `275.4M+` Views)

Full forensic data & YouTube heatmaps live in [dhruv_10_forensic_bible.md](./dhruv_10_forensic_bible.md). Automated comparator: `scripts/doc_pipeline/benchmark_compare.py`.

| Benchmark | Source | Key Measured Spec |
| :--- | :--- | :--- |
| **Long-Form Cold Open (`0–60 s`)** | Dhruv 2026 (`R01–R05, T04`, `7.7–34.9M`) | **`22–28` cuts/min** (`med 24`), `0` logos/greetings for `42–128 s`, `12–26 s` zero-host visual run, `0.4–1.0 s` dip → braam/black reset |
| **Long-Form Body Pacing** | Dhruv 2026 (`R01–R05, T04`) | **`14.6–22.8` cuts/min** (`med 19.6`), **`1.73–2.16 s` median ASL** (`<=3.3 s` mean), **`70.9–80.8%` `<=4 s`**, **`outro 60s: 16–26` cuts/min** |
| **Motion Discipline (Anti-Churn)** | Dhruv ALL 10 (`275.4M+` views) | **`mot_med 0.029–0.065`** (`med 0.048`) — rock-steady cards + fast cuts beat wavy Ken Burns drift (`V6 = 0.1202` clipped 6 headlines!) |
| **Audio Dynamic Range (`LRA`)** | Dhruv 2026 (`R01–R05, T04`) | **`-14.4` to `-17.0 LUFS`**, **`LRA 4.3–5.8 LU`** (`11.5–12.2 dB` half-sec swings!), `bass 1.8–5.6/min` (0–5m), `6–9` act BGM mood shifts |
| **YouTube Heatmap Laws** | 9 Dhruv Heatmaps (`900` buckets) | Peaks = irony clips, receipts, clear analogies, `70–80%` re-hooks, `95%` cliffhangers; **`0.00` craters = redundant recaps, early sponsor cliffs, `>7 s` post-hook clips** |
| **Zero-Chapters Retention Rule** | Dhruv ALL 10 (`10 / 10` videos!) | `0` YouTube chapters prevents scrubbing past setup (use crisp editorial act resets inside the cut instead) |
| **Shorts Algorithm (`40/40/20`)** | *Gen-Z Way* (`34:53`) + Nepal Short (`50.3M`) | `40%` Swipe (`70–80%+`) + `40%` Avg % Viewed (`75–80%+` `<45 s`) + `20%` Topic; `mean_frame_diff = 0.0843` |
| **Target Gate (Our Videos)** | `benchmark_compare.py` (`16` gates) | **`cold >= 22`, `body >= 16` (min 2m `>= 14`), `outro >= 20`, `ASL med <= 2.3 s`, `LRA 4.8–7.0 LU`, `TP <= -1.0 dBTP`, `mot_med 0.025–0.075`** |

---

## 2. Tactile Analog Cohesion, Color Grade & Eye-Trace

### Unified 4-Layer Visual Stack (Eliminates "Pasted Stock" Look)
1. **Base Layer (when not hero full-bleed):** Softly blurred moving background + slightly darkened exposure + soft edge vignette (`~12–16%` darker corners in moody long-form; open/bright sky for scroll-stopping Shorts).
2. **Mood Color Grade:** For tense/danger beats, pull back competing RGB channels so **one dominant hue** leads (crimson `#4E0F0F`/`#C81E1E`, slate-teal `#0B1815`, tungsten amber `#D9A441`/`#F0C060`). Match mixed stock/archival/3D clips under a consistent grade.
3. **Hero Visual:** Literal word-to-visual match landing **within `1–2` frames** of the spoken noun/entity/date.
4. **Analog Unifier Overlay (`screen` / `soft-light`, low opacity):** Restrained **16mm/35mm fine film grain** across the entire timeline (binds screen recordings, archival photos, newsprint, and 3D into one world!), subtle mist/dust, and gentle red-orange **halation/bloom** on intense highlights. Keep subtle so it never muddies text.

### Motion Mechanics & Eye-Trace Control
- **"Snap-In" Photo Animation (replaces dated slow linear Ken Burns):** Land photo at final framing → start `6–8` frames earlier slightly scaled up and offset → **exponential ease-out** snap + brief **Gaussian blur (`6–10 px → 0 px`)** + mechanical slide/paper whoosh.
- **Match-Cut Central Anchor:** During fast lists/montages, lock the focal word or visual target at the **exact same screen coordinates** while surroundings swap — zero viewer disorientation.
- **Two Signature Transitions + Hard Cuts (avoid gimmicks):**
  - **Film Burn (`screen` blend):** Align the **single brightest whiteout peak frame** directly onto the Shot A → Shot B cut frame.
  - **Ink Reveal (luma track matte):** Black-to-white ink spread reveals Shot B inside the same scene; **hold** the full-white frame so the clip remains clean.
- **Organic `wiggle` (deterministic Remotion `Math.sin` / noise keyed to `frame`):** Modulate spotlights, arcs, subtle camera drift, and glows so zero frames look frozen or robotic.
- **Depth & Hierarchy Helpers:**
  - **5-Stacked Directional Drop-Shadows** on hero callout numbers/words (`5, 10, 15, 20, 25 px` soft dark offsets — richer than 1 flat shadow).
  - **Locked Circular Counter:** Drive SVG `strokeDashoffset` and integer readout from the **exact same progress value** (never desynced).
  - **2.5D Multi-Plane Z-Depth Cutout Corridor:** Flat transparent PNG cutouts spaced `+400 px` along Z (`0..4800+ px`), background at `5000–8000 px`, curved virtual camera easing (zero cheap 3D meshes needed!).

---

## 3. Editorial Typography & Thumbnail Curiosity Gap

### 3-Font Authority System
- **Serif (Headlines / Chapter Intertitles / Quotes / Takeaways):** High-character editorial serif (`Instrument Serif`, `Playfair Display`, `Georgia`) — signals journalism and gravitas.
- **Grotesque Sans (Body / Data Labels / Sub-Context):** Clean neutral sans (`Inter`, `Neue Haas Grotesk`, `Roboto Condensed Bold` for tight mobile pills) — instant `0.3 s` legibility.
- **Monospace (Dates / Coordinates / Sources / Metrics):** `JetBrains Mono` / `Courier Prime` — investigative dossier feel.

### Kinetic Text Timing ("Weight of Words")
- Animate **only the load-bearing word(s)** (`1–3` words), synced hard to stressed VO syllables (`150–250 wpm` max read rate).
- **Approved entrances:** deliberate vertical slide-up, masked print-press reveal, subtle tracking/letter-spacing expansion (tension), restrained scale-punch. **Banned:** bouncy/spinning default presets.

### Thumbnail + Title Pairing (`CTR` Engineering)
- **Visual hierarchy (`<20 ms` mobile scan):** `2–4` words max, **never repeat the video title verbatim** (thumbnail = emotional setup / tension; title = curiosity payoff).
- **One Color Pop:** `90%` clean white/neutral text + **1** high-tension accent word (safety yellow `#F8F808`, crimson `#E10E0E`, or amber `#F0C060`).
- **Visual Contradiction / Gap:** Redacted face, dramatic before/after split, line snapping downward, or unmistakable mystery artifact — creates an unanswered question closed only by clicking.

---

## 4. Pro Editorial Charts (*FT / Vox / Johnny Harris*)

- **Surfaces:** Warm archival paper (`#F4EFE6` / `#FAF7F2`, crisp ink `#14161A`) **or** matte charcoal (`#111317`, `#F5F2EB`) + subtle `2–4%` paper/film grain.
- **Axes & Color:** `1 px` hairline horizontal rules only, crisp zero-baseline ticks, **`90%` muted ink/gray + `1` accent color**, direct curve/bar labels (no distant clutter legends), editorial serif takeaway headline (*FT* rule: state *what happened*, e.g. `"Entry-level hiring fell 19%"`), crisp `Source: ...` micro-footnote bottom-left.
- **Scaffolded Progressive Camera Choreography:** Never dump a finished chart at `t = 0`:
  1. `0.0–0.5 s`: axes + serif takeaway headline establish context.
  2. `0.5–3.0 s`: Series A draws; camera holds clean wide framing.
  3. `3.0–6.0 s`: Series B draws; virtual camera zooms/tracks directly onto outlier/inflection (`-19%`, `5+ HR`).
  4. `6.0–8.5 s`: `2–3 s` real-footage proof cutaway (human/lab/newsroom) synced to narrator example.
  5. Optional return (`2.0 s`): wide comparison delta + single serif stamp.
- **BANNED AI-Slop Patterns:** Rounded glowing dark-navy glass boxes, neon `box-shadow`, diagonal white plastic shine (`sweepPct`), thick gradient pills, and invented/arbitrary progress-bar widths (use honest journalistic `✓ / ✗` ledger tables with exact dates/values).

---

## 5. Cinema-Grade 3D Engineering (`@remotion/three` + R3F)

Use **only** when 3D genuinely elevates the shot (terrain/geopolitical maps, EUV/chip hardware cutaways, volumetric spaces). Never ship cheap unlit toy primitives.

1. **Deterministic Frame Timing:** Drive **all** camera, light, and object animation strictly from Remotion's `useCurrentFrame()` / `useVideoConfig()` — **never** `clock.getDelta()` (causes stutter/desync in headless Chromium renders).
2. **Filmic Color Science:** Configure `<ThreeCanvas gl={{ preserveDrawingBuffer: true, antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15, outputColorSpace: THREE.SRGBColorSpace }}>` (eliminates harsh blown-out sRGB plastic!).
3. **PMREM Image-Based Lighting:** Load an `.hdr` / `.exr` studio/outdoor map via Drei `<Environment files="..." environmentIntensity={1.0} />` for physical roughness-based specular reflections + soft directional key light (`shadow-mapSize={[2048, 2048]}`) + restrained ambient (`~0.15–0.25`).
4. **Lens Bokeh & Atmosphere:** Use `@react-three/postprocessing` `<EffectComposer multisampling={4}>` with frame-animated `<DepthOfField focusDistance={...} focalLength={0.05} bokehScale={3..4} />` + restrained `<Bloom luminanceThreshold={0.9} intensity={0.35..0.55} />`. Add drifting volumetric cloud/mist layers in front of map titles.
5. **Visual Gate:** If any 3D frame still looks plastic/toy-like on `read_file` contact-sheet QA, upgrade its HDRI/roughness maps/lighting/DoF or swap it for real footage or 2.5D multi-plane parallax.

---

## 6. Broadcast Sound Design & Mix Mastering (Calibrated to Dhruv 2026 `LRA 4.3–5.8 LU`)

| Parameter | Target Spec | Why |
| :--- | :--- | :--- |
| **Integrated Loudness** | **`-14.5` to `-15.5 LUFS`** (`-14` Shorts) | Punchy broadcast level without brickwall fatigue (Dhruv 2026 = `-14.4` to `-17.0`) |
| **True Peak Ceiling** | **`<= -1.0 dBTP` strict** | Prevents inter-sample distortion (beats Dhruv's `+0.1` to `+0.4` overshoots!) |
| **Full-Mix `LRA`** | **`4.8–7.0 LU`** *(NOT `2.0–3.0`!)* | `V6`'s `2.0 LU` sounded flat/robotic; Dhruv 2026 hits **`4.3–5.8 LU`** via `11.5–12.2 dB` half-sec swings! |
| **Active Density** | **`76%–84%`** (`> -30 dB`) | Keeps momentum alive while carving dramatic `0.4–1.2 s` tension pockets before reveals (`>= 10` pockets, max `>= 0.45 s`) |
| **Act Music Architecture** | **`6–8+` distinct BGM stems per video** | Never 1 endless synth loop! Fill VO pause pockets with `-35 to -43 dB` drone bed + pre-impact `-27 to -40 dB` vacuum dips |
| **Bass Impacts (`0–5 min`)** | **`2.4–4.5 / min`** (`40–90 Hz`) | Physical chest weight on turns/titles (beats V6's weak `1.0/min` thin UI ticks) |
| **Soundbites** | **`12–18` English (`3–7 s` cap)** | Mix `+2 to +5 dB` livelier than VO with EQ-cleaned real room acoustics; never drag `> 7 s` post-hook (`T01 0.002`!) |
| **Music EQ Carving** | **`-2 to -4 dB` @ `1.5–3 kHz`** | Clears vocal intelligibility range without making music sound thin |
| **Sidechain Ducking** | **`2–4 dB` dip** (`attack 5–10 ms`, `release 200–400 ms`) | Smooth, invisible ducking (never DJ pumping!) |
| **J-Cut / L-Cut Offsets** | **`0.5–1.5 s` lead / trail** | Subconsciously pulls viewer across visual cuts |

### Transition SFX & Micro-Foley Rules
- **Anatomy of a major transition:** `Riser` (pitch-swept tension pre-cut) → stereo directional `Whoosh` (at cut) → layered `Sub-Drop / Hit` (anchor on landing). **Reserve** full combo for narrative shifts/reveals — never spam whooshes on every hard cut!
- **Vertical Foley Layering:** Stack **low thud** (weight) + **mid crunch** (texture) + **high air/tail** (space), locked within **`1–2` frames** of visual snaps/pop-ups/typewriter ticks/paper slides.
- **4-Track Mix Discipline:** (1) Clean English VO, (2) Emotional music reset per act (**ZERO windy noise/drone beds** — `act5c_deep_noise.mp3`, `act5b_equatorial_complex.mp3`, and brassy/rock `act4_i_can_feel_it_coming.mp3` are **banned**; audit every new stem by ear AND spectral flatness before mixing!), (3) Subtle clean diegetic/tonal bed (`<= -30 dB`), (4) Crisp tactile foley (`ui_pop`, `paper_rip`, `marker_swipe`, `ink_draw`, `shutter`, soft low-passed hits at `gain 0.14–0.36`, **zero loud `alarm_riser` or windy `whoosh` spam**, `bass 2.2–4.2/min` max).

---

## 7. Continuous Looped Motion-Graphics System (Opus 5.6 + Astra Reference Study, `2026-12-29`)

Learned from `How_to_Make_Crazy_Video_Editing_With_Opus_5.6_Claude_Motion.mp4` (`12:48`) & `I_Tested_GPT-6.3_Astra_vs_Opus_5.6_on_Motion_Graphics.mp4` (`11:28`) — replaces the cheap "random stock-clip slideshow" look with a **single continuous, expensive, never-stopping motion studio**.

### 7.1 Persistent Studio Canvas (Single World, Zero Hard-Cut Slideshow Feel)
- Never slam 100+ raw full-bleed clips back-to-back on dead black. Anchor the entire documentary inside **one cohesive, softly breathing studio canvas** that shifts temperature smoothly by act (never jolting):
  - **Dark Velvet Editorial:** `#0A0D13` matte slate + subtle `1px` architectural gridlines (`rgba(255,255,255,0.035)`) + slow-drifting warm/cool radial light pools + concentric hairline orbit rings.
  - **Warm Kraft / Archival Paper (Data & Explain Mode):** `#F4EFE6` / `#EFE4D1` paper with subtle dot-grid + torn-edge charcoal contrast cutout frames (`#1A1918`).
- Reserve raw edge-to-edge full-bleed video strictly for **peak emotional/twist beats** (`DAY 29`, cold-open slam, `Two Endings`).

### 7.2 Traveling Signal Anchor & Continuous Seamless Transitions ("Loop-Like Flow")
- **Signature Accent Signal Dot (`#F59E0B` amber / `#E11D48` danger crimson):** A living vector dot/orb + faint dashed trajectory arc travels continuously between cards, pulses on spoken nouns, expands into a ring/playhead or divider, and pulls the viewer's eye directly from Scene A into Scene B (`match-cut momentum`).
- **Seamless Card/Object Wipes (zero dead cuts):** Cards launch with **sharp fast start + long smooth bezier settle** (`cubic-bezier(0.16, 1, 0.3, 1)` + subtle velocity directional scale/motion smear on entrance frames — Ref 1's #1 rule!). Adjacent beats share persistent rails, sliding ticket/card wipes, or expanding circular mask reveals.

### 7.3 3-Layer Depth & Rounded Media Portals
- **Z-Depth Stack (Ref 1's #2 rule):**
  1. Slow-drifting studio grid + giant hollow act numeral (`opacity 0.04–0.08`, drifting `0.3×` camera rate).
  2. Crisp elevated **`24–28 px` rounded cinema portal** (`overflow: hidden`, subtle `1 px` specular edge rim + deep ambient multi-layered shadow, gentle `±1.5°` perspective glide) housing real proof video clips (Will Smith, Claude computer-use, IMF, Trump, Sam Altman, Senate, ASML EUV) — turns raw clips into *curated studio glass displays*.
  3. Foreground kinetic **pill tags, animated marker-highlighted italic serif callouts, live counters, and traveling callout connectors** drifting `1.25×` rate for unmistakable parallax depth.
- **Persistent Chapter Stepper Rail (Ref 2 retention driver):** Razor-thin bottom editorial rail showing all 7 acts (`01 ROOM · 02 PROOF · 03 DESK · 04 EXPONENTIAL · 05 2027 · 06 AUDIT · 07 $380M`) with a live filling progress bar and glowing active node — viewers always see where they are and stick around for the upcoming milestone!

### 7.4 Tactile Explainer Cards & Syllable-Locked Typography (Ref 1's #3 Rule)
- **Pair tight geometric grotesque (`Inter`/sans, `-0.03em`) with italic editorial serif (`Georgia`)** swept by an animated **highlighter ribbon** (`scaleX 0 → 1`) locked to the **exact syllable frame**.
- **Tactile Paper Cutout Explainers** (Ref 2 Round 3): torn-edge kraft/charcoal borders, bold single-accent vector icons, crisp math breakdowns (`243 − 225 = 18`, `400 ms → 30 min → 2 min`, `12/59 notes`), staggered side-by-side step cards connected by animated dashed SVG splines.
- **Anti-Churn Speed Budget:** Keep cards calm (`mot_med 0.025–0.075`) while keeping internal visual energy **non-stop** (traveling signal dot, ticking ruler, animated highlighter, progress rail, subtle breathing light pool, internal `2.0–3.2 s` card state shifts) — zero dead static holds `> 4.5 s`!
