# Documentary Production Quality & Retention Ledger

Read **before** every new documentary, Short, or V+1 remake. Update **after** every render, user critique, or YouTube Studio analytics review.

## Benchmark Targets (YouTube + Editorial Craft)
- **Long-form:** CTR `6–10%` (new/small channel) or `5%+` (`50k+` views); `0:00–0:30` logo-free cold open; forward-tease / open loop every `~2 min`; eliminate every repeatable drop-point in the retention graph.
- **Shorts (`40–45 s`):** Swipe / Stayed-to-Watch `>= 70–80%` (40 pts) + Avg % Viewed `>= 75–80%` (`<45 s`) or `>= 70%` (`60–90 s`) (40 pts) + Topic fit (20 pts) → target composite `>= 85/100`.
- **Pacing:** `2.5–4.0 s` ASL; **`0` single-template static holds `> 5.0 s`** without internal visual state cuts / proof cutaways.
- **Charts:** Zero AI-box rounded neon cards, zero `sweepPct` plastic sheen, zero invented progress bars — FT/Vox matte editorial styling + direct annotations + source footer + camera zoom/pan along data.
- **3D:** Cinema-grade only (volumetric lighting, PBR materials, depth-of-field, curved camera easing); never cheap/toy primitives.

## Open Next-Video Targets (Beat V7 `b4ed775` — Hit `16/16` + Zero B-Roll Fatigue!)
See [dhruv_10_forensic_bible.md](./dhruv_10_forensic_bible.md) & run `scripts/doc_pipeline/benchmark_compare.py` before every release!
1. **Hit `16/16 (100%)` on `benchmark_compare.py`:** Trim `active_density_pct` from `90.7% → 80–84%` (add `4–6` more brief breath pockets / quieter sparse-bed sections), calm `bass_impacts_per_min_5m` from `7.4 → 3.5–4.5/min` so impacts carry heavier weight, and preserve `>= -1.5 dBTP` WAV headroom so AAC never edges above `-1.0 dBTP`.
2. **Double Verified Unique Stock Pool (Kill `6–10×` Clip Reuse):** V7 used `79` unique verified clips across `194` video beats (`28` clips reused `>1×`, max `10×` for `v6_office_dev_4k.mp4`). Fetch `120+` fresh watermark-free 720p/1080p MP4s (e.g., lab evaluations, AI chip fabs, DC policy, cyberwarfare, students, offices) to bring `max reuse <= 2×` and extend `test_12` guards to new documentary compositions.
3. **Polish Bright-Room Stamps & Viral Meme Watermark:** Put subtle radial dark scrims behind bare amber stamps when composited over bright rooms (e.g., `05:49.9` `"1 NIGHT = 1 WEEK"` over `nasa_eng_team.mp4` white shirts). Replace `willsmith_2023.mp4` only if a clean un-watermarked high-res version is sourced (current viral meme carries baked faint `"shutterstock"` text across chest).
4. **Fix `ComputeGrid3D` Top Padding & Press-Card Progress:** Confirm top label breathing room inside `ComputeGrid3D` (`05:41.8`) and add distinct quote/highlight progression when splitting multi-beat press cards (`05:00–05:10`).
5. **YouTube Studio Feedback Loop:** Once published, log CTR, Swipe Ratio, AVD, and exact retention drop-point timestamps here.

---

## Version History & Verified Scorecards

### `Ai2027V7Doc` V7 Polished (Post-`a2b3e23` Cleanup) — `def241d` (Run `52583206806`, 2026-12-29)
- **Output:** `E:\documentry\Ai2027Doc_v7_polished_final.mp4` (`561.87 MB`, `561,873,111` bytes, `1920x1080 @ 60 fps`, exact `37,244` frames, `620.733 s` video / `620.737 s` AAC `48 kHz` stereo — **`3.7 ms` A/V sync**, `7.24 Mbps`; `14/14` GitHub Actions jobs `completed/success`; safe NoRedirect Azure Blob download in `6m 54s`).
- **`benchmark_compare.py` Scorecard on Final MP4 — `16/16 (100.0%)` (BEATS Dhruv Rathee `R01 = 15/16` and V7 `b4ed775 = 15/16`!):**
  - PASS (`16/16`): `cold_0_60_cuts=26` (`>=22`), `hook2=20.0` (`>=20.0`), `body=19.9` (`>=16.0`), `min_2m_bucket=19.0` (`>=14.0`), `outro_60s=23` (`>=20`), `ASL_mean=2.89s` (`<=3.35`), `ASL_med=2.3s` (`<=2.3`), `<=4s=83.6%` (`>=70.0`), `>8s=2.8%` (`<=9.0`), `mot_med=0.0382` (`[0.025, 0.075]`), `LUFS=-15.1` (`[-16.2, -13.8]`), `LRA=5.5 LU` (`>=4.5`), `TP=-2.1 dBTP` (`<=-1.0`, zero AAC clipping!), `active_density_pct=84.1%` (`[72.0, 86.0]`, down from `90.7%`), `longest_pause=1.2s` (`>=0.45`), `bass_impacts_5m=2.2/min` (`>=2.2`, down from `7.4`).
- **Cleanup Verified (`@cleanup`):** Removed `src/videos/ai2027v8/`, `public/ai2027v8/`, and `Ai2027V8Doc` from `src/Root.tsx`; removed Opus 5.6 / Astra additions from `SKILL.md` and `craft_playbook.md`. V6 `Ai2027Doc` and V7 `Ai2027V7Doc` intact.
- **Audio Verified (`@audio`, zero timeline shift):** Removed howling drone (`act5c_deep_noise.mp3`), removed `alarm_riser.wav` and excess `whoosh.wav` cues, fixed `sb_01_imf_warning` trailing cut-off (`6.08 s` inside same `6.12 s` splice). `mix_p1..3.flac` verified exact sample match (`29,795,401`).
- **Final MP4 Visual QA (`read_file` on extracted frames in `E:\documentry\_v7_work\v7_polished_final_qa\`):**
  - `01_v7_005_cleanroom.jpg`: Cleanroom satellite assembly (`solar_array_cleanroom.mp4`), zero CCTV `ID:001` watermark.
  - `02_1night_scrim.jpg`: Dark radial scrim behind `"1 NIGHT = 1 WEEK"` amber stamp reads razor-sharp over bright `nasa_eng_team.mp4`.
  - `03_v7_033.jpg` & `03_v7_034.jpg`: Clean Will Smith `2023 / 2026` split (`v8_willsmith_2023_crop.mp4`, no face blur).
  - `04_adp_chart.jpg`: Matte editorial FT-style paper chart, clean right-aligned `-19% · Ages 22–25 (AI-Exposed)` label.
  - `05_v7_138.jpg`: `ComputeGrid3D` top label padded cleanly (`MAR 2027 · 100,000+ AGENTS`) with dark translucent backdrop and amber accent rule.
- **Automated Checks:** `npx.cmd tsc --noEmit` (`TSC_EXIT=0`), `scripts/doc_pipeline/test_pipeline.py` (**13/13 OK**, `TEST_EXIT=0`).
- **Media Pool Note (`@media`):** Verified 11 unused clean local MP4s in `public/ai2027/video/`. External `yt-dlp` hit a bot-check gate (stopped per rules) and Wikimedia returned HTTP 429.
- **Status:** **DELIVERED (`E:\documentry\Ai2027Doc_v7_polished_final.mp4`, `16/16 = 100.0%`).** *YouTube Studio Metrics: pending publish.*

### `Ai2027V7Doc` V7 Full — `b4ed775` (Run `52309475756`, 2026-12-28)
- **Output:** `E:\documentry\Ai2027Doc_v7_final.mp4` (`539.94 MB`, `566,171,321` bytes, `1920x1080 @ 60 fps`, exact `37,244` frames, `620.73 s` video / `620.74 s` AAC `48 kHz` stereo — **`3.7 ms` A/V sync**, `7.30 Mbps`; `12/12` GitHub Actions jobs `completed/success`; safe NoRedirect Azure Blob download).
- **Script & Audio:** Built from user's own `9:40.6` (`580.60 s`) thriller narration MP3 (`uploaded_media_1798450657243.mp3`), `140` segs / `1,585` words aligned via `faster-whisper`, mixed across **8 real Kevin MacLeod stems**, `11` real SFX, **6 cropped/EQ-matched English soundbites** (`sb_02`, `sb_03`, `v7_sb_01_imf` chyron-free, `v7_sb_05_trump` chyron-free, `sb_04_sam_altman`, `sb_06_control_hearing`), and **8 dramatic `-90 dB` breath pockets** (max `0.99 s`).
- **`benchmark_compare.py` Scorecard — `15/16 (93.8%)` (TIES Dhruv Rathee `R01 = 15/16`, UP FROM V6 `2/16 = 12.5%`!):**
  - PASS: `cold_0_60_cuts=25` (V6 `19`), `hook2=20.0` (V6 `16`), `body=20.5` (V6 `12.6`), `min_2m_bucket=20.0` (V6 `10.5`), `outro_60s=23` (V6 `11`), `ASL_mean=2.85s`, `ASL_med=2.3s` (V6 `3.40s`), `<=4s=84.8%`, `>8s=2.3%`, `mot_med=0.0382` (V6 `0.1202`), `LUFS=-15.1`, `LRA=6.6 LU` (V6 `2.0 LU`), `TP=-1.0 dBTP`, `longest_pause=0.99s` (V6 `0.26s`), `bass_impacts_5m=7.4/min` (V6 `1.0/min`).
  - FAIL (`1/16`): `active_density_pct=90.7%` (target `72.0–86.0%`; continuous VO + bed ran slightly denser than Dhruv's `77.4–88.6%`).
- **Final MP4 Visual & Audio QA (`E:\documentry\_v7_work\v7_final_qa\`):**
  - Verified directly from final MP4: `cold_open_1s_burst.jpg` (24× 1s), `body_overview_grid.jpg` (40× full-length), `deep_spots_grid.jpg` (20× key beats), `hr_sb01_imf.jpg`, `hr_sb05_trump.jpg`, `hr_outro.jpg`, `hr_0549_meeting.jpg`, `hr_0724_fact1.jpg`, `hr_0859_wharton.jpg`, + 5 AAC audio excerpts (`qa_cold_30s.mp3`, `qa_outro_30s.mp3`, `qa_sb01_imf.mp3`, `qa_sb04_altman.mp3`, `qa_sb06_hearing.mp3`).
  - Spotless wins: `sb_01` IMF (`news nine` gone), `sb_05` Trump (`TEXT POTUS` gone), `Wharton` (`+48% / -17% / +127%`), `ADP` (`Ages 30–49` clean right-aligned), `IMF` (`31% / 46%`), `DAY 1`/`DAY 28`/`DAY 30` green lily pond, `FactCheck` split (`X MISS` / `✓ EXCEEDED`), `EUV` `$380M` exploded optics end-card, real moving **Will Smith eating spaghetti `2023 / split / 2026`**, zero duplicate bottom caption bars, dramatic cold-open vacuum drop & act-reset groove.
  - Honest known limitations for V8:
    1. `active_density_pct = 90.7%` (1/16 gate miss; WAV `TP -1.9 dBTP` edged to `-1.0 dBTP` post-AAC).
    2. **Stock clip reuse:** `79` unique clips across `194` video beats (`28` reused `>1×`, max `10×` on `v6_office_dev_4k.mp4`; `6×` on 11 others) to hit zero static JPGs + `20.5/min` pacing.
    3. `willsmith_2023.mp4` carries the faint baked `"shutterstock"` mark from the original viral meme clip itself.
    4. Bare amber `"1 NIGHT = 1 WEEK"` stamp mid-fade (`05:49.9`) reads dimly over bright `nasa_eng_team.mp4` shirts without a scrim.
- **YouTube Studio Metrics:** *Pending publish — paste CTR, AVD, and drop-point timestamps here after uploading.*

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
