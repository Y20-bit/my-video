# Caught Santa — 38.33s Single-Take Looping Animated Short (1150 frames @ 30 fps)

## Core Rules Enforced
- **Zero on-screen text**: No subtitles, captions, digits, letters, or logos anywhere in 3D geometry, textures, or 2D SVG overlays.
- **No deadspace / pauses**: Voiceover sped to `1.09x` with pitch preserved (`atempo=1.09`), dead gaps trimmed to crisp rhythmic breaths (`6 ms` clause, `12 ms` sentence).
- **Camera**: Never frozen (`frozen >= 4f == 0`). Smooth 3D travel between Living Room A (`x=0`), Snowy Rooftop (`x=12..18, y=5.5`), Starry Aurora Flight (`x=18..54`), North Pole Workshop (`x=58`), and Loop Living Room B (`x=96`). **Hard cuts ONLY for the 2 punchlines** (`That's a mistake.` @ `f98`, `You run Christmas now.` @ `f943`).
- **Seamless Loop**: All ambient phases (snow, fireplace flicker, tree lights, breath vapor) repeat over `TOTAL_FRAMES = 1150`. Room B (`x=96`) duplicates Room A (`x=0`) geometry & dim midnight lighting; at `f=1149`, Hero-now-Santa & TinyKid occupy the exact relative coordinates/poses/poses of Santa & HeroKid at `f=0`.

## Beat & Shot Sheet

| Beat | Time (s) | Frame | Script Line | Camera & 3D Action | Hard Cut |
|---|---:|---:|---|---|---|
| `hookCaught` | 0.00 | 0 | "If you catch Santa eating your cookies," | Dim night Living Room A (`x=0`). Wide orbit around coffee table toward Santa caught mid-bite with milk & cookie while Kid peeks from hallway doorway. | No |
| `runBack` | 1.86 | 56 | "most people run back to bed." | Camera arcs past Kid starting to retreat up stairs toward hallway shadows. | No |
| `mistakeCut` | 3.26 | 98 | "That's a mistake." | **PUNCHLINE HARD CUT #1** — tight dramatic angle across milk glass onto Santa's panicked face. | **YES** |
| `holdMilk` | 4.34 | 130 | "You see, he's already holding the milk." | Milk sloshes in Santa's tilted glass; chocolate-chip cookie crumbles slightly; Santa blinks fast. | No |
| `threeSteps` | 6.38 | 191 | "There are three important steps." | Camera sweeps past table to Kid holding 3 scheming fingers (non-text visual cue). | No |
| `flipLights` | 7.96 | 239 | "First, flip on the lights," | Camera tracks Kid slapping the wall toggle UP (`f=254`); lighting snaps into bright warm golden room glow! | No |
| `dropKnees` | 9.27 | 278 | "drop to your knees and cry," | Wide two-shot as Kid slides onto wool rug with cushioned spring squash, clasping hands. | No |
| `dadCry` | 10.66 | 320 | "'Dad, you finally came back.'" | Kid unleashes dramatic parabolic tear arcs & quivering lip toward towering Santa. | No |
| `watchPanic` | 12.39 | 372 | "Watch him panic." | Early reaction (`-2f`): Santa's eyes saucer wide, jaw drops, ballistic sweat bead launches. | No |
| `breakHeart` | 13.43 | 403 | "He's too nice to break your heart twice." | Santa sets milk gently onto coffee table and rushes sympathetically around to comfort Kid. | No |
| `sitCouch` | 15.14 | 454 | "Make him sit on the couch and apologize for missing six birthdays." | Santa flops onto plush Poly Haven sofa (`f=460`, cushion bounce!), apologizing beside a 6-candle cake (zero digits). | No |
| `step2Sweat` | 18.35 | 550 | "Second, while he's sweating," | Close-orbit on drenched sweating Santa dabbing brow while Kid sneaks off behind sofa. | No |
| `sneakRoof` | 19.75 | 592 | "sneak onto the roof and hand Rudolph one single carrot." | Camera glides continuously through tall open French balcony doors onto snowy roof (`x=14, y=5.5`) overlooking winter pines! Kid holds out gleaming orange carrot to tethered Rudolph. | No |
| `unpaidReindeer` | 22.86 | 686 | "That reindeer has worked unpaid overtime for 200 years." | Orbit around weary dark-circled Rudolph breathing frosty vapor plumes beside ornate sleigh. | No |
| `betraySanta` | 26.05 | 781 | "He'll betray Santa in two seconds." | Chomp! Rudolph snaps carrot, glowing HDR red nose flares, antlers spring up, hands reins to Kid & grins. | No |
| `stealSleigh` | 27.80 | 834 | "Third, steal the sleigh," | Kid hops into velvet sleigh seat & cracks reins; sleigh skis lift off roof with snow roostertail! | No |
| `flyNorthPole` | 29.15 | 874 | "fly to the North Pole and lock the front door." | Sweeping flight (`x=18..58`) under rippling emerald-violet Aurora Borealis into North Pole Candy-Cane Workshop; Hero in oversized Santa coat slams door & snaps giant brass padlock (`f=924`). | No |
| `runChristmas` | 31.43 | 943 | "You run Christmas now." | **PUNCHLINE HARD CUT #2** — Hero Kid lounging on golden North Pole Santa throne surrounded by gift crates & festive glow. | **YES** |
| `nextDec` | 32.75 | 982 | "Until next December," | Camera travels smoothly out frosted workshop archway through swirling snow tunnel into Loop Kitchen/Living Room B (`x=96`). | No |
| `grabMilk` | 33.74 | 1012 | "when you grab a glass of milk in some kid's kitchen" | Hero (now wearing full Santa coat & beard!) reaches behind Room B table grabbing milk glass & cookie. | No |
| `tinyDad` | 35.82 | 1075 | "and hear a tiny voice whisper, 'Dad?' Because." | Tiny pajama Kid peeks in Room B hallway doorframe (`f=1119`); Santa freezes mid-bite; camera glides seamlessly into Room B start framing (`f=1149 -> f=0`). | No |

## Target Foley Budget (SFX RMS = 80.0% ± 0.5% Active Voice RMS)
- Foley clips sourced from `E:\New folder\New folder`: sleigh bells (`344 Audio - Christmas Vol. 1`), fireplace crackling (`Ivo Vicic - Campfire`), chimney/rooftop wind (`InMotionAudio - Chimney Wind`), comic splats/boings/crunches (`Cinematic Sound Design - Cartoon`), heavy lock bolt/padlock (`Epic Stock Media - HD Lock`), deep punchline drops (`344 Audio - Bass Drops`), soft chime/glissando sparkles.
- Score: Original whimsical festive pizzicato + celesta + upright bass + subtle sleigh-bell groove in F major, ducked smoothly to ~24% under dialogue and swelling to ~58% on breaths/transitions.
