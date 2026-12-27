# Rejected & Restricted Media Registry

Never place assets listed below into new documentary scenes without re-cutting/cleaning **and** visually re-verifying via `read_file`.

| Asset Path | Issue Found | Status / Approved Workaround |
| :--- | :--- | :--- |
| `ai2027/video/innovation_desk.mp4` | Baked-in `"1999"` retro web-player bar at bottom | **REJECT** — replaced with `office_collab_india.mp4` |
| `ai2027/video/earth_night_lights.mp4` | Baked-in blue NASA caption bar at `t=0..1s+` | **REJECT** — replaced with `night_aerial_city.mp4` / `server_room_racks.jpg` |
| `ai2027/video/protest_washington.mp4` | Baked-in VOA `"JANUARY 20, 2017"` lower-third captions | **REJECT** — replaced with `protest_photo.jpg` / `nyse_entrance.jpg` |
| `ai2027/video/code_conference.mp4` | First `~1s` is a dark Gentoo rsync terminal (`2019`, `mean=0.025`) | **RESTRICT** — never use as opening cut of a beat; start late or cut after `programmers_coding.jpg` |
| `ai2027/video/power_station_night.mp4` | Very dark sky (`local_contrast=0.0145` raw) | **RESTRICT** — apply `brightness >= 1.50` and avoid right after `crimson-wipe` without brighter lead-in |
| `ai2027/video/flow_a1_07_scooter.mp4` | True `9:16` vertical (`720x1280`) | **RESTRICT** — never `object-fit: cover` directly in `16:9`; use `verticalFrame` or `960x1080` split half |
| `ai2027/video/flow_a1_08_phone_dinner.mp4` | True `9:16` vertical (`720x1280`) | **RESTRICT** — never `object-fit: cover` directly in `16:9`; use `verticalFrame` or `VerticalPhoneReelV4` |
| `ai2027/video/flow_a1_09_drama_arguing.mp4` | Unsplit parent clip of `09a` & `09b` | **EXCLUDE** — use `flow_a1_09a_drama_wide.mp4` & `flow_a1_09b_drama_closeup.mp4` |
| `ai2027/video/ever_moving_city.mp4` | Excluded by `test_12` stock-reuse guard | **REJECT** |
| `ai2027/video/office_workspace.mp4` | Excluded by `test_12` stock-reuse guard | **REJECT** |
| `ai2027/video/supercomputer_sim.mp4` | Excluded by `test_12` stock-reuse guard | **REJECT** |
| Early `kristalina_portrait.jpg` extract | Closed eyes + News9 bar | **FIXED** — current `t=2.6s` crop (`512x512`) is clean |
| Raw `raw_drama_audio.mp3` / `raw_scooter_audio.mp3` | Non-English audio | **REJECT** for English-audience mixes |

*(19 other unverified unused MP4s sit in `public/ai2027/video/` outside the 65-clip verified list — never pull them into a video without first visually inspecting a frame strip and updating `media_manifest.json`.)*
