# SuezDocTest Mistake Audit vs. Nitish Rajput References

**Audited Artifact:** `SuezDocTest` (`media_1798205121934_449fb569.mp4` — `1920x1080`, `30 fps`, `450 frames`, `15.00s`, `-16.0 LUFS`, `LRA 1.2 LU`, peak `-3.9 dBFS`)  
**Source Code:** `src/videos/suezdoc/SuezDocTest.tsx`, `src/mograph/Primitives.tsx`  
**Benchmarks:**
- **Ref #1:** Nitish Rajput — *Article 370* (`long.mp4`, 4K 60 fps, `-17.6 LUFS`, `LRA 2.1 LU`, `>91%` active speech)
- **Ref #2:** Nitish Rajput — *The Ghazi Attack* (`c2UmUSmsJCA`, 4K 60 fps, `-14.7 LUFS`, `LRA 8.2 LU`)

---

## Executive Summary

Empirical frame-by-frame and waveform inspection of `SuezDocTest` against Ref #1 and Ref #2 uncovered **14 distinct visual, transition, layout, framerate, audio, and pipeline defects**. Every defect has now been fixed systematically at the engine and pipeline level inside `src/lib/nitish-doc/` and `scripts/doc_pipeline/` so future compositions (starting with `KnightCapitalDoc`) cannot repeat them.

---

## Defect-by-Defect Audit (All 14 Defects)

### 1. Solid Black Dead-Screen Gap (`f 103–114`, `0.40s` + dark fade-in `f 115–127`)
- **Observed Defect:** `contact_2fps.png` tile 8 shows 12+ consecutive frames of flat `#040404` black (`3.43s–3.83s`), followed by 13 frames fading in from `#0E0E0E`, creating >0.5s of dead screen.
- **Root Cause (`SuezDocTest.tsx`):**
  - `ColdOpenShot` (lines 33–37) hard-returns `<AbsoluteFill style={{ backgroundColor: "#040404" }} />` when `f >= 103`.
  - `ConcreteNewspaperShot` (lines 178, 190) starts at `opacity: 0` on `#0E0E0E` and slowly fades `stoneAlpha` in over `f 0–12`.
- **Reference Standard:** Ref #1 (`0:46–0:48`) scores a deliberate sub-bass reset on long-form, while Ref #2 (`0:52`) keeps textured cyan clouds and ambient depth active behind titles. Short-form hooks never drop to un-textured `#000`/`#040404`.
- **Engine Prevention Rule:**
  - Zero frames of pure flat black (`std(lum) > 0.06`, `p95(lum) > 0.14`, `mean(lum) in [0.10, 0.78]`, `local_contrast > 0.018` enforced by `scripts/doc_pipeline/validate_doc.py`).
  - `DocAtmosphere` (`src/lib/nitish-doc/Atmosphere.tsx`) layers warm tungsten & crimson ambient edge glow, drifting dust motes, and 24 fps 35mm grain over every scene.
  - `ChapterSlamCard` (`src/lib/nitish-doc/SceneBlocks.tsx`) uses textured crimson-obsidian grids and radial glow (`mean(lum) >= 0.12`).

### 2. Text-on-Text Collision During Concrete Tear (`f 128–155`)
- **Observed Defect:** `contact_2fps.png` tile 10 shows the debossed stone title `"SUEZ CANAL"` colliding directly on top of the incoming `"SUEZ CANAL LOCKED"` broadsheet headline.
- **Root Cause (`SuezDocTest.tsx`):** `ConcreteNewspaperShot` (lines 179, 295, 330–342) begins tearing open the center concrete aperture at `lf = 12` (`holeW = tear * 1080`), while the foreground `ExtrudedTitle3D` stone text only begins fading at `lf = 18` and stays visible until `lf = 40`.
- **Reference Standard:** Ref #1 (`seq1_newspaper_slam.jpg`, `0:49.5–0:50.2`) clears outgoing foreground typography completely before or off-axis as fractured panels separate.
- **Engine Prevention Rule:**
  - `<TransitionDeck>` (`src/lib/nitish-doc/Transitions.tsx`) strictly sequences outgoing fade/departure against incoming reveal (`paper-tear` fades outgoing inside departing panels by `65%` progress; `crimson-wipe` drops outgoing to `0` at `p = 0.45` before incoming appears; `zoom-punch` clears outgoing by `p = 0.55`).

### 3. Crude `evenodd` Polygon Hole & Hairline Blur Artifact (`f 128`, `kf_05.png`)
- **Observed Defect:** `kf_05.png` exhibits a faint red diagonal artifact across unbroken concrete, and tile 10 reveals a jagged 10-vertex `evenodd` cutout with a blurry pink `div` (`blur(24px)`).
- **Root Cause (`SuezDocTest.tsx`):** Lines 302–329 use a single CSS `clipPath: polygon(evenodd, ...)` cutout on `concrete_real.jpg` paired with a `filter: blur(24px)` circular `div` underneath.
- **Reference Standard:** Ref #1 (`kf_paper_torn.jpg`) uses authentic multi-layer torn fiber edges with physical thickness lips and crisp drop shadows.
- **Engine Prevention Rule:**
  - `TransitionDeck` implements `"paper-tear"` (lines 219–306) with dual departing paper-fiber backing lips (`COLORS.newsprintAged` / `COLORS.newsprint` offset by `±8px`) and deep `drop-shadow` separation — zero `evenodd` polygon holes.

### 4. Misaligned Hardcoded Red Ink Ovals on Newspaper (`f 175`, `kf_07.png`)
- **Observed Defect:** The two red `HandDrawnOval` rings slice diagonally through `"LOCKED"` and `"World Trade $9.6 B"` instead of circling target figures or phrases.
- **Root Cause (`SuezDocTest.tsx`):** Lines 268–276 mount a decoupled `<svg width={1920} height={420}>` with hardcoded `cx={975} cy={292}` and `cx={1420} cy={146}` pixel coordinates that ignore actual flex text wrapping and font metrics.
- **Reference Standard:** Ref #1 (`kf_paper_torn.jpg`, `kf_highlight.jpg`) locks every ink circle, underline, and highlight cleanly to the exact word bounding box.
- **Engine Prevention Rule:**
  - `src/lib/nitish-doc/Annotations.tsx` provides **DOM-locked inline wrappers**: `<HighlightMark>`, `<InkCircle>`, and `<InkUnderline>`. Each uses `position: relative; display: inline-block` with a normalized `viewBox="0 0 100 100"` / `"0 0 100 20"` `preserveAspectRatio="none"` SVG stretched tightly to the wrapped `<span>` — making coordinate drift mathematically impossible across font sizes, platforms, or camera zooms.

### 5. Sterile Empty Broadsheet Newspaper Layout (`f 175`, `kf_07.png`)
- **Observed Defect:** ~85% of the newspaper frame is blank grey paper (`paper_tex.jpg`) containing only three sparse flex rows with no visual density or photo clippings.
- **Root Cause (`SuezDocTest.tsx`):** `ConcreteNewspaperShot` (lines 212–291) uses a single flat sheet with no layered clippings, halftone column rules, or archival photo frames.
- **Reference Standard:** Ref #1 (`seq1_newspaper_slam.jpg`) stacks 5–7 angled broadsheets (`-11°..+8°`) with mastheads, drop caps, column rules, archival photo insets, and deep inter-card shadows.
- **Engine Prevention Rule:**
  - `<NewsprintCollage>` (`src/lib/nitish-doc/SceneBlocks.tsx`, lines 180–579) composes 4 rotated background broadsheets beneath a 3D-tilted central hero broadsheet featuring a double-ruled masthead, drop-cap multi-column layout, framed grayscale archival thumbnail (`thumbSrc`), and archival citation footer.

### 6. Stair-Stepped CSS 3D Text & Invisible Birds (`f 230`, `kf_09.png`)
- **Observed Defect:** `"SUEZ BLOCKADE"` displays visible discrete stair-steps in its dark-red shadow extrusion, and the black `BirdFlock` silhouettes sit invisibly inside the dark-red `"D"`.
- **Root Cause (`SuezDocTest.tsx` & `Primitives.tsx`):** `ExtrudedTitle3D` stacks 16 discrete `1.15px` CSS `text-shadow` offsets, and `BirdFlock` is positioned statically at `(1060, 340)` overlapping the dark letterforms.
- **Reference Standard:** Ref #1 (`cu_3dtext_doc.jpg`) renders smooth lit 3D typography with continuous bevel depth and clean contrast behind decals.
- **Engine Prevention Rule:**
  - `SmoothBevelTitle3D` (`src/lib/nitish-doc/SceneBlocks.tsx`, lines 897–933) uses 28 sub-pixel extrusion layers (`0.28px` / `0.62px` steps) with specular rim highlight (`WebkitTextStroke`) and soft ambient cast shadow (`0 24px 36px`), positioned in a dedicated upper safe zone clear of markers and pills.

### 7. Map Route Collision, Faint Clouds, Over-Cropped Medallion & Static 2.5s Hold (`f 198–292`)
- **Observed Defect:**
  - The cyan waterway path cuts directly through the `"B"` of `"BLOCKADE"` (`kf_09.png`).
  - `cloud_a/b.png` read as faint smoke smudges in front of a single plane.
  - The circular medallion (`scale(1.65)` on `ever_given_stuck.jpg`) crops into an unrecognizable grey-sand sliver.
  - `MapDioramaShot` remains visually static after `lf = 34` (~2.5s of frozen graphic state across tiles 15–19).
- **Root Cause (`SuezDocTest.tsx`):** Lines 350–494 draw route + title in overlapping regions, lack back-and-front cloud Z-layering, apply `scale(1.65)` inside a small circle, and finish all reveals by `lf = 34`.
- **Reference Standard:** Ref #1 (`cu_3dtext_doc.jpg`) and Ref #2 (`ref2_overview.jpg`) separate terrain, routes, back clouds, 3D titles, foreground sunlit cumulus clouds, and progressive leader-line callouts across the entire shot.
- **Engine Prevention Rule:**
  - `<MapDiorama3D>` (`src/lib/nitish-doc/SceneBlocks.tsx`, lines 940–1362) enforces 6 distinct `preserve-3d` Z-layers (`translateZ(0)` terrain -> `translateZ(8)` route/beacons -> `translateZ(30)` rear clouds -> `translateZ(72)` 3D title -> `translateZ(112..116)` foreground clouds -> screen-space non-overlapping leader-line callout pills), progressive `routeRevealRange` + per-marker `revealAt` cues, and verified framing.

### 8. Solid Flat Red Wall Transition (`f 284–302`, `tile 20`)
- **Observed Defect:** `CrimsonBarWipe` fills 100% of the viewport as an un-textured solid red gradient rectangle for ~0.5s.
- **Root Cause (`SuezDocTest.tsx` & `Primitives.tsx`):** `CrimsonBarWipe` translates a full-height (`100%`) flat CSS gradient `div` over a hard scene cut at `f 293`.
- **Reference Standard:** Ref #1 (`seq3_article_highlight.jpg`, `10:26.0`) uses a brisk (`~10–14f` @ 60 fps, `<= 0.35s`) textured crimson panel sweep with embossed rules and warm gold edge lighting.
- **Engine Prevention Rule:**
  - `TransitionDeck` clamps all transitions strictly `<= 21 frames` (`0.35s` @ 60 fps) and renders `"crimson-wipe"` with procedural SVG paper-grain turbulence, diagonal subtle fiber lines, warm tungsten leading border, and scale push — never a flat solid wall.

### 9. Broken Article Annotations & Undersized Floating Card (`f 340`, `kf_12.png`)
- **Observed Defect:** On `TornArticleShot`, the red underline and oval mark `"Ever Given wedged diagonally"` on line 1 while the yellow highlights sweep `"$9.6 billion every single day"` and `"$400 million per hour"` on lines 2–3. The `1500x820` card floats with `36px` body text inside wide dark margins.
- **Root Cause (`SuezDocTest.tsx`):** Lines 519–581 hardcode `<HandDrawnUnderline y={454} />` and `<HandDrawnOval cy={416} />` on a `1500x820` 2D-rotated card with small body type.
- **Reference Standard:** Ref #1 (`kf_highlight.jpg`) and Ref #2 (`ref2_overview.jpg`) fill 90–102% of the frame with 3D-perspective angled documents/terminals, large crisp typography, and exact word-locked annotations.
- **Engine Prevention Rule:**
  - `<PrimaryDocCard>` (`src/lib/nitish-doc/SceneBlocks.tsx`, lines 600–823) fills `1720x940` (`paper`) or `1740x950` (`terminal`) inside `perspective(1400px)`, using `36–42px` body type and DOM-locked `<HighlightMark>`, `<InkCircle>`, and `<InkUnderline>` inside JSX `body`.

### 10. Blobby Silhouette & Arc-Text Geometric Collision (`f 415`, `kf_14.png`)
- **Observed Defect:** The teal backing path (`M 600 660...`) looks like a crude blobby polygon; the thick `54px` semi-donut arcs slice directly through `"12% GLOBAL TRADE"` and `"$9.6B / DAY"`, while `"12%"` collides with the white sketch ring and clips `"12% GLOBAL TRADE"`.
- **Root Cause (`SuezDocTest.tsx`):** Lines 621–701 use `r = 270`, `strokeWidth = 54` (`innerRadius = 243px`), while `"$9.6B / DAY"` spans `~500px` wide at `top: 432` (`halfWidth ~ 250px > 243px`), guaranteeing overlap.
- **Reference Standard:** Ref #1 (`kf_chart.jpg`) uses slim arcs on a wide radius so center text has generous dark clearance, placing segment values inside the arc and category labels outside.
- **Engine Prevention Rule:**
  - `<DataArcChart>` (`src/lib/nitish-doc/SceneBlocks.tsx`, lines 1409–1709) enforces `radius = 320`, `strokeWidth = 42` (`innerRadius = 299px`) and `maxWidth = 410px` (`labelHalfWidth = 205px`), guaranteeing **`94px` inner radial clearance** (`>= 28px`), placing `valueText` inside the arc, external `label` at `radius + 76`, and textured grid + geometric silhouette backing.

### 11. Wrong Framerate (`30 fps` vs. `60 fps` Master)
- **Observed Defect:** `SuezDocTest` exported at `30 fps`, noticeably less fluid than Nitish's 4K 60 fps motion graphics.
- **Root Cause (`SuezDocTest.tsx`):** Line 21 hardcodes `export const SUEZDOC_FPS = 30;`.
- **Reference Standard:** Both Ref #1 (`long.mp4`) and Ref #2 (`c2UmUSmsJCA`) are native **60 fps**.
- **Engine Prevention Rule:** `DOC_FPS = 60` (`src/lib/nitish-doc/tokens.ts`), `timeline.json` locks `fps: 60`, all animations read `useVideoConfig().fps`, and `validate_doc.py` rejects any timeline where `fps !== 60`.

### 12. Static Un-Animated Payoff Caption & Frozen Tail (`f 378–450`, tiles 26–30)
- **Observed Defect:** `"Freezing 369+ ships in just 6 days"` sits static from the first frame of Shot 5 through the end, with no progressive reveal synced to speech.
- **Root Cause (`SuezDocTest.tsx`):** Lines 704–719 render static JSX with no `seg()` or cue-driven progression.
- **Reference Standard:** Ref #1 (`30:24–30:33`) sweeps chart segments sequentially, draws emphasis rings after completion, and punches payoff words on VO cues.
- **Engine Prevention Rule:** All scenes consume per-clause cues (`DocSpeechCue[]`) from `public/<slug>/timeline.json` via `getCueProgress(beat, cueIndex, localFrame)` and maintain continuous drift/progression across every beat.

### 13. Over-Crushed Audio LRA (`1.2 LU`) & Synthetic TTS Cadence
- **Observed Defect:** `SuezDocTest` measured `LRA = 1.2 LU` (fatiguing brickwall) and relied on synthetic `EdgeTTS` with rigid `0.22–0.42s` gaps.
- **Root Cause (`SuezDocTest` audio chain):** Heavy `compress()` stacked with `loudnorm` on already flat TTS.
- **Reference Standard:** Ref #1 (`-17.6 LUFS`, `LRA 2.1 LU`, `>91%` active speech) and Ref #2 (`-14.7 LUFS`, natural documentary vocal inflection).
- **Engine Prevention Rule:** `scripts/doc_pipeline/process_audio.py` takes real human voiceover audio, applies gentle EQ + soft-knee RMS compression (`ratio 3.2:1`, `8ms/120ms`, target `LRA 2.0–4.5 LU`), tightens dead-space pauses smoothly with `12 ms` raised-cosine crossfades (`<= 0.16s` inter-beat, `0.07–0.12s` intra-beat), sidechain-ducks score (`-12 dB`) and SFX (`-3 dB`), masters to `-16.0 LUFS` / `TP <= -1.5 dBFS`, and asserts **0** gaps `> 0.25s` (`-40 dB`) on both `mix.wav` and `stem_voice_tight.wav`.

### 14. Zero Automated Pre-Render Validation Gate
- **Observed Defect:** All 13 defects above reached final render because only `tsc` ran prior to rendering.
- **Root Cause:** No automated check verified timeline-to-audio duration parity, silence gaps, loudness/peaks, ESLint rules, or rendered still-frame luminance/contrast/layout.
- **Engine Prevention Rule:** `scripts/doc_pipeline/validate_doc.py` + `scripts/doc_pipeline/render_stills.mjs` enforce timeline contiguity, `staticFile()` asset existence, `ebur128` + `silencedetect` on both `mix.wav` and `stem_voice_tight.wav`, `tsc --noEmit`, `eslint`, and `18–22` `renderStill` keyframe/transition frames stitched into `out/<slug>/contact_sheet.png` with strict non-blank/contrast/exposure gates.
