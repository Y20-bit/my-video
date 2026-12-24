// Frame-locked timeline from suez-short/voice/segments.json (30 fps, 60.0 s = 1800 frames).
// Mirrors Nitish Rajput's #1 Official Short pacing (China Warns Nepal Floods, 50.3M views):
// - Zero-fluff top-banner hook (0–4.5s)
// - Continuous 3D flight with 1 single whip-swoop cut (~16.1s, matching reference's 14.3s cut)
// - 3D cutaway labels (#0B74E8 blue pills + leader lines)
// - 3D rising data-viz cube ($400M/hr -> $9.6B/day) + side-by-side Eiffel Tower analogy
// - Rescue cutaway (30,000 m3 sand, 14 tugboats, +46 cm Worm Moon spring tide)
// - Seamless dive-loop back to the sunlit canal village

export const FPS = 30;
export const TOTAL_FRAMES = 1800;

export const F = {
  // Segment 0 — Hook: "Sirf ek jahaaz ne chheh din mein..." (0.20s – 4.77s)
  hookStart: 0,
  bannerOutStart: 124,
  bannerOutEnd: 142,
  hookEnd: 145,

  // Segment 1 — Storm & Bank Effect (4.99s – 16.10s)
  stormBeat: 150,
  dim400m: 255,       // "400 meter" (8.50s)
  everGiven: 295,     // "Ever Given" (9.82s)
  windHit: 356,       // "74 km/h sandstorm" (11.86s)
  sternPush: 435,     // "side se dhakel diya" (14.50s)

  // Single whip-swoop cut right at bow grounding impact!
  whipCut: 484,       // 16.13s (matches reference's single 14.33s cut!)

  // Segment 2 — Wedged Cutaway (16.30s – 24.81s)
  bowDug: 505,        // "agla hissa ret aur mitti..." (16.83s)
  sandBankPill: 523,  // "ret aur mitti" (17.43s)
  sternStuck: 602,    // "pichhla hissa doosre kinaare..." (20.06s)
  canalLocked: 678,   // "200 meter ki poori neher lock" (22.60s)

  // Segment 3 — Scale Queue, 3D Data Cube & Eiffel Analogy (25.03s – 37.72s)
  ships370: 754,      // "kareeb 370 jahaaz" (25.13s)
  cubeStart: 851,     // "har ghante 400 million" (28.35s)
  cubeGrow: 912,      // "har din 9.6 billion" (30.40s)
  cubeEnd: 1002,      // 33.40s
  eiffelStart: 1020,  // "ye jahaaz Paris ke Eiffel Tower se..." (34.00s)
  eiffelPeak: 1068,   // "70 meter ooncha" (35.60s)
  eiffelEnd: 1138,

  // Segment 4 — Rescue Cutaway (37.96s – 49.70s)
  rescueStart: 1139,  // "tees hazaar cubic meter ret" (37.96s)
  tugPull: 1223,      // "chaudah tugboats" (40.75s)
  tideStart: 1320,    // transition to moon/tide
  moonReveal: 1359,   // "purnima ka high tide" (45.31s)
  tide46cm: 1425,     // "46 centimeter oopar" (47.50s)

  // Segment 5 — Break-Free Payoff & Loop Dive (49.92s – 60.00s)
  breakFree: 1498,    // "chheh din baad jahaaz bahar nikla" (49.92s)
  tradeFlow: 1574,    // "global trade phir chala" (52.46s)
  wideLesson: 1625,   // "ek patle raaste ne..." (54.17s)
  loopDive: 1732,     // 57.73s -> swoop back to frame 0 canal village
} as const;

export const clamp01 = (u: number): number => Math.max(0, Math.min(1, u));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeInOut = (u: number): number => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};
export const smoother = (u: number): number => {
  const x = clamp01(u);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeOutBack = (u: number): number => {
  const x = clamp01(u);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const seg = (f: number, a: number, b: number): number =>
  clamp01((f - a) / Math.max(1e-5, b - a));
