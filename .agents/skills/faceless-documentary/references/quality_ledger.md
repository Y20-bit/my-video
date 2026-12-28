# Documentary Production Quality & Retention Ledger

Read **before** every new documentary, Short, or V+1 remake. Update **after** every render, user critique, or YouTube Studio analytics review.

## Benchmark Targets (YouTube + Editorial Craft)
- **Long-form:** CTR `6–10%` (new/small channel) or `5%+` (`50k+` views); `0:00–0:30` logo-free cold open; forward-tease / open loop every `~2 min`; eliminate every repeatable drop-point in the retention graph.
- **Shorts (`40–45 s`):** Swipe / Stayed-to-Watch `>= 70–80%` (40 pts) + Avg % Viewed `>= 75–80%` (`<45 s`) or `>= 70%` (`60–90 s`) (40 pts) + Topic fit (20 pts) → target composite `>= 85/100`.
- **Pacing:** `2.5–4.0 s` ASL; **`0` single-template static holds `> 5.0 s`** without internal visual state cuts / proof cutaways.
- **Charts:** Zero AI-box rounded neon cards, zero `sweepPct` plastic sheen, zero invented progress bars — FT/Vox matte editorial styling + direct annotations + source footer + camera zoom/pan along data.
- **3D:** Cinema-grade only (volumetric lighting, PBR materials, depth-of-field, curved camera easing); never cheap/toy primitives.

## Open Next-Video Targets (Beat V6 Full `1bba79d` — Re-Calibrated to 10-Video Dhruv 2026 Study!)
See [dhruv_10_forensic_bible.md](./dhruv_10_forensic_bible.md) & run `scripts/doc_pipeline/benchmark_compare.py` before every release!
1. **Fix V6's #1 fatal gap — Dynamic Audio & Expressive VO (`LRA 2.0 → 4.8–7.0 LU`):** Replace single corporate-synth loop with **7+ distinct act BGM stems**, pre-impact `-27 to -40 dB` vacuum pockets (`>= 10` pauses, max `>= 0.45 s`), `2.4–4.5/min` `40–90 Hz` sub-bass impacts (vs V6 `1.0`), `-28 to -34 dB` diegetic ambience beds, act-directed expressive TTS prosody (with `130–145` thriller vs `175–195` sprint WPM swings!), and **`12–18` EQ-matched English micro-soundbites (`3–7 s` cap; unmute/sub cold-open drama)**.
2. **Fix Pacing Velocity & Climax/Outro Collapse (`benchmark_compare.py` 16 gates):** Raise cold open `19 → >=22`, `hook2` `16 → >=20`, body `12.6 → >=16` (kill **`10.5/min`** valleys at `04–06m` & `08–10m` incl. **`39.5 s` algae pond** and **`22.6 s` Ending split**!), median ASL `3.40 → <=2.30 s`, **`outro 60s` `11 → >=20–26`**, and **eliminate duplicate bottom-center dark uppercase caption bars (`25/40` V6 frames)**.
3. **Kill "Screensaver Treadmill" Motion (`mot_med 0.1202 → 0.025–0.075`) & Headline Clipping:** Keep press cards/charts rock-steady (`1.00→1.02` max, `>= 8%` safe margins) — fixes **6 clipped V6 headlines** (`0:34, 0:38, 0:48, 03:16, 06:47, 10:17`)! Enlarge `1:00–1:12` phone proof to `75%` height + bright blurred backdrop + legible lockscreen DMs; make `0:28` IMF press card 3-state highlighted; sync spoken `"100×"` verbatim to the stamp.
4. **Purge Lingering Bad/Duplicate V6 Assets & Expand `test_12` Whole-Film:** Retire `macOS HTML-server popup` (`0:14`/`02:53`), `240p Will Smith` (`01:43`), `"David Duniway"` Titanic collage (`08:20`), tractor `"Heaven"` (`13:24`), raw `news nine` (`0:40`) & Trump `POTUS` (`11:27`) chyrons, sunny bridge (`0:52`), satellite (`13:47`), mosque (`14:34`), cooling tower `50×` (`12:14`), cloned wireframe dome (`09:07`/`09:30`), dark Keynote slides (`14:58, 15:44, 16:08`), and Wall Street (`3–4×`) / office-ladies (`15:21` & `16:31`) duplicates. Extend `test_12` to `Ai2027PilotV4.tsx` + all shared scenes.
5. **Pre-Push Full-Grid QA + YouTube Studio Feedback Loop:** Always generate and visually read a 40-frame `body_overview_grid.jpg` + 24-frame `cold_open_1s_burst.jpg` before pushing (20 spot frames missed 10+ V6 defects!). Once published, log CTR, Swipe Ratio, AVD, and drop-point timestamps here.

---

## Version History & Verified Scorecards

### `Ai2027Doc` V6 Full — `1bba79d` (Run `52184339982`, 2026-12-28)
- **Output:** `E:\documentry\Ai2027Doc_v6_final.mp4` (`947.4 MB`, `1920x1080 @ 60 fps`, `61,132` frames, `1018.87s`, AAC `48 kHz` stereo `1018.85s` — `13 ms` A/V sync; `14/14` GitHub Actions jobs `completed/success`; download `40m 17s` via NoRedirect Azure Blob URL).
- **Automated Checks:** `audit_v5.py PASSED` (`0` rejected clips, `0` banned chart patterns, **`0` static `.jpg` B-roll cuts/cutaways/backdrops across Acts 2–6**, `4/4` multi-stage cutaway engines active), `tsc=0`, `eslint=0`, `test_pipeline.py=13/13 OK`.
- **Major Upgrades Over V5 (`fb10c82`):**
  1. **Zero still-image B-roll:** Replaced all **44 still-image beats (75 `.jpg` refs)** in Acts 2–6 with **42 newly fetched, visually 3-frame-verified, watermark-free, caption-free 720p CFR-30 real MP4 clips** (`61.8 MB`) + clean existing verified footage (`.jpg` strictly restricted to `<MapFlyover2D>` map textures, speaker portraits on press cards, and paper-grain overlays).
  2. **Sentence-literal voice-to-video fixes:** Ejected 16 mismatched/low-res/watermarked clips into `rejected_media.md` (cargo dock `night_aerial_city.mp4`, orange-couch `office_collab_india.mp4`, adults-by-clock `classroom_students.mp4`, Kolkata `stanford_lecture_hall.mp4`, St. Lucia `math_symposium.mp4`, Istanbul ship `istanbul_skyline_timelapse.mp4`, Philippine podium `stock_exchange_floor.mp4`, Arch/Gentoo terminals, hoodie `piano_keys.mp4`, Arduino `robotic_arm.mp4`, `v6_empty_office.mp4` repeating text watermark, Adobe Stock `v6_datacenter_clean2.mp4`, `pond5` substation, VR fisheye protest, etc.). Replaced with real **Anthropic Claude computer-use**, **OpenAI Operator**, **Tsensei robotic hands playing Casio piano**, **ASML 3D EUV lithography**, **Intel cleanroom**, **Boston Dynamics Atlas**, **Amazon AI supercomputer**, **Wall Street/Manhattan aerials & Nasdaq board**, **NY Fed**, **Stanford/UCLA/library**, **Beijing CBD**, **US Capitol**, **real side-by-side deepfake demo**, **pure water-lily pond drone**, and **newsroom/grocery/boardroom**.
  3. **Broadcast Chart & Motion-Graphics Overhaul:** Replaced flat V5 charts with **Epoch AI / Our World in Data** light-paper METR scatter + whisker error bars (`98→89 DAYS`), live-pen hatched ADP spline (`-19%`), **fixed IMF `0%` tick**, **Dhruv 16:24 split-screen Fact-Check audits** (highlighted archival paper LEFT + live matching MP4 footage w/ drawn `✗`/`✓` RIGHT), unboxed `PlaybookCard2D` strips, real robot-piano + **synced 59-key bottom piano roll**, Dhruv `12:10`-style `AI 01 → SILICON → TRAINING → AI 02` circuit schematic, clean `SANDBOX` radar perimeter + `LAB EVALUATION LOG`, and real ASML EUV `WATCH NEXT →` end-card.
  4. **Cinema 3D QA Gate:** Kept **`ComputeGrid3D`** (`a4_08`, `a4_10`, dark monolith network + glowing arcs + spinning `6×`/`50×` glass clock reticle — verified on `--gl=swangle`!). Caught `<EffectComposer>`/`PMREMGenerator` blank renders and **rejected 3 plastic-looking 3D drafts** (`RsiTurbine3D`, `ContainmentSphere3D`, `EuvMonolithScene` bg) during visual QA — swapped cleanly to real footage + minimalist schematics.
- **Visual Final Verification (Initial 20-Spot Check vs. Full 40-Frame Forensic Audit):** Initial 20 spot frames passed cleanly, **HOWEVER** the subsequent 11-video Dhruv forensic audit (`E:\documentry\_dhruv_10_study\packs\V6\`, 40-frame body grid + 24-frame 1s cold-open burst + full MP3 listening + `benchmark_compare.py`) caught serious hidden defects that 20 spot frames missed:
  - **Audio:** `LRA = 2.0 LU` (brickwalled single synth loop vs Dhruv 2026 `4.3–5.8 LU`), `0.26 s` longest pause, `1.0/min` bass impacts (vs `2.4`), flat TTS rolling past `"Neither exists"`, muted Tamil drama (`1:14`), boomy un-EQ'd Georgieva clip.
  - **Pacing:** `cold = 19`, `hook2 = 16`, `body = 12.6` (`10.5/min` valleys at `04–06m` & `08–10m`), `outro 60s = 11` (vs `R01 = 26`), `ASL med = 3.40 s` (vs `1.73–2.16 s`), **`39.5 s` algae pond (`05:29–06:09`)**, **`22.6 s` Ending split (`09:39–10:01`)**.
  - **Visual / Framing / Recycling:** `mot_med = 0.1202` (2.5× churn) slicing **6 headlines** (`0:34, 0:38, 0:48, 03:16, 06:47, 10:17`); `25/40` frames wearing duplicate dark bottom caption bar; HTML-server dialog (`0:14`/`02:53`), `240p` Will Smith (`01:43`), Titanic `"David Duniway"` (`08:20`), tractor `"Heaven"` (`13:24`), raw `news nine` (`0:40`) & Trump `POTUS` (`11:27`) chyrons, cloned dome (`09:07`/`09:30`), Wall Street (`3–4×`) & office-ladies (`15:21`/`16:31`) repeats, orphaned `100×` stamp.
- **User Post-Delivery Verdict:** *"resent video is not even close to his in any case"* — **100% validated mathematically by `benchmark_compare.py` (`V6` scores `2/16 = 12.5%`, failing `14/16` Dhruv 2026 gates vs. `R01` passing `15/16 = 93.8%`).**
- **YouTube Studio Metrics:** *Pending publish — paste CTR, AVD, and drop-point timestamps here after uploading.*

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
