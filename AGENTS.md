# Documentary Video Workspace Rules

## Creative Format, Audience & Quality Bar
- **Faceless documentaries (no A-roll):** Combine moving MP4 cinema, archival photos, FT/Vox print-editorial 2D charts, 2.5D multi-plane parallax, **and cinema-grade 3D whenever it genuinely elevates the shot**.
- **3D rule = quality, not a ban:** Never ship *cheap, flat, low-poly, or toy/cartoon* 3D primitives for serious documentaries (`cartoon-3d-short` is a separate vertical style). High-craft 3D (*Lemmino / Fern / MagnatesMedia / Johnny Harris / Nitish Rajput* level — extruded terrain/route maps, photorealistic hardware cutaways, volumetric lighting/shadows, depth-of-field, smooth curved camera flythroughs) **is encouraged**. If any 3D frame looks plastic or cheap on contact-sheet QA, upgrade its materials/lighting/post-FX or swap it for real footage or 2.5D.
- **English-speaking audience:** Keep narration, mixed audio, press cards, YouTube comments, DM popups, and on-screen copy in natural global English. Never mix raw non-English dialogue (e.g., Hindi drama/reel audio) into `mix.wav`.
- **Distinct identity:** Differentiate via movie-grade faceless cinema, neutral evidence-backed storytelling, and cohesive signature pacing — never generic repost/meme-page aesthetics.

## Pro Editorial Charts & Clean Full-Bleed Framing
- **Matte print-editorial charts (replaces AI-box dashboards):** Build charts on warm archival paper (`#F4EFE6` / `#FAF7F2`, crisp ink `#14161A`) or matte charcoal (`#111317`, `#F5F2EB`) with subtle `2–4%` paper/film grain, `1 px` hairline horizontal rules, zero-baseline ticks, **1 accent color** (90% muted ink/gray), direct curve annotations, editorial serif takeaway headline (*FT* rule: state *what happened*), and a clean `Source:` footnote.
- **BANNED chart patterns:** Rounded glowing dark-navy glass cards, neon `box-shadow` glows, diagonal plastic shine sweeps (`sweepPct`), thick rounded gradient pills, and **invented/arbitrary progress-bar widths** (use honest journalistic `✓ / ✗` ledger tables with exact values/dates instead).
- **Clean full-bleed B-roll:** Default ~80–90% of B-roll to full-bleed `1920x1080` with `headlineVariant="hidden"` (no dark lower-third boxes repeating narration). Reserve text for bare `1–3` word stamps, minimalist serif chapter intertitles, or ~80–90%-frame authentic light/dark press cards with word-synced yellow highlights.
- **Edge-to-edge climax stages & maps:** Climax splits (`DAY 28`, `ENDING 1 | ENDING 2`, `HEAVEN | HELL`) go full-bleed with subtle Ken Burns motion — zero dashboard sidebars or corner-trapped clips. Route maps zoom smoothly into Point A, track along the route to Point B, then settle on the overview.

## Zero-Boredom Retention & Pacing Law
- **Target `2.5–4.0 s` average shot length; zero static holds `> 5.0 s`.** Every `8–14 s` chart, press card, playbook card, or metaphor beat **must** break internally into `3–4` dynamic visual states (e.g., *full-bleed footage → chart Curve A zoom → Curve B whip-pan/highlight → real proof cutaway → serif stamp*).
- **Continuous pattern interrupts:** Use J-cuts/L-cuts, `10–15%` punch-in framing jumps, frame-locked micro-foley/whooshes/risers/impacts, `~30–60 s` micro-soundbite texture, and music mood resets per act.
- **Retention architecture (serve viewers + platform, no upload-time myths, no unnecessary off-platform redirects):**
  - **Long-form:** Pair a high-curiosity **Title + Thumbnail packaging hook** ("Power Transfer" from concrete human stakes into deep substance) with a `0:00–0:30` logo-free cold open, `0–15 s` click-promise payoff, hard black reset after the hook, and **forward-teases / escalating open loops every `~2 min`**.
  - **Shorts (`40–45 s`):** `Hook (3–5 s) → 3-beat compressed Base (~35 s, curiosity re-spike at ~15 s) → CTA (3–5 s)`. Cut every filler word (compress 3 lines into 1).

## Continuous Self-Learning Loop
- **Before starting any new documentary, Short, or V+1 upgrade:** Load the `faceless-documentary` skill and read `.agents/skills/faceless-documentary/references/quality_ledger.md` and `rejected_media.md`. Commit to `>= 3` concrete quality/retention targets that beat the previous video's scorecard.
- **Never reuse assets listed in `rejected_media.md`** unless re-cut/cleaned and visually re-verified.
- **After every render, user critique, OR YouTube Studio analytics drop:** Append scorecard metrics (technical + CTR/Swipe/AVD/drop-point timestamps), root cause, fix, and updated next-video targets to `quality_ledger.md`. Promote repeated or high-severity defects into automated checks in `scripts/doc_pipeline/test_pipeline.py` (or this file).

## Media Hygiene, Rendering & Safety
- **No static JPGs inside phone mockups:** Use moving video clips inside phone frames.
- **Never `object-fit: cover` crop `9:16` vertical clips directly into `16:9`:** Use blurred darkened fill + centered uncropped `9:16` (`verticalFrame` in `FullBleedVideoShot`).
- **No baked-in text/UI:** Reject clips/portraits with third-party captions, news tickers, watermarks, closed eyes, dark terminal intros, or fake player bars — always inspect stills visually via `read_file`.
- **Zero non-callback B-roll repeats:** Keep clips strictly unique within an act (cross-act thematic callbacks only where intentional, respecting `test_12` guards in `acts/*.tsx`).
- **No full local Remotion video renders:** Render final `1920x1080 @ 60 fps` videos on GitHub Actions (`.github/workflows/render-1080p.yml`); keep local Remotion strictly to `--scale 0.5` stills/contact sheets.
- **Download large final MP4s to `E:\documentry\`** (not `C:\`).
- **Git & pipeline hygiene:** Stage explicit paths only (never `git add -A`, preserving untracked files checked by `test_04`). Never echo, store, or commit tokens/passwords; use `git credential fill` transiently and never forward `Authorization` headers to Azure Blob redirects. Keep `.github/workflows/render-1080p.yml` compatible with `test_07` and the 5 `<MapFlyover2D` beat IDs in `acts/*.tsx` for `test_11`.
- **Anti-bot & access controls:** Stop immediately and report if any stock site or generator triggers a CAPTCHA, Cloudflare challenge, or unusual-activity warning. Never bypass or auto-retry blocked submissions.
- **Windows PowerShell 5.1:** Chain commands with `;` and check `$LASTEXITCODE` (never `&&`/`||`).
