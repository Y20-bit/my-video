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
| `ai2027/video/classroom_students.mp4` | 3 adults talking in front of a clock window (NOT students studying in class) | **REJECT (V6)** — replaced with `v6_students_study.mp4`, `v6_highschool_study.mp4`, `v6_kids_classroom_clean.mp4` |
| `ai2027/video/office_collab_india.mp4` | Two women talking by orange wall panels / lanyard interview (mismatches work/automation) | **REJECT (V6)** — replaced with `v6_office_team_4k.mp4`, `v6_office_diverse.mp4`, `v6_office_dev_4k.mp4` |
| `ai2027/video/night_aerial_city.mp4` | Dark cargo container port dock (`norfolkline`), NOT city/job market | **REJECT (V6)** — replaced with `v6_wallst_aerial.mp4`, `v6_citadel_clean.mp4` |
| `ai2027/video/stanford_lecture_hall.mp4` | Empty Bengali Wikipedia Kolkata 2015 auditorium (NOT Stanford) | **REJECT (V6)** — replaced with `v6_stanford_campus.mp4`, `v6_ucla_campus.mp4` |
| `ai2027/video/math_symposium.mp4` | Saint Lucia folding-chair hall banner (NOT Wharton/Stanford math) | **REJECT (V6)** — replaced with `v6_university_library.mp4`, `v6_students_study.mp4` |
| `ai2027/video/istanbul_skyline_timelapse.mp4` | Bosphorus ship used under US/global tech monopolies | **REJECT (V6)** — replaced with `v6_citadel_clean.mp4`, `v6_wallst_walk.mp4` |
| `ai2027/video/stock_exchange_floor.mp4` | 2015 Philippine speaker at podium (NOT NYSE/Wall Street) | **REJECT (V6)** — replaced with `v6_stock_nasdaq_board.mp4`, `v6_stock_market_ui.mp4` |
| `ai2027/video/developer_workspace.mp4` | Arch Linux `sudo pacman -Syu` terminal text | **REJECT (V6)** — replaced with `v6_claude_coding.mp4`, `v6_claude_screen2.mp4`, `v6_programmers_typing.mp4` |
| `ai2027/video/robotic_arm.mp4` | Crude tiny white Arduino claw (mismatches dexterous robot piano) | **REJECT (V6)** — replaced with `v6_robot_piano_demo.mp4`, `v6_boston_atlas.mp4` |
| `ai2027/video/piano_keys.mp4` | Human hands in grey hoodie (narrator describes a robot) | **REJECT (V6)** — replaced with `v6_robot_piano_demo.mp4` |
| `ai2027/video/datacenter_power_tour.mp4` | YouTuber talking + Piller Powerbridge slide | **REJECT (V6)** |
| `ai2027/video/datacenter_racks_deep.mp4` | Man talking beside diesel fuel tank | **REJECT (V6)** |
| `ai2027/video/financial_briefing.mp4` | Lower-third `"Reporting: Alicia D. McClelland"` | **REJECT (V6)** |
| `ai2027/video/living_room_home.mp4` | Istanbul tramway street with logo (NOT living room) | **REJECT (V6)** |
| `ai2027/video/office_meeting_team.mp4` | Grainy 2012 projector slide | **REJECT (V6)** |
| `ai2027/video/vscode_ai_agent.mp4` | White API Keys browser screen | **REJECT (V6)** — replaced with `v6_claude_coding.mp4`, `v6_openai_operator.mp4` |
| `ai2027/video/v6_empty_office.mp4` | Baked-in repeating text watermark `"Stock footage. Download this video from the link below."` (caught on V6 `f15772` QA still) | **REJECT (V6)** — deleted & replaced with `v6_office_team_4k.mp4` / `airport_crowd.mp4` |

*(19 other unverified unused MP4s sit in `public/ai2027/video/` outside the 65-clip verified list — never pull them into a video without first visually inspecting a frame strip and updating `media_manifest.json`.)*
