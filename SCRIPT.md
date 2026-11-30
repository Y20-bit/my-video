# SkinnyHouseShort – Script & Production Notes

## True Story Source
- The Skinny House (Boston, MA) built ~1874 at 44.5 Chestnut Ave, South Boston
- Width: 10.4 ft (3.2 m), 4 stories, still standing
- Recently sold for $1,000,000+
- Brothers' inheritance dispute: one brother went to Civil War (1861–65), greedy brother built a large mansion on the shared plot leaving a 10-ft strip
- The soldier returned and built the spite house to block his brother's sunlight and view

## Narration Script (~60 words, ~3.7 wps, ~63 s)
"A man got so mad at his brother that he built a ten-foot-wide house just to ruin his view forever.
You see, back in the 1860s, two brothers inherited a small piece of land in Boston.
While one brother left to fight in the Civil War, the greedy brother stayed home and built a massive mansion
covering almost the entire yard — leaving his sibling just a tiny, useless strip of dirt.
When the soldier finally came back, his brother laughed and told him there was barely enough room left for a shed.
He didn't yell. He didn't sue. He just started building.
Brick by brick, he squeezed a razor-thin, four-story house right in front of his brother's biggest windows —
completely blocking his sunlight and fresh air for good.
Believe it or not, that exact skinny house is still standing in Boston today —
and it recently sold for over a million dollars.
Be honest, would you have been this petty too? Because,"

## Beat Map (approx)
| Beat | Approx Time | Scene |
|------|------------|-------|
| Hook | 0–4s | Brothers side by side, greedy smirk vs soldier determined face |
| Setting 1860s | 4–10s | Boston street wide shot, day |
| Civil War departure | 10–16s | Soldier marching side view |
| Mansion construction | 16–26s | Greedy brother building mansion, shadow cast |
| Soldier returns | 26–34s | Soldier walks back, greedy laughs |
| Revenge building | 34–50s | Skinny house rises brick by brick, shadow falls on mansion windows |
| Finale golden | 50–63s | Golden hour, skinny house standing, "$1M+ SOLD" sign |

## Audio Files
- Voice: `public/skinnyhouse-voice.mp3` → cleaned to `public/skinnyhouse/voice.wav` (48 kHz)
- Words: `public/skinnyhouse/words.json`
- Mix: `public/skinnyhouse/mix.wav` (48 kHz, music+3dB, SFX-6dB, voice unchanged)

## Composition
- ID: SkinnyHouseShort
- 1080×1920, 30 fps, ~63 s = 1890 frames
- Two zones: "boston" (day, golden)
- Final export: 1440×2560 (--scale 1.3333)

## Look
- Full crash pipeline: ink → lens pre → lens main → bloom → NEUTRAL → grade (MSAA 4)
- Day: az 75 / el 48, sky #3e7fd2→#b8d0ec
- Golden: az 6 / el 7 (backlit), sky #ffc47c→#8a6f8a
- Zero captions, zero film grain
- Characters: Greedy Brother (plum jacket, wide grin), Soldier Brother (blue-grey coat, determined/petty smirk)
