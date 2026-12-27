# Documentary Production Quality & Retention Ledger

Read **before** every new documentary, Short, or V+1 remake. Update **after** every render, user critique, or YouTube Studio analytics review.

## Benchmark Targets (YouTube + Editorial Craft)
- **Long-form:** CTR `6–10%` (new/small channel) or `5%+` (`50k+` views); `0:00–0:30` logo-free cold open; forward-tease / open loop every `~2 min`; eliminate every repeatable drop-point in the retention graph.
- **Shorts (`40–45 s`):** Swipe / Stayed-to-Watch `>= 70–80%` (40 pts) + Avg % Viewed `>= 75–80%` (`<45 s`) or `>= 70%` (`60–90 s`) (40 pts) + Topic fit (20 pts) → target composite `>= 85/100`.
- **Pacing:** `2.5–4.0 s` ASL; **`0` single-template static holds `> 5.0 s`** without internal visual state cuts / proof cutaways.
- **Charts:** Zero AI-box rounded neon cards, zero `sweepPct` plastic sheen, zero invented progress bars — FT/Vox matte editorial styling + direct annotations + source footer + camera zoom/pan along data.
- **3D:** Cinema-grade only (volumetric lighting, PBR materials, depth-of-field, curved camera easing); never cheap/toy primitives.

## Open Next-Video Targets (Beat V5 Full `fb10c82`)
1. **True whole-film zero-repeat B-roll:** Eliminate cross-act echoes (`flow_a1_01/03/04/05/06/12` played 2× across 17 min) with additional unique verified clips (and/or cinema-grade 3D shots).
2. **Higher micro-soundbite & forward-tease cadence:** Move from 6 longer soundbites + 1 black reset toward **12–15+ crisp `2–6 s` real-audio inserts** (`~30–60 s` apart), Title/Thumbnail **Power Transfer** packaging verified before scripting, and explicit `~2 min` forward-teasing open loops.
3. **Broadcast audio mastering (`craft_playbook.md`):** Hit **`-14.0 LUFS` / `-1.0 dBTP`** (currently `-16 LUFS` pipeline target), **`1.5–3 kHz` EQ carving (`-2 to -4 dB`)** on music bus, `0.5–1.5 s` J/L-cuts, and subtle global film-grain unifier across all scenes.
4. **Cinema-grade 3D pilot shot:** For hardware/map beats (e.g., `$380M EUV` machine cutaway or extruded geopolitical map), prototype one `@remotion/three` shot using `ACESFilmicToneMapping` + HDR `PMREM` `<Environment>` + `<DepthOfField>` + `useCurrentFrame()` determinism and verify via `read_file` before full render.
5. **Minor V5 polish note caught on `02_imf_ft_chart.jpg`:** Left edge `"0%"` tick label sits directly on top of the dark vertical baseline stroke — nudge tick label `left: -4` / `transform: translateX(-100%)` on future `ImfSplitBarView` renders.
6. **YouTube Studio feedback loop:** Log CTR, Swipe Ratio, AVD, and exact retention drop-point timestamps once published; promote any recurring defect into `audit_v5.py` / `test_pipeline.py`.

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

### `Ai2027Doc` V5 Full — `fb10c82` (Run `52164617300`, 2026-12-28)
- **Output:** `E:\documentry\Ai2027Doc_v5_final.mp4` (`965.7 MB`, `1920x1080 @ 60 fps`, `61,132` frames, `1018.87s`, AAC `48 kHz` stereo, render `37m 19s`, download `24m 03s`)
- **Automated Checks:** `audit_v5.py PASSED` (`0` rejected clips, `0` banned chart patterns, `4/4` multi-stage cutaway engines active), `tsc=0`, `eslint=0`, `test_pipeline.py=13/13 OK`.
- **Pre-Push QA Catches Fixed:**
  1. `audit_v5.py` immediately caught leftover rejected `innovation_desk.mp4` in `Act2AgentsCanary.tsx` (`a2_03`) → swapped to `developer_workspace.mp4`.
  2. `f24310` (`METR`) camera pan clipped left headline edge → toned `stage2Zoom` to `0.026` with `stage2ShiftX=0`.
  3. `f37196` / `f39231` (`FactCheck`) `StampSlam` grazed wrapped titles & `✓ EXCEEDED` wrapped → widened header `paddingRight: 580`, widened Status column `0.62fr`, `whiteSpace: "nowrap"`.
  4. `f51527` / `f53156` (`Wharton`) `-17%` overlapped `"Plain ChatGPT"` → raised `baseZeroY` (`395→368`), scaled `pxPerPct` (`2.45→2.08`), pushed labels to `y=490/516`.
- **Delta vs. V4:** Replaced **all 7 AI-box chart variants** with FT/Vox matte archival paper (`#F4EFE6`) and matte charcoal (`#121418`) editorial charts (`1 px` hairlines, zero-baseline ticks incl. `-17%` below `0%`, direct labels, serif takeaway headlines, `Source:` footnotes, honest `✗ MISS / ✓ HIT / ✓ EXCEEDED` table, zero neon/plastic sheen); added internal **`~2.1–2.2 s` full-bleed proof/media breath cutaways** across `ChartMotion2D`, `EditorialPaperScene`, `PlaybookCard2D`, and `Metaphor2DScene`; stripped remaining neon glows from metaphor/playbook cards; deleted temp `E:\documentry\_ref_tmp`.
- **Minor Observation for Next Video:** In `02_imf_ft_chart.jpg`, nudge the `"0%"` tick label slightly right/below the left baseline stroke.
- **YouTube Studio Metrics:** *Pending publish — paste CTR, AVD, and drop-point timestamps here after uploading.*

---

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
