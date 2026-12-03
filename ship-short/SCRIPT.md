# ShipShort — The 5,000-Ton Ship Raised by 27 Million Plastic Balls

## Researched True Story & Facts
- **Event:** Late 1964, Kuwait Harbor (Shuwaikh Port).
- **Ship:** *Al Kuwait*, a ~5,000-ton Danish/Kuwaiti cargo & livestock carrier that capsized and sank directly beside the main harbor pier, blocking port operations and threatening water/trade supply.
- **Inventor:** Danish engineer/tinkerer **Karl Krøyer**, who proposed pumping millions of expanded polystyrene foam spheres (approx. 27 million tiny white balls) through hoses into the flooded hull rather than lifting the fragile hull with cranes.
- **Physics:** Archimedes' principle — each air-filled polystyrene sphere displaces water (~1 g/cm³ vs ~0.02 g/cm³ foam). Packed beneath the sunken hull's upper deckhead/ceiling, 27 million tiny displaced pockets exert thousands of tons of distributed upward buoyant force without tearing the steel hull.
- **Patent Twist:** Karl saved the port and applied for patents; his Dutch/German patent application was later rejected (citing prior art from Carl Barks' 1949 Donald Duck comic *"The Sunken Yacht"*, where ping-pong balls raised a sunken ship 15 years earlier!).

## Audio Processing Spec
- Source voiceover: `ship-short/voice/raw_voice.mp3` (82.129 s raw, ~11.2 s dead space/pauses)
- Processing (`ship-short/audio/prep_voice.py`):
  1. Speed up tempo by `1.09x` via FFmpeg `atempo=1.09` (WSOLA time-scale stretch — **zero pitch shift**).
  2. Strip 100% of leading & trailing dead space for an instant Frame-0 start & seamless loop from `"proving how..."` back into `"An inventor..."`.
  3. Compress internal pauses > 45 ms down to 14 ms (clause) or 28 ms (sentence break) with 6 ms raised-cosine crossfades.
  4. Master voice to `-15.0 LUFS` integrated (`-1.5 dBTP` ceiling).
- Final SFX mix (`ship-short/audio/build_audio.py`):
  - **SFX level = 80% of script level** (`-1.94 dB` relative to active speech RMS/LUFS).
  - Layered Sonniss GDC studio foley + custom DSP foley + original dynamic score ducked cleanly under voice.

## Visual & Composition Spec
- Composition ID: `ShipShort`
- Dimensions: `1080x1920`, `30 fps` (renders cleanly at 1080p in GitHub Actions)
- World-space 3D scenes in high-detail toon-shaded Three.js (`InkPass -> LensBlur pre + main -> Bloom + NEUTRAL tone map + Grade`):
  1. **Underwater Seabed & Sunken *Al Kuwait* Hook**: Dramatic 3D sunken cargo vessel resting tilted on rippled ocean floor amidst sun god-rays, anchor chain, swaying kelp, and rising swirl of 27 million glowing white foam balls + tracked `5,000 TONS` / `27,000,000` callouts -> white flash cut.
  2. **1964 Kuwait Harbor Wide & Salvage Crane Snap**: Multi-layered 1964 Kuwait quay (stone seawall, mooring bollards, coiled hemp ropes, cargo crates, oil drums, corrugated port warehouses, palm trees, distant dhow sailboats & bay skyline), massive harbor crane straining at steel hawsers -> violent tension stretch + cable **SNAP** recoil physics + crane rebound + water plume + panicking port officials on the pier.
  3. **Karl Krøyer Enters & Harbor Boss Laughs**: Karl (glasses, suspenders, tousled hair) rolls in with a detailed wooden wheelbarrow overflowing with foam spheres; stout Harbor Boss in peaked cap & mustache points and belly-laughs (`"Are you building a giant ball pit?"`).
  4. **Pumping Rig & Underwater Blizzard**: Karl hooks giant ribbed hoses from diesel blower hopper on the quay down into the dark hull; live `0 → 27,000,000` tracked counter; underwater cutaway tracking the roaring blizzard of white spheres packing under the ship's deckhead while skeptical crowd places bets on the pier.
  5. **Archimedes Pool Analogy Cutaway**: Sunlit tiled swimming pool with beach umbrella, palm trees, patio chair; giant hand pushes striped beach ball underwater -> water-level rise & upward Archimedes force vectors (`F_b ↑`) -> spring release pop-up, then cutaway cross-section of 27M air pockets shoving upward under the ship's ceiling.
  6. **The Giant Cork Breach**: Sunken *Al Kuwait* shudders, breaks suction, and rockets straight up through foaming breaking waves with massive splash plumes & damped heave/roll settling afloat; crowd erupts!
  7. **Patent Office & 1949 Comic Twist**: Warm lamp-lit mahogany Patent Office desk (`"PATENT OFFICE"` plaque, blueprint, ink pad) -> giant `"REJECTED"` stamp slams down -> opens 1949 vintage comic book showing cartoon sailor duck pumping ping-pong balls under a sunken yacht (`1949` -> `1964`), zooming seamlessly into the sunken hull to loop!
