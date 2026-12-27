# Documentary Production Quality & Retention Ledger

Read **before** every new documentary, Short, or V+1 remake. Update **after** every render, user critique, or YouTube Studio analytics review.

## Benchmark Targets (YouTube + Editorial Craft)
- **Long-form:** CTR `6–10%` (new/small channel) or `5%+` (`50k+` views); `0:00–0:30` logo-free cold open; forward-tease / open loop every `~2 min`; eliminate every repeatable drop-point in the retention graph.
- **Shorts (`40–45 s`):** Swipe / Stayed-to-Watch `>= 70–80%` (40 pts) + Avg % Viewed `>= 75–80%` (`<45 s`) or `>= 70%` (`60–90 s`) (40 pts) + Topic fit (20 pts) → target composite `>= 85/100`.
- **Pacing:** `2.5–4.0 s` ASL; **`0` single-template static holds `> 5.0 s`** without internal visual state cuts / proof cutaways.
- **Charts:** Zero AI-box rounded neon cards, zero `sweepPct` plastic sheen, zero invented progress bars — FT/Vox matte editorial styling + direct annotations + source footer + camera zoom/pan along data.
- **3D:** Cinema-grade only (volumetric lighting, PBR materials, depth-of-field, curved camera easing); never cheap/toy primitives.

## Open Next-Video Targets (Beat V4 Full `97b096f`)
1. **Replace `ChartMotion2D.tsx` AI-box charts with an FT/Vox print-editorial chart engine:** Matte warm paper (`#F4EFE6`) or matte charcoal (`#111317`) + subtle grain, hairline horizontal gridlines, 1 accent color, direct curve annotations, serif takeaway headline, `Source:` footer, honest `✓ / ✗` tables (no invented `pct` bars), and progressive camera zoom/pan + `2–3 s` proof cutaways.
2. **Eliminate `> 5 s` single-template holds (`46.9%` in V4 → target `0%`):** Break every `8–14 s` chart, press card, playbook card, and metaphor beat into `3–4` dynamic visual states / sub-cuts matching Act 1 V4's `3.7 s` pace.
3. **True whole-film zero-repeat B-roll:** Eliminate cross-act echoes (`flow_a1_01/03/04/05/06/12` played 2× in V4) with additional unique verified clips (and/or cinema-grade 3D shots where appropriate, e.g., EUV lithography cutaway).
4. **Higher micro-soundbite & forward-tease cadence:** Move from 6 longer soundbites + 1 black reset toward **12–15+ crisp `2–6 s` real-audio inserts** (`~30–60 s` apart), Title/Thumbnail **Power Transfer** packaging verified before scripting, and explicit `~2 min` forward-teasing open loops.
5. **Automate pre-flight guards in `test_pipeline.py`:** Enforce `rejected_media.md` exclusion, whole-film clip uniqueness (incl. `Ai2027PilotV4.tsx`), `> 5 s` unsplit hold warnings, and banned chart patterns (`sweepPct`, glowing box-shadow).
6. **Upgrade mix mastering & visual cohesion (from `craft_playbook.md`):** Hit **`-14.0 LUFS` / `-1.0 dBTP`** (V4 inherits `-16 LUFS` pipeline target), apply **`1.5–3 kHz` EQ carving (`-2 to -4 dB`)** on music bus instead of heavy volume ducking, use `0.5–1.5 s` J/L-cuts, global fine film-grain unifier, snap-in photo easing (`6–8 f` blur→sharp), and test a `2–4` word curiosity-gap Thumbnail+Title pair before scripting.
7. **Cinema-grade 3D pilot shot (optional showcase):** For hardware/map beats (e.g., `$380M EUV` machine cutaway or extruded geopolitical map), prototype one `@remotion/three` shot using `ACESFilmicToneMapping` + HDR `PMREM` `<Environment>` + `<DepthOfField>` + `useCurrentFrame()` determinism and verify on contact-sheet QA before full render.

---

## Version History & Verified Scorecards

### `Ai2027Doc` V3 — `22895e2` (Run `52002224276`, 2026-12-26)
- **Output:** `E:\documentry\Ai2027Doc_v3_final.mp4` (`886.5 MB`, `61,132` frames)
- **User Critique:** Static JPG frozen inside Phone #2 (cropped face), `8–13 s` holds felt boring, boxed `DAY 28` & `HEAVEN | HELL`, constant yellow-highlighted lower-third captions looked AI-generated.
- **Root Causes:** Stock JPG inside vertical phone mockup; lower-third HUD plates on B-roll by default; dashboard sidebars around metaphor plates.
- **Fixes Promoted to V4:** Built `DhruvV4Kit.tsx` + generated 12 bespoke moving Flow clips (`14` cuts incl. `09a`/`09b`).

### `Ai2027PilotV4` (Act 1 Proof) — `cb18c4d` → `38c2ffb` (Run `52114110306`, 2026-12-27)
- **Output:** `E:\documentry\Ai2027PilotV4_act1.mp4` (`96.3 MB`, `8,548` frames, `142.47s`, avg **`3.7 s`/cut** across `38` cuts)
- **User Critique:** Approved quality (`"it good"`), flagged repeated B-roll (`"you uses same b role multiple time"`).
- **Fixes Promoted:** Eliminated all non-callback repeats in Act 1 (`38c2ffb`, 24 unique clips); offset `dmPopups` away from `sidePost`; re-extracted eyes-open `kristalina_portrait.jpg` without News9 bar.

### `Ai2027Doc` V4 Full — `97b096f` (Run `52146571992`, 2026-12-27)
- **Output:** `E:\documentry\Ai2027Doc_v4_final.mp4` (`943.6 MB`, `1920x1080 @ 60 fps`, `61,132` frames, `1018.87s`, AAC `48 kHz` stereo, render `36m 20s`, download `9m 58s`)
- **Automated Checks:** `tsc=0`, `eslint=0`, `test_pipeline.py=13/13 OK`, `validate_doc.py` motion `mean_diff=0.1003` (`>= 0.025`).
- **Pre-Push QA Catches Fixed:** `verticalFrame` for `9:16` clips (`flow_a1_07`/`08`); reordered `code_conference.mp4` dark Gentoo intro; swapped `innovation_desk.mp4`, `earth_night_lights.mp4`, `protest_washington.mp4` baked-in UI/captions; sped `a5_10` radar sweep (`0.0071 → 0.0135`).
- **Delta vs. V3:** Full-bleed `DAY 28`, `ENDING 1 | 2`, `HEAVEN | HELL` w/ Ken Burns motion; zero frozen JPG phones; ~80% zero-text B-roll in Act 1; 3 serif chapter intertitles; clean spot frames; all 64 verified MP4s used.
- **Post-Delivery User Critique (2026-12-28):**
  - *"your graphs and bars you use in this video are not good it fills to ai generated and not profisional and some places you just stuck in one image or graph"*
  - Clarification: *"i never told you to not make 3d things if it good then ok"* (cinema-grade 3D allowed; only cheap 3D banned).
- **Measured Forensic Audit:**
  - `ChartMotion2D.tsx` uses identical glowing dark-navy rounded card (`rgba(13,17,26,0.88)`, neon `boxShadow`), cheesy diagonal shine (`sweepPct`), thick rounded gradient bars, and invented `FactCheckLedgerView` percentages (`22, 12, 18, 92, 84, 100`).
  - **42 single-template beats in Acts 2–6 = `477.6 s` (`46.9%` of the 17-min video!)**, avg **`11.4 s`** (max **`13.8 s`**): `ChartMotion2D` `8` beats (`88.7 s`, avg `11.1 s`), `EditorialPaperScene` `9` beats (`100.9 s`, avg `11.2 s`), `PlaybookCard2D` `9` beats (`99.5 s`, avg `11.1 s`), `Metaphor2DScene` `16` beats (`188.5 s`, avg `11.8 s`).
- **YouTube Studio Metrics:** *Pending publish — paste CTR, AVD, and drop-point timestamps here after uploading.*
