# Faceless Documentary Master Craft Playbook

Consolidates **all empirical prior audits** (Nitish Rajput #1 long-form `46.3M` & Short `50.3M`, Dhruv Rathee `53:13` editing breakdown + real `24:12` *2027 Will Be Brutal* side-by-side audit, *Gen-Z Way* `34:53` retention/algorithm breakdown, our `Ai2027Doc` V1–V4 builds) **plus** deep craft research (*Lemmino / Fern / MagnatesMedia / Vox / Johnny Harris / Financial Times*, R3F/Three.js filmic rendering, and broadcast audio engineering).

Read selectively during **Phase 0 & Phase 1** when building or upgrading any scene, chart, 3D shot, thumbnail, or audio mix.

---

## 1. Empirical Benchmark Numbers (Updated from 10-Video Dhruv Rathee Study, `275.4M+` Views)

Full forensic data & YouTube heatmaps live in [dhruv_10_forensic_bible.md](./dhruv_10_forensic_bible.md). Automated comparator: `scripts/doc_pipeline/benchmark_compare.py`.

| Benchmark | Source | Key Measured Spec |
| :--- | :--- | :--- |
| **Long-Form Cold Open (`0–60 s`)** | Dhruv 2026 (`R01–R05, T04`) / Fern (`[MP4-MEAS]`) | Dhruv: `22–28` cuts/min (`med 24`); Fern: **`17.6–53.6/m`** (`trump 19`, `math 23` bimodal, `panthers 42`); **`9/10` wait `1.5–6.4 s` before Word 1**; `0` logos |
| **Long-Form Body Pacing** | Dhruv 2026 / Fern (`[MP4-MEAS]`) | Dhruv: `14.6–22.8/m` (`med 19.6`), `1.73–2.16 s` med ASL; Fern: **bimodal `0.4–1.0 s` bursts + `6–13.7 s` continuous 3D arcs** (`p50=0.76–2.68 s`) |
| **Motion Discipline (Anti-Churn)** | Dhruv ALL 10 / Fern (`[MP4-MEAS]`) | Dhruv: `mot_med 0.029–0.065`; Fern 3D: **`10–123 px/s@1280` (`1.6–19.2% H/s`), `|zoom| 1.2–23.4%/s`, `parallax_ratio p50 0.333–0.516`** |
| **Audio Dynamic Range & Sub-Bass** | Dhruv 2026 / Fern (`[WF-MEAS]`) | `-14.3` to `-18.5 LUFS`; Fern dramatic **`LRA 5.9–7.6 LU`** (`9.5–9.8 dB` 10s swing), **`20–80 Hz` sub-bass `9.65–55.93%`**, **`35–140 Hz` hits `34.4–48.0/m`**, **`S−M -7.8..-15.9 dB`** |
| **Music & Diegetic Audio** | Fern 10-video (`[META/CAP]` / `[EAR]`) | **`1.15 cues/min` pooled** (`med 55.9 s/cue`; `238` tracks / `206.9 m`), `7.1%` underscore/inst., **`3/3` cold opens use real diegetic sound**; `39–77` `>>` voice switches |
| **YouTube Heatmap Laws** | 9 Dhruv Heatmaps (`900` buckets) | Peaks = irony clips, receipts, clear analogies, `70–80%` re-hooks, `95%` cliffhangers; **`0.00` craters = redundant recaps, early sponsor cliffs, `>7 s` post-hook clips** |
| **Chapters Restraint Rule** | Dhruv ALL 10 / Fern (`10/10`) | `0` YT chapters (`10/10` Dhruv, `5/5` recent Fern); **`0` spoken chapter cards in `3/5` recent Fern (`<= 0.23/m` max; hard cap `<= 0.40/m`)** |
| **Shorts Algorithm (`40/40/20`)** | *Gen-Z Way* (`34:53`) + Nepal Short (`50.3M`) | `40%` Swipe (`70–80%+`) + `40%` Avg % Viewed (`75–80%+` `<45 s`) + `20%` Topic; `mean_frame_diff = 0.0843` |
| **Target Gate (Our Videos)** | `benchmark_compare.py` (`16` gates) + Fern v2 | **`cold >= 22`, `body >= 16` (min 2m `>= 14`), `outro >= 20`, `ASL med <= 2.3 s`, `LRA 4.8–7.5 LU`, `TP <= -1.0 dBTP` (WAV `<= -2.2`), `mot_med 0.025–0.075`** |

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

### Exact Typography Scale (Fern `[MP4-MEAS]` Ink Height @ `1920×960` / `% H`)
- **Display Editorial H1:** **`9.69%` cap / `12.34%` full** (`93 px` @ 960; `~125–132 px` CSS; `105 px` @ 1080) · **Brand sting:** `11.88%` (`114 px`)
- **Kinetic Cross-Cut Tag (`$4M`):** **`8.28%` cap / `10.0%` full** (`79.5 px` @ 960; `7 f@25fps` L→R wipe on `#B0B0B0` torn plate)
- **Primary Doc H1:** **`6.88–7.66%`** (`66–73.5 px` @ 960) · **Editorial sub-line:** `4.22%` (`40.5 px`)
- **Date/Place / Torn Tape / Serif Bio:** **`3.12–3.75%`** (`30–36 px` @ 960; pill **`<= 10.5% H`**, hairline **`1.5–2 px`**) · **Doc body / disclaimer:** `3.12–3.28%` (`30–31.5 px`)
- **Mugshot caption / Mono sub-strip:** **`2.19–2.50%`** (`21–24 px` @ 960) · **`"Made by humans"`:** `1.88–2.03%` (`18–19.5 px`) · **Corner citation/OSM credit:** **`1.09–1.72%`** (`10.5–16.5 px`, **never `< 1.09%`**!)
- **Hard ban (from `Demara3D` audit):** Never ship `BareStamp` corner `< 3.0% H` (`Demara3D` bug `34→32` = `21 px / 2.19%`), center stamp `< 8% H` (`56 px / 5.83%`), map title `< 2.8% H` (`11 px / 1.15%`), or `SourceBadge` `9 px / 0.94%`; always suppress center stamps over `EndCreditsRoll`.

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

## 5. Cinema-Grade 3D Engineering (`@remotion/three` — `--gl=swangle`-Safe!)

Use **only** when 3D genuinely elevates the shot (persistent dark dioramas, terrain/route tables, hardware cutaways, volumetric shafts). Never ship cheap unlit toy primitives. Full Cold Case Silicon spec: [fern_style_bible.md](./fern_style_bible.md).

> **V6 Blank-Render Regression (`quality_ledger.md`, `Cinema3DStages.tsx:31-36`):** `@react-three/postprocessing` `<EffectComposer>` and async `useEffect` `PMREMGenerator` / Drei HDR `<Environment files="*.hdr">` caused **blank frames on frame 0 and chunked GitHub Actions renders** under headless Chromium SwiftShader (`--gl=swangle`). **Do NOT use `<EffectComposer>`, `<DepthOfField>` post-passes, `<Bloom>` post-passes, or async `PMREMGenerator` inside documentary compositions.**

1. **Deterministic Curved Camera & Dynamic FOV:** Drive **all** camera, light, and object animation strictly from Remotion's `useCurrentFrame()` / `useVideoConfig()` — **never** `clock.getDelta()` or `useFrame()` side effects. Use **`THREE.CatmullRomCurve3` / `QuadraticBezierCurve3` orbital arcs & crane lifts** with varied per-shot easing (`easeInCubic` launch, `easeOutCubic` settle, `carry_momentum` — **0** uniform linear `lerp` + `smoothstep` dead-stops!), **2–4 octave Perlin micro-drift**, **`±3–6°` dynamic FOV breathing**, **`>= 10 px/s@1280`** (`>= 1.5% H/s`) flow floor, and **`parallax_ratio >= 0.30`** via 3-layer FG occlusion. Hard caps: **`<= 25%` preset reuse**, **`<= 4` consecutive same-world beats**, **`<= 12` consecutive pure-3D beats**, single continuous outro glide.
2. **Swangle-Safe `<ThreeCanvas>` + Instancing Rule:** Use `shadows={false}` (radial **contact AO shadow decals** at `y = 0.01`), `gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12, outputColorSpace: THREE.SRGBColorSpace }}`, `camera={{ fov: 36, near: 0.1, far: 120 }}`, and **`<= 120` draw calls/frame** via `<instancedMesh>`. **ALWAYS populate `InstancedMesh` matrices in `useLayoutEffect` AND set `frustumCulled={false}`** (guarded by `test_18`). Avoid external CDN `DRACOLoader` decoders.
3. **12-Point 3D Realism Stack (`src/videos/demara3d/realismStack.ts`):** Apply across hero worlds: **(1) Procedural fBm Noise**, **(2) RGB Sobel Normal Map**, **(3) Roughness Map**, **(4) Baked Crevice `aoMap` + Contact AO Decals**, **(5) Procedural HDRI Sky Dome + PMREM**, **(6) Soft Shadows (`PCFSoft`, `2048×2048`, `radius=3.5`)**, **(7) Planar Reflection (`Reflector` — verify blank-free on `--gl=swangle` frame 0!)**, **(8) Subsurface Scattering** (wrapped backlit shader for wax/paper/skin/vials), **(9) Particles** (dust/mist/rain), **(10) Volumetric Light** (Fresnel Tyndall shafts), **(11) Motion Blur** (velocity-gated shutter smear), and **(12) Color Grade** (`ACESFilmic` + split-tone + vignette + `0.25–0.51 σ` grain). Keep architecture `roughness: 0.78–0.94`, `metalness: 0.08–0.35`, **`>= 8–15+` beveled/lathed/extruded props/room**, **4-wall+floor+ceiling enclosure**, **`>= 260×260`** exterior ocean/ground planes, **prop-clearance check** (zero table/tray clipping!), and **stylized/rigged humans or silhouettes** whenever people act in the story.
4. **3-Point Theatrical Lighting (Genre-Matched Exposure — NOT Crushed Black!):** Calibrate luma to mood: **noir/candle `80–95`**, **heist/thriller `100–120`**, **daylight/forensic `145–175`** (**crushed `<12 <= 12%`**!). Reserve `L < 35` strictly for black-void diagrams / spotlight lineups. Pair cool hemisphere fill (`#B9D4EC` / `#1B1612`), warm tungsten key (`#F2D2A2`), strong **cool teal rim** (`#5B8FA8`), and `1` localized practical accent (`#D98A1E`).
5. **Additive Volumetric Shafts & Swangle-Safe Optical Depth:** Build light cones from open-ended `<coneGeometry>` + deterministic Fresnel `ShaderMaterial` (`AdditiveBlending`, `<1 ms` on SwiftShader). Simulate rack focus via **`14 f@25fps` (`34 f@60fps`)** DOM/CSS S-curve blur cross + radial vignette + projected world-space monospace callouts outside `<ThreeCanvas>`. **Never** drop in unverified R3F `<EffectComposer>` / async `PMREMGenerator` on `--gl=swangle` (prove blank-free frame-0 `--scale 0.5` still first!).
6. **Maps, Transitions & Visual Gate:** Real OSM/CARTO/Natural Earth/satellite basemaps ONLY (`1` accent, **`scale >= 1.24`** / pan clamp so zero exposed edge seams, **`1.09–1.72% H`** corner credit, halo-backed titles clear of coasts). Use **`~95%` 1f hard match-cuts** + `>= 2` motivated special transitions (`4f→22f` flare-black, `11f` iris, `14f` rack focus, `7f` cross-cut anchor wipe @ 25 fps; `×2.4` @ 60 fps) + **`89–100%` non-zero J/L audio offsets (`±80–240 ms`)**, avoiding harsh `luma 40↔222` paper flash cuts! If any 3D frame looks plastic or empty on `read_file` contact-sheet QA, upgrade it or swap to Engine B/C.

---

## 6. Broadcast Sound Design & Mix Mastering (Calibrated to Fern 10-Video & Dhruv 2026)

| Parameter | Target Spec | Why |
| :--- | :--- | :--- |
| **Integrated Loudness** | **`-14.5` to `-15.5 LUFS`** (`-18.5` hushed tragedy; `-14` Shorts) | Punchy broadcast level without brickwall fatigue (Fern `-14.3` to `-18.5`) |
| **True Peak Ceiling** | **`WAV <= -2.2 dBTP` / `320k AAC <= -1.0 dBTP` strict** | Clears inter-sample distortion (beats Fern YT AAC `+0.2` to `-0.5 dBTP`!) |
| **Full-Mix `LRA` & Act Swing** | **`4.8–7.5 LU`** (mystery `5.5–7.5`; climax **`>= 3.5–4.5`**; cold 10s swing **`>= 7–9 dB`**) | `Demara3D` cold open was `3.6 LU` (`3.1 dB`) & climax `ch2` only `2.6 LU` vs Fern `trump 7.6 / math 5.9 LU`! |
| **Sub-Bass (`20–80 Hz`) & Mud** | **`8–25%` full / `15–40%` cold open**; floor `80–250 Hz <= 30–38%` | Replace `hp 45 Hz` on score → **`hp 26–30 Hz`** + muted sub-drone; carve **`-2.5 dB @ 180–260 Hz`** (fixes `Demara3D` `1.50%` sub / `49.4%` mud!) |
| **Stereo Width (`S−M` / corr)** | **`-16` to `-9 dB` / `L-R corr <= 0.93`** (VO centered) | Fern `-7.81..-15.88 dB` (`0.716–0.950`) vs `Demara3D` near-mono `-19.93 dB` (`0.980`) |
| **Phone Band (`300–4000 Hz`)** | **`40–58%`** balanced body (`24–40%` cold opens) | Keeps VO crisp on phones (`Demara3D 51.63%`, Fern `panthers 59.17%`) |
| **Active Density & Pockets** | **`76%–84%`** (`> -30 dB`); **`4–6` pockets (`1.8–3.5 s`)**, **`>= 1–2` `< -36 dBFS`** | Truly hushed pre-twist silence + `1.0–1.8 s` post-payoff exhale + **`6–10 s` credits tail** (Fern `8–11 s` vs `Demara3D 3.28 s`!) |
| **Act Music Architecture** | **`1.0–1.4 cues/min` (`42–60 s/cue`), max `<= 70–75 s`** | Fern 8-video pooled = **`1.15/min`** (`238` tracks, `med 55.9 s`, `7.1%` underscore/inst.); cap `_nomelody <= 50%`! |
| **Bass Impacts (`35–140 Hz` strict)** | **`28–45 / min`** in cold open & climax (`2.4–4.5/m` `40–90 Hz` sub-booms) | Fern `34.4–48.0/min` (`60–90` soft) vs `Demara3D` `17.6/m` full / `8.8/m` cold! |
| **Diegetic Bites & Voice Entry** | **`>= 1` real diegetic pocket (`3–7 s`) in `0–60 s`**, Word 1 **at `1.2–4.0 s` (`>= 1.2 s`)**, `0–45 s <= 0.90 × body WPM` | `3/3` Fern cold opens open w/ real SFX/bites; `9/10` wait `1.5–6.4 s`; `8/10` slow `12–100 WPM` (`body <= 160 WPM`) |
| **Room-Tone Air Realism** | LP **`900–2500 Hz`** (`-12 dB` shelf > `600 Hz`, `-42..-45 LUFS`) | Floor flatness **`0.16–0.36`** (Fern `0.165–0.364`) vs `Demara3D` `0.113` muffled `lp 190 Hz` |
| **Music EQ / Sidechain / J-L** | `-2 to -4 dB @ 1.5–3 kHz`; duck `-2..-5.8 dB` (`120/400 ms`); J/L **`-6..+6 f@25fps`** (`±80–240 ms`) | Zero breath-gap pumping; **`whip_cut` / wind swoosh hard-capped `<= 0.6–0.75/min`** (`<= 6` / 8–10m)! |

### Transition SFX & Micro-Foley Rules
- **Anatomy of a major transition:** `Riser` (pitch-swept tension pre-cut) → stereo directional `Whoosh` (at cut) → layered `Sub-Drop / Hit` (anchor on landing). **Reserve** full combo for narrative shifts/reveals — never spam whooshes on every hard cut!
- **Vertical Foley Layering:** Stack **low thud** (weight) + **mid crunch** (texture) + **high air/tail** (space), locked within **`1–2` frames** of visual snaps/pop-ups/typewriter ticks/paper slides.
- **4-Track Mix Discipline:** (1) Clean English VO, (2) Emotional music reset per act (**ZERO windy noise/drone beds** — `act5c_deep_noise.mp3`, `act5b_equatorial_complex.mp3`, and brassy/rock `act4_i_can_feel_it_coming.mp3` are **banned**; audit every new stem by ear AND spectral flatness before mixing!), (3) Subtle clean diegetic/tonal bed (`<= -30 dB`, room-tone LP `900–2500 Hz`), (4) **Phone-audible real-recorded Foley** (`Turning_a_page.ogg`, `wm_pen_marks.wav`, `wood_tap`, `Door Close`/`R28-55` full-spectrum slams, `Keychron` linear typing, `Chime Low/High` — **never** banned synth `shutter.wav`/`ink_draw.wav`/`ui_pop.wav`/`boom.wav`, **never** `<300 Hz` muffled hits, **zero** loud `alarm_riser` or `whip_cut` spam `> 0.6–0.75/min`!).
