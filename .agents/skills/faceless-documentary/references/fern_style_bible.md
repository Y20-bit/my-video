# Fern-Style Cohesive Documentary Bible (`Cold Case Silicon`)

Permanent production specification translating **`@fern-tv`** (`Simplicissimus × Hoog`) cohesive mini-documentary craft into this repository's lean **Remotion + Three.js (`--gl=swangle`) + Art-Directed Keyframes + 2.5D Parallax + Diegetic Rigs** workflow.

> **Source Verification Tags:**
> - **`[VERIFIED]`** — Confirmed directly by primary/official sources (`simpli.de`, `watchfern.com`, `electrify.video`, `mom-gmr.org`, `vidiq.com`, public transcripts) or workspace audits.
> - **`[SECONDARY]`** — Consistent across industry trackers and creator breakdowns.
> - **`[APPROX / SPEC]`** — Reverse-engineered visual/palette/lighting calibration target locked into our own style bible (not pixel-sampled raw frames of Fern MP4s).

---

## 1. Verified Fern (`@fern-tv`) DNA — Why It Never Looks Like "Random Clips"

A stock-clip documentary switches cameras, lenses, lighting rigs, color grades, eras, and aspect ratios every 3 seconds — forcing the viewer's visual cortex to reboot constantly. In `Ai2027Doc` V7 Polished (`def241d`), **69.0%** of beats overall (**82.8%** in `0:00–1:00`) were non-literal filler, **80.2%** of cuts clashed across **19 visual universes**, and **115/258 beats (`44.6%`)** were blindly injected by `EXTRA_POOL[ep_i % 24]` `[VERIFIED — 02_v7_context_audit.md]`.

Fern achieves the opposite through **7 structural laws**:

| Law | Fern DNA | Status |
| :--- | :--- | :--- |
| **Persistent Soundstage** | Builds **`4–8` reusable virtual sets** per episode and shoots them from multiple angles (wide isometric → OTS → top-down blueprint → macro prop → reverse angle) so spatial memory never resets. | `[SECONDARY]` |
| **1 Sentence = 1 Literal Proof** | Every verb gets a literal action; every proper noun gets a spatial anchor or physical artifact. Zero "hacker typing" wallpaper under a specific geographic/technical claim. | `[VERIFIED / SPEC]` |
| **Stylized Matte Dioramas & Bevels** | Isolated miniature architectural slices stripped of visual noise; subtle chamfered bevels catch directional rim light; broadly matte surfaces (`roughness 0.65–0.94`) unify every prop. | `[APPROX / SPEC]` |
| **Faceless Matte Mannequins** | Low-detail featureless human proxies communicate posture, role, and sightline instantaneously — zero uncanny valley, zero smiling stock-actor distraction. | `[SECONDARY]` |
| **Zero-Clutter Framing** | **No** permanent lower-third boxes or duplicate caption banners over B-roll. Only bare `1–4` word spatial/coordinate labels, monospace timestamps, and authentic highlighted source docs. | `[APPROX / SPEC]` |
| **Rhythm & Breathing Contrast** | Cold open `0:00–0:30`: timestamp + spatial anchor, present tense, *in media res* anomaly, immediate click-promise payoff, *"Here is how it unfolded."* Hard-cut ASL **`3–6 s`** (tighter `2–4 s` in hooks), visual-state change every **`2–4 s`**, breathing pauses on big reveals. | `[VERIFIED]` *(transcript laws)* / `[SECONDARY]` |
| **Audio & Editorial Authority** | Calm, clinical human-style VO (`~130–150 WPM` baseline; `0.4–1.0 s` deliberate pauses before twists), dynamic act-shifted music (Epidemic/Artlist/Tom Fox style restraint, never 1 loud loop), tactile diegetic object foley (clicks, paper slides, locks), silence drops before impacts, plus primary-source citations / **Source Vault** transparency. | `[VERIFIED]` *(libraries/sources)* / `[SECONDARY]` |

> *Production Context `[VERIFIED]`:* Fern's studio uses Adobe Premiere + After Effects with Cinema 4D/Blender selectively (`simpli.de`), backed by a 30–60+ person team (`mom-gmr.org`) and human animators (`watchfern.com`). Our solo workspace achieves matching cohesion without Blender/AE via our **4-Engine Hybrid** below.

---

## 2. Master World Visual Bible: `"Cold Case Silicon"` (70 / 20 / 10 Rule)

Lock **one** `world_bible.json` (plus `worldBible.ts` in Remotion) per documentary so **100% of shots live inside the same physical soundstage**.

### 70 / 20 / 10 Color Discipline
- **70% Base Void & Shadow Architecture** — Desaturated cool obsidian slate & deep charcoal. Shadows stay tinted (`#0B0E14`), never muddy crushed `#000000`.
- **20% Structural Surfaces & Clay Midtones** — Matte concrete, anodized steel, and warm clay mannequins so every object looks molded from the same material world.
- **10% Single Narrative Accent** — **One** restrained emissive/ink accent per scene (`#D98A1E` tungsten amber by default; `#B8262E` crimson strictly for emergency breach/risk overrides `<= 15%` of runtime). Never compete 4 neon hues at once.

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **70% Void / Vignette Floor** | `voidBg` | `#0B0E14` | Outer canvas, `<fogExp2>`, chapter resets (not raw `#000`) |
| **70% World Base Slate** | `slateBase` | `#141923` | Moody interior walls, server halls, night exteriors, dark maps |
| **20% Structural Steel** | `steelMid` | `#262E3B` | Console chassis, building slabs, desk frames |
| **20% Architectural Concrete** | `concreteMid` | `#6B7482` | Diorama floors, dividers, midtone architecture |
| **20% Faceless Clay Mannequin** | `clayNeutral` | `#B9B4AA` | Matte headless human proxies, neutral props |
| **20% Archival Warm Neutral** | `warmNeutral` | `#D8D2C6` | Secondary light props, map contour labels |
| **10% Primary Accent (Amber)** | `accentAmber` | `#D98A1E` | Discovery, compute focus, active routes, tungsten practicals |
| **Emergency Override (<=15%)** | `accentCrimson` | `#B8262E` | Breach, shutdown bypass, critical risk, threat vector |
| **Key Light (Warm Tungsten)** | `keyWarm` | `#F2D2A2` | Single motivated 35–45° key light / desk-lamp shaft |
| **Key Light (Cool Analytical)** | `keyCool` | `#B9D4EC` | Hemisphere sky fill / cool fluorescent interiors |
| **Rim / Back Light (Teal)** | `rimTeal` | `#5B8FA8` | Razor-sharp edge halo carving silhouettes out of dark fog |
| **Engine D Paper Surface** | `paperSurface` | `#F1ECE1` | Warm uncoated archival cotton paper on dark slate desk |
| **Engine D Ink Charcoal** | `paperInk` | `#14161A` | Serif headlines, body copy, hairline rules, `Source:` footnotes |
| **Engine D Highlighter** | `highlighterYellow` | `#E8C547` | Word-synced multiply highlight (`~55%` opacity) on source quotes |

### Typography & Global Analog Unifier
- **Serif (`Instrument Serif` / `Liberation Serif` / `Georgia`):** Chapter intertitles, editorial chart takeaways, archival press quotes.
- **Grotesque Sans (`Inter` / `Liberation Sans`):** Bare `1–4` word spatial micro-labels.
- **Monospace (`JetBrains Mono` / `Liberation Mono`):** Coordinates, timestamps (`07:13:2024 · 18:11 EDT`), reasoning logs, `Source:` footnotes, `EVIDENCE` stamps.
- *CI Parity Note `[VERIFIED — 03_tooling_capabilities.md]`:* Ubuntu CI installs only `fonts-liberation` and `fonts-dejavu-core` (`public/` currently has zero self-hosted `.woff2` files). Bundle `.woff2`/`.ttf` in `public/fonts/` whenever pixel-exact custom font parity is required.
- **Analog Unifier Overlay (top layer across ALL 4 engines):**
  1. Fine monochrome 35mm film grain (`public/ai2027/img/film_grain.png`, frame-stepped offset, `opacity: 0.035–0.045`).
  2. Soft optical radial vignette (`transparent → rgba(6,8,12,0.42)`).
  3. Uniform cool-shadow / warm-highlight color grade so Engine A WebGL, Engine B AI video, Engine C 2.5D stills, and Engine D paper sit in one color space.

> *Optional Act/Video Palette Swap:* For daytime/historical docs (e.g., aviation, colonial history), override only `world_bible.json` hex tokens — keep the 70/20/10 discipline and 4-engine pipeline identical.

---

## 3. The 4 Visual Engines (Zero Random Stock Filler!)

Every beat is routed to **exactly one** engine. Generic unrelated stock B-roll is **banned**. Real MP4 video is allowed **solely** as `isPrimaryEvidence: true` with a non-empty `evidenceLabel` (wrapped inside a graded physical evidence frame — never naked mismatched B-roll!).

| Engine | Typical Share | Best For | `--gl=swangle` Safety | Marginal Cost / 10 s | Do NOT Use For |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **`A_threejs`** — Procedural Dark Diorama (`@remotion/three`) | **25–35%** | Persistent recurring sets (`set_test_room`, `set_datacenter_aisle`, `set_control_bunker`, `set_archive_desk`, `set_macro_table`), exact spatial geography, routes, cross-sections, `InstancedMesh` scale grids | Safe **IF** obeying Section 4 rules (no `<EffectComposer>`, no async `PMREMGenerator`, `<= 120` draw calls) | **`$0.00`** | Organic clothing, expressive faces/hands, messy foliage, photoreal fire/water |
| **`B_omni_i2v`** — Locked Keyframes → Start/End I2V (`Nano Banana` + `Omni 1.2 Flash` / `Flow`) | **20–30%** | Organic human/mannequin actions, hand hovering over breaker, atmospheric exteriors, dramatic close-up lighting | **100% safe** (pre-rendered CFR-30 `-an` MP4 via `<OffthreadVideo>`) | **`$0.70`** (`720p`) / **`$1.04`** (`1080p`) *(or `$0` via Flow UI)* | Exact readable numbers/text/charts (AI hallucinates text!), 6-angle continuity |
| **`C_depth25d`** — 2.5D Multi-Plane Parallax / Depth Projection | **20–30%** | Single locked hero plates, archival photos, architectural establishes turned into `3–5 s` smooth glides | **100% safe** (CSS `perspective` Z-planes OR 1-mesh displacement `ShaderMaterial`, `±10–12°` clamp) | **`$0.04–0.08`** *(1 still + local depth)* | Large `>20°` orbits, walking characters across frame, fast action |
| **`D_diegetic_rig`** — Tactile Diegetic Evidence Rigs (DOM/SVG/CSS 3D) | **20–25%** | Archival PDFs/press clippings on dark desk, word-synced highlights, recreated dark terminals/logs, FT/Vox matte charts, `✓/✗` fact checks, framed `EVIDENCE` clips | **100% safe** (pure DOM/SVG/CSS 3D) | **`$0.00`** | Static un-animated slides `> 4.5 s` (always animate progressive reveal + subtle tilt settle!) |

### Engine B Start → End Interpolation Rules (`gemini-omni-1.2-flash` / Google Flow)
1. Generate **4 Master Style Reference PNGs** once per film (`ref_01_palette_room.png`, `ref_02_mannequin.png`, `ref_03_exterior_city.png`, `ref_04_macro_prop.png`) and inspect via `read_file`.
2. Generate **`start.png`** with `MASTER_STYLE_PROMPT` + `literalSubject` + style references.
3. Generate **`end.png`** by *editing `start.png`* so room geometry, clothing, and lighting stay **100% locked** (changing only camera dolly/angle or the single action).
4. Interpolate **`3–6 s`** (two-frame cap `10 s`): bind images in **natural language** (*"Use the first image as the starting frame and the second image as the final frame..."* — never deprecated `<FIRST_FRAME>` tags) and include **`"Single continuous unbroken shot, no scene cuts."`**
5. Strip AI audio immediately and normalize to CFR-30: `ffmpeg -an -vf "fps=30,scale=1920:1080:flags=lanczos" -c:v libx264 -crf 17 -pix_fmt yuv420p`.
6. **Infinite Chain Trick:** Pass `b005_end.png` verbatim as `b006_start.png` for unbroken Lemmino-style glides across beats.

### Workspace Reality Guardrails `[VERIFIED — 03_tooling_capabilities.md]`
- No local Blender / Unreal / After Effects; local host is dual-core `i3-7100U`, `3.87 GB` RAM, `C:\` has `~6.48 GB` free → write **all** keyframes, depth maps, raw AI clips, and final MP4s to **`E:\documentry\`** (never `C:\`).
- `GEMINI_API_KEY` is absent in the default env: support both transient SDK runs (`google-genai >= 2.30.1`) and manual Google Flow web UI exports dropped into `E:\documentry\<slug>\`. Stop immediately on any CAPTCHA/bot gate.
- Existing free PBR textures ready for matte dioramas: `public/scroll2am/assets/tex/` (`10` sets: `clay_plaster`, `painted_plaster_wall`, `asphalt_02`, `fine_grained_wood`, etc.) and `public/santa/assets/tex/` (`5` sets).

---

## 4. Swangle-Safe 3D Rules (`@remotion/three` + `--gl=swangle`)

**Hard Lesson (V6 Regression):** `@react-three/postprocessing` `<EffectComposer>` and async `useEffect` `PMREMGenerator` / HDR `<Environment>` produced **blank frames** on headless Chromium SwiftShader (`--gl=swangle`) during frame-0 stills and chunked GitHub Actions renders (documented in `quality_ledger.md` and `src/videos/ai2027/components/Cinema3DStages.tsx:31-36`).

1. **BANNED in Documentary 3D:** `<EffectComposer>`, `<DepthOfField>` post-pass, `<Bloom>` post-pass, async `useEffect` `PMREMGenerator`, external Drei `<Environment files="*.hdr">`, `clock.getDelta()`, unseeded `Math.random()`, `useFrame()` side effects, and CDN-fetched `DRACOLoader` decoders (avoid Draco GLBs or vendor WASM locally).
2. **Approved `<ThreeCanvas>` Baseline:**
   ```tsx
   <ThreeCanvas
     width={width}
     height={height}
     shadows={false} // Contact AO shadow decals: 4x faster & cleaner on swangle!
     gl={{
       preserveDrawingBuffer: true,
       antialias: true,
       toneMapping: THREE.ACESFilmicToneMapping,
       toneMappingExposure: 1.12,
       outputColorSpace: THREE.SRGBColorSpace,
     }}
     camera={{ fov: 36, near: 0.1, far: 120 }}
   >
   ```
3. **Budget & Instancing:** **`<= 120` draw calls/frame**. Use `InstancedMesh` for server racks, LED arrays, desks, buildings, floor tiles, and dust motes.
4. **Matte Diorama Realism (Zero Plastic Toys):**
   - Procedural deterministic `CanvasTexture` albedo/bump/roughness maps (zero network wait, instant frame-0 readiness) OR local `public/scroll2am/assets/tex/` maps.
   - Architecture `roughness: 0.78–0.94`, `metalness: 0.08–0.35` (reserve `metalness: 0.75` strictly for tiny bezels/switches). Subtle beveled edges catch rim highlights.
5. **3-Point Theatrical Lighting + Exponential Void Fog:**
   - `<color attach="background" args={["#0B0E14"]} />` + `<fogExp2 attach="fog" args={["#0B0E14", 0.055]} />`
   - `<hemisphereLight args={["#B9D4EC", "#1B1612", 0.75]} />`
   - Warm tungsten key `<directionalLight intensity={2.6} color="#F2D2A2" position={[6, 9, 5]} />`
   - Cool teal rim `<directionalLight intensity={2.0} color="#5B8FA8" position={[-7, 4, -6]} />`
   - Single practical accent `<pointLight color="#D98A1E" distance={14} decay={1.6} />` on the focal prop.
6. **Additive Fresnel Volumetric Shafts:** Open-ended `<coneGeometry args={[rTop, rBottom, 24, 1, true]} />` with a tiny deterministic `ShaderMaterial` (`transparent: true`, `depthWrite: false`, `blending: THREE.AdditiveBlending`, `side: THREE.DoubleSide`) fading along `vUv.y` and Fresnel angle `pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.8)` with frame-driven dust drift. Renders in `<1 ms` on SwiftShader.
7. **Contact AO Shadow Decals:** Soft radial-gradient transparent `<planeGeometry>` laid at `y = 0.01` under every desk, rack, mannequin, and structure — gives Cycles-like grounding with `shadows={false}`.
8. **Deterministic Curved Cameras & Fake-DOF:** Drive camera and `lookAt` along `THREE.CatmullRomCurve3` with `easeInOutCubic(localFrame / durationFrames)`. Apply subtle radial edge blur/vignette + projected world-space mono callouts in DOM above `<ThreeCanvas>`.
9. **Faceless Articulated Mannequins:** Capsule/rounded-lathe silhouettes (`#B9B4AA` matte clay torso/head + `#1E242E` coat blocks), zero eyes/nose/mouth, subtle breathing sway (`Math.sin(localFrame * 0.04)`).
10. **Visual QA Rule:** If any 3D frame looks flat or plastic on `--scale 0.5` `read_file` contact-sheet review, upgrade its textures/bevels/rim-light/haze — or swap to Engine B/C! *(Imperative `postprocessing` `EffectComposer` with `multisampling: 0` is used only in stylized cartoon shorts; do not adopt in documentaries without proving frame-0 parity on `--gl=swangle`.)*

---

## 5. Master Style Prompt Prefix (`COLD CASE SILICON`)

Prepend verbatim to **every** Engine B / Engine C keyframe generation prompt:

```text
STYLE BIBLE [COLD CASE SILICON]: Stylized cinematic 3D documentary diorama render inspired by Fern and Lemmino.
Meticulous miniature-scale architectural framing, matte powder-coated materials and uncoated clay/concrete textures
(zero glossy plastic, zero cartoon exaggeration, zero neon cyberpunk glow).
Color palette strictly locked to deep obsidian slate (#0B0E14), muted steel blue-gray (#262E3B), warm off-white clay (#B9B4AA),
with ONE restrained tungsten amber practical light accent (#D98A1E).
Lighting: dramatic single directional key light, thin cool-teal rim light (#5B8FA8) outlining silhouettes, soft volumetric haze
with tiny dust motes, deep atmospheric shadows. Shot on 50mm prime lens, shallow miniature depth of field, clean composition
with zero on-screen text, zero UI overlays, zero watermarks, zero logos.
CHARACTERS: All humans are stylized faceless smooth matte-clay mannequins (no facial features, muted warm-gray heads) wearing
simple tailored dark charcoal clothing.
```

**Negative Suffix (append to every prompt):**
```text
NO text, NO captions, NO watermarks, NO photoreal faces, NO bright white office stock lighting, NO neon purple/pink/cyan, NO comic outlines, NO lens flare spam.
```

---

## 6. `"1 Spoken Sentence = 1 Literal Visual Proof"` & Storyboard-First Factory

**Absolute Rule:** Never assign a visual slot before locking word-level timestamps and writing a literal noun-verb visual proof. **Blind `EXTRA_POOL` round-robin stock filler, hardcoded post-soundbite patch clips, and segment-start `find_ms()` timestamp matching are permanently banned.**

```text
[1. Locked VO + word timestamps]  (words.json / spliced audio events — NEVER segment-start guesses!)
             │
             ▼
[2. World Bible Lock]              (world_bible.json: 70/20/10 hex palette, 4–8 persistent worldSetIds, Master Prompt)
             │
             ▼
[3. fern_beatsheet.json]           (1 clause/sentence = 1 literal proof, 0.4–5.0s, zero filler)
             │
             ▼  ◄── GATE G1–G5: python scripts/doc_pipeline/validate_fern.py --beatsheet <path> [--composition-dir <dir>]
             │
[4. Manufacture Assets]            (A: sets3d | B: Start/End → I2V CFR-30 -an | C: depth 16-bit PNG | D: diegetic rigs)
             │
             ▼  ◄── GATE G6: 100% unique-beat contact-sheet read_file sweep (ZERO watermarks/text/plastic 3D/mismatches)
             │
[5. Deterministic Remotion Build]  (global grain + vignette + grade LUT + J/L-cut Foley + mastered mix.wav)
             │
             ▼  ◄── GATE G7: validate_doc.py + test_pipeline.py + GH Actions 1080p60 → benchmark_compare.py (16/16!)
```

### Exact `fern_beatsheet.json` Schema

Store at `src/videos/<slug>/fern_beatsheet.json` (or `public/<slug>/fern_beatsheet.json`).

```json
{
  "projectId": "ai2027_fern_pilot",
  "fps": 60,
  "worldBibleRef": "world_bible.json",
  "totalDurationSec": 57.6,
  "worldSets": [
    {
      "worldSetId": "set_test_room",
      "description": "Sealed dark concrete AI testing chamber with frosted observation glass, lone amber workstation, and red shutdown breaker.",
      "primaryEngine": "A_threejs",
      "lightingMood": "tungsten-overhead-with-cool-teal-rim",
      "paletteAccent": "#D98A1E",
      "styleRefImage": "E:/documentry/_fern_pilot/refs/ref_01_palette_room.png"
    }
  ],
  "beats": [
    {
      "id": "b001",
      "startSec": 0.0,
      "endSec": 2.3,
      "durationSec": 2.3,
      "narrationQuote": "Inside a closed testing room, engineers",
      "keyNouns": ["closed testing room", "engineers"],
      "literalSubject": "Overhead slow push through frosted observation glass into a sealed dark concrete testing chamber; two faceless matte-clay engineer mannequins stand behind glass watching a lone glowing amber workstation.",
      "visualEngine": "A_threejs",
      "worldSetId": "set_test_room",
      "cameraMove": "CatmullRom 38mm slow push-in toward frosted glass window, y=2.8->2.1",
      "matchCutFromPrev": "COLD_OPEN_FADE_FROM_BLACK_4F",
      "startFramePrompt": null,
      "endFramePrompt": null,
      "assetPath": null,
      "isPrimaryEvidence": false,
      "evidenceLabel": null,
      "sfxCue": "room_tone_low_hum + glass_whoosh_soft@0f (gain 0.16)",
      "bannedStockCheck": {
        "usesGenericStock": false,
        "verifiedAgainstRejectedList": true,
        "semanticAlignmentSelfScore": 5,
        "rationale": "Procedural 3D chamber literally depicts the closed testing room and observing engineers; establishes world palette at frame 0."
      }
    }
  ]
}
```

**Schema & QA Requirements (`scripts/doc_pipeline/validate_fern.py`):**
- **Contiguous timing:** Beat 0 starts at `0.00 s`, last beat ends at `totalDurationSec`, zero gaps or overlaps `> 0.02 s`.
- **Hold & micro-flash ceiling:** Every beat `0.40 s <= durationSec <= 5.00 s` (longer visual beats must explicitly declare `subStates` / `internalStateShifts` keeping every continuous state `<= 5.0 s`).
- **Word-level narration check:** Pass `--words words.json` (or spliced `v7_audio_events.json`) to enforce verbatim spoken-word alignment (`>= 98%` token match).
- **Zero `EXTRA_POOL` / zero rejected media:** Cross-checked automatically against `rejected_media.md` (`REJECT` / `EXCLUDE` hard-fail) and stock prefix `public/ai2027/video/` (blocked unless `isPrimaryEvidence: true` with non-empty `evidenceLabel`).
- **`<= 1` raw clip reuse:** Zero duplicate raw video `assetPath` entries across beats (`worldSetId` reuse from new camera coordinates is encouraged!).
- **Semantic & palette completeness:** Non-vague `literalSubject` (`>= 12` chars), `keyNouns` overlap, off-domain filename guard (blocks mismatched `satellite`/`factory`/`tbilisi`/`tractor`/etc. unless actually spoken), valid `worldSetId` FK, valid `#RRGGBB` palette tokens (`<= 3` narrative accents, no neon rainbow saturation).
- **Composition scan (`--composition-dir`):** Scans code for `EXTRA_POOL`, rejected filenames, `<EffectComposer>`, `PMREMGenerator`, `clock.getDelta(`, and `sweepPct`.

---

## 7. Automated Benchmark & Legacy Compatibility

Keep V7's proven **`16/16` audio & pacing discipline** (`LUFS -15.1`, `LRA 5.5 LU`, `TP -2.1 dBTP`, `active_density 84.1%`, `longest_pause 1.2 s`, `bass_impacts 2.2/min`, `ASL_med 2.3 s`, `mot_med 0.0382`), upgrading *what is inside the frame* from 19 random stock universes to 1 cohesive Fern world. Always build new Fern films in their own `src/videos/<new_slug>/` & `public/<new_slug>/` directories so legacy `test_01..test_13` guards remain untouched.
