import { easeInOut, F, lerp, seg, smoother } from "./timing";

export type V3 = [number, number, number];

export interface CalloutSpec {
  id: string;
  label: string;
  sublabel?: string;
  anchor: V3;
  offsetX: number; // px relative to projected anchor
  offsetY: number; // px relative to projected anchor
  opacity: number;
  variant?: "blue" | "gold" | "dark" | "red";
  scale?: number;
}

export interface SuezState {
  t: number;
  camPos: V3;
  camLook: V3;
  camFov: number;
  // Ship (1 unit = 10 m; canal spans x=[-10.25, +10.25], Z negative = North)
  shipPos: V3;
  shipYaw: number;   // radians; 0 = heading North (-Z), negative = turning East (+X)
  shipRoll: number;
  // Environment modes
  stormAmt: number;      // 0..1 sandstorm haze + wind ribbons + dust
  cutawayAmt: number;    // 0..1 East bank cutaway slab reveal
  greenArrowsAmt: number;// 0..1 stern kick flow arrows
  tugPullAmt: number;    // 0..1 14 tugboats + pull arrows + foam
  excavateAmt: number;   // 0..1 excavator digging & sand pile growth
  tideLevel: number;     // 0..1 water rise (+46 cm spring tide visually enhanced)
  moonAmt: number;       // 0..1 Worm Moon visibility & golden glow
  queueWake: number;     // 0..1 stranded ships resume moving on payoff
  // 3D Data Viz
  cubeAmt: number;       // 0..1 cube visible
  cubeScaleY: number;    // 0.35 ($400M/hr) -> 1.0 ($9.6B/day)
  eiffelAmt: number;     // 0..1 Eiffel Tower vs vertical Ever Given diorama
  // Overlays
  bannerOpacity: number;
  whipFlash: number;
  card400mOpacity: number;
  compareCardOpacity: number;
  cubeHeaderText: string;
  cubeSubText: string;
  callouts: CalloutSpec[];
}

function mixV3(a: V3, b: V3, t: number): V3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function pillFade(f: number, fIn: number, fOut: number, fade = 10): number {
  const a = seg(f, fIn, fIn + fade);
  const b = 1 - seg(f, fOut - fade, fOut);
  return Math.min(a, b);
}

// Wedged ship state (bow at East bank x=+10.4, stern near West bank x=-10.0)
// Ship length = 40.0u (400m), rotated yaw = -1.04 rad (-59.6°):
// Bow (+Z? No, bow is local -Z): dx = -sin(yaw)*(-20) = -20*sin(-1.04) = +17.2 (Wait! Let's check Three.js Y-rot!)
// In Three.js right-handed rotation around +Y:
// Local point (0, 0, -20) rotated by yaw around +Y becomes:
//   x' = -sin(yaw) * z = -sin(yaw) * (-20) = +20 * sin(yaw)  --> negative yaw puts bow at -X!
//   z' =  cos(yaw) * z = -20 * cos(yaw)
// Therefore POSITIVE yaw = +1.05 rad (+60.1 deg) puts:
//   BOW (0,0,-20) at (+17.3, 0, -10.0)  (Wait! With canal x in [-11.5, +11.5] half-width = 11.5u):
// Let's keep geometry true to scale: canal water width = 20.5u -> x in [-10.25, +10.25].
// A 40.0u ship tilted yaw = +0.56 rad (32.1 deg) gives half-span in X = 20 * sin(0.56) = 10.6u!
// Bow = (+10.6, 0, -16.9) [buried into East Bank at x=+10.25!]
// Stern = (-10.6, 0, +16.9) [wedged tight against West Bank at x=-10.25!]
// Exact true-to-life geometry: 400m ship diagonally locks a 205m canal at ~32° angle (real Ever Given was ~45° across ~220-260m surface banks)!
export const WEDGED_YAW = 0.62; // ~35.5° — half-span X = 20*sin(0.62) = 11.6u (deeply embedded bow & stern!)
export const BOW_WORLD: V3 = [11.6, 0.2, -16.3];
export const STERN_WORLD: V3 = [-11.6, 0.4, 16.3];

export function storyAt(frame: number): SuezState {
  const f = Math.max(0, Math.min(1800, frame));
  const t = f / 30;

  // --- Ship Motion ---
  let shipZ = 0;
  let shipX = 0;
  let shipYaw = 0;
  let shipRoll = 0;

  if (f < F.stormBeat) {
    // Hook: gliding majestically North in the canal far ahead
    shipZ = lerp(22, 10, seg(f, 0, F.stormBeat));
  } else if (f < F.windHit) {
    shipZ = lerp(10, 4, seg(f, F.stormBeat, F.windHit));
  } else if (f < F.whipCut) {
    // Sandstorm pushes ship East while stern swings West!
    const u = easeInOut(seg(f, F.windHit, F.whipCut));
    shipZ = lerp(4, 0, u);
    shipX = lerp(0, 0.2, u);
    shipYaw = lerp(0, WEDGED_YAW * 0.92, Math.pow(u, 1.35));
    shipRoll = Math.sin(u * Math.PI) * 0.085;
  } else if (f < F.breakFree) {
    // Wedged solid across canal! Tiny strain vibration during tug pull
    shipZ = 0;
    shipX = 0;
    const strain =
      f >= F.tugPull && f < F.breakFree
        ? Math.sin(f * 0.45) * 0.008 * seg(f, F.tugPull, F.tugPull + 30)
        : 0;
    const tideEase = seg(f, F.tide46cm, F.breakFree);
    shipYaw = lerp(WEDGED_YAW, WEDGED_YAW - 0.08, tideEase) + strain;
    shipRoll = Math.sin(f * 0.08) * 0.008;
  } else {
    // Payoff: floats free & glides North straight down the canal center!
    const u = easeInOut(seg(f, F.breakFree, F.breakFree + 145));
    const u2 = seg(f, F.breakFree + 145, 1800);
    shipYaw = lerp(WEDGED_YAW - 0.08, 0, easeInOut(seg(f, F.breakFree, F.breakFree + 95)));
    shipZ = lerp(0, -18, u) - u2 * 16;
    shipRoll = Math.sin(f * 0.09) * 0.012;
  }

  // --- Dynamic Environment States ---
  const stormAmt =
    seg(f, F.windHit - 45, F.windHit + 18) * (1 - seg(f, F.whipCut - 6, F.whipCut + 28));
  const cutawayAmt =
    f >= F.whipCut && f < F.ships370 + 18
      ? 1 - seg(f, F.ships370 - 8, F.ships370 + 18)
      : f >= F.rescueStart - 12 && f < F.breakFree + 22
        ? seg(f, F.rescueStart - 12, F.rescueStart + 18) * (1 - seg(f, F.breakFree - 4, F.breakFree + 22))
        : 0;

  const greenArrowsAmt =
    seg(f, F.windHit + 12, F.windHit + 35) * (1 - seg(f, F.whipCut + 4, F.whipCut + 22));

  const excavateAmt =
    seg(f, F.rescueStart - 6, F.rescueStart + 15) * (1 - seg(f, F.breakFree - 4, F.breakFree + 28));
  const tugPullAmt =
    seg(f, F.tugPull - 10, F.tugPull + 16) * (1 - seg(f, F.breakFree + 15, F.breakFree + 60));

  const tideLevel =
    seg(f, F.moonReveal - 8, F.tide46cm + 30) * (1 - seg(f, F.breakFree + 60, F.loopDive));
  const moonAmt =
    seg(f, F.tideStart, F.moonReveal + 12) * (1 - seg(f, F.breakFree + 30, F.breakFree + 95));

  const queueWake = seg(f, F.tradeFlow - 10, 1790);

  // 3D Data Viz Cube ($400M/hr -> $9.6B/day)
  const cubeAmt =
    seg(f, F.cubeStart - 8, F.cubeStart + 18) * (1 - seg(f, F.eiffelStart - 8, F.eiffelStart + 14));
  const cubeScaleY = lerp(
    0.05,
    0.36,
    smoother(seg(f, F.cubeStart - 4, F.cubeStart + 36))
  ) + lerp(0, 0.64, smoother(seg(f, F.cubeGrow - 4, F.cubeGrow + 44)));

  // 3D Eiffel Tower Scale Analogy (400m ship > 330m Eiffel Tower!)
  const eiffelAmt =
    seg(f, F.eiffelStart - 8, F.eiffelStart + 20) * (1 - seg(f, F.rescueStart - 6, F.rescueStart + 14));

  // --- Seamless Continuous Camera Flight (1 single whip-cut @ f 484!) ---
  let camPos: V3 = [0, 7, 58];
  let camLook: V3 = [0, 2.5, 16];
  let camFov = 46;

  if (f < F.stormBeat) {
    // Beat 1: Low swooping fly-over above sunlit Egyptian canal village & jammed queue
    const u = smoother(seg(f, 0, F.stormBeat));
    camPos = mixV3([-18, 8.8, 62], [-22, 13.5, 34], u);
    camLook = mixV3([2, 2.8, 12], [0, 3.2, 6], u);
    camFov = lerp(48, 46, u);
  } else if (f < F.windHit) {
    // Beat 2A: Sweeping rise alongside towering 400m Ever Given hull
    const u = smoother(seg(f, F.stormBeat, F.windHit));
    camPos = mixV3([-22, 13.5, 34], [-28, 11.2, -16], u);
    camLook = mixV3([0, 3.2, 6], [2, 3.4, -2], u);
    camFov = lerp(46, 44, u);
  } else if (f < F.whipCut) {
    // Beat 2B: Dramatic high-angle pullback watching sandstorm push bow East & stern West
    const u = smoother(seg(f, F.windHit, F.whipCut));
    camPos = mixV3([-28, 11.2, -16], [-24, 28, 22], u);
    camLook = mixV3([2, 3.4, -2], [2, 1.5, -4], u);
    camFov = lerp(44, 50, u);
  } else if (f < F.canalLocked) {
    // Beat 3A (POST-WHIP-CUT!): Dramatic underwater/bank cutaway on buried bulbous bow!
    const u = smoother(seg(f, F.whipCut, F.canalLocked));
    camPos = mixV3([26, 6.2, -26], [28, 14.5, -4], u);
    camLook = mixV3([10.5, -0.8, -16], [2, 1.0, -2], u);
    camFov = lerp(46, 47, u);
  } else if (f < F.cubeStart) {
    // Beat 3B -> 4A: High crane pull up showing full wedged canal + 370 ships stretching back
    const u = smoother(seg(f, F.canalLocked, F.cubeStart));
    camPos = mixV3([28, 14.5, -4], [-6, 38, 66], u);
    camLook = mixV3([2, 1.0, -2], [0, 1.5, 16], u);
    camFov = lerp(47, 50, u);
  } else if (f < F.eiffelStart) {
    // Beat 4B: Smooth orbit framing rising 3D $400M/hr -> $9.6B/day prism on turquoise canal
    const u = smoother(seg(f, F.cubeStart, F.eiffelStart));
    const ang = lerp(-0.55, 0.35, u);
    const rad = lerp(44, 52, u);
    camPos = [Math.sin(ang) * rad, lerp(16, 26, u), 36 + Math.cos(ang) * rad * 0.48];
    camLook = [0, lerp(6.5, 12.5, u), 28];
    camFov = lerp(46, 48, u);
  } else if (f < F.rescueStart) {
    // Beat 4C: Hero vertical scale comparison — 400m Ever Given > 330m Eiffel Tower!
    const u = smoother(seg(f, F.eiffelStart, F.rescueStart));
    camPos = mixV3([14, 24, 62], [-18, 22, 54], u);
    camLook = mixV3([26, 18.5, 6], [28, 21.0, 6], u);
    camFov = lerp(52, 50, u);
  } else if (f < F.tugPull) {
    // Beat 5A: Dive straight into East bank cutaway — excavator carving 30,000 m3 sand!
    const u = smoother(seg(f, F.rescueStart, F.tugPull));
    camPos = mixV3([-18, 22, 54], [25, 8.8, -28], u);
    camLook = mixV3([10, 4.0, -8], [10.8, 0.8, -16], u);
    camFov = lerp(50, 44, u);
  } else if (f < F.tideStart) {
    // Beat 5B: Swing around to stern showing 14 tugboats & glowing green force arrows
    const u = smoother(seg(f, F.tugPull, F.tideStart));
    camPos = mixV3([25, 8.8, -28], [-27, 13.5, 29], u);
    camLook = mixV3([10.8, 0.8, -16], [-6.0, 1.5, 13], u);
    camFov = lerp(44, 46, u);
  } else if (f < F.breakFree) {
    // Beat 5C: Dramatic wide side profile showing Worm Moon high above + +46 cm tide lifting hull!
    const u = smoother(seg(f, F.tideStart, F.breakFree));
    camPos = mixV3([-27, 13.5, 29], [30, 8.5, -24], u);
    camLook = mixV3([-6.0, 1.5, 13], [4.0, 5.5, -14], u);
    camFov = lerp(46, 52, u);
  } else if (f < F.loopDive) {
    // Beat 6A: Glorious aerial orbit as Ever Given glides straight & traffic flows North
    const u = smoother(seg(f, F.breakFree, F.loopDive));
    camPos = mixV3([30, 8.5, -24], [-24, 24, 44], u);
    camLook = mixV3([4.0, 2.5, -10], [0, 2.0, -8], u);
    camFov = lerp(50, 48, u);
  } else {
    // Beat 6B: Seamless dive-swoop back to frame 0 canal village opening position!
    const u = easeInOut(seg(f, F.loopDive, 1800));
    camPos = mixV3([-24, 24, 44], [-18, 8.8, 62], u);
    camLook = mixV3([0, 2.0, -8], [2, 2.8, 12], u);
    camFov = lerp(48, 48, u);
  }

  // Subtle living handheld breathing drift so zero frame is ever static
  camPos = [
    camPos[0] + Math.sin(t * 0.9) * 0.25,
    camPos[1] + Math.cos(t * 0.7) * 0.16,
    camPos[2] + Math.sin(t * 0.55) * 0.22,
  ];

  // Top yellow headline banner (exact match to #1 Short: 0–4.5s)
  const bannerOpacity = 1 - seg(f, F.bannerOutStart, F.bannerOutEnd);

  // Brief impact flash on single whip-cut @ f 484
  const whipFlash = f >= F.whipCut - 2 && f <= F.whipCut + 4
    ? 1 - Math.abs(f - F.whipCut) / 4.2
    : 0;

  // --- 3D-Projected Blue Callout Pills (#0B74E8, exact #1 Short style!) ---
  const callouts: CalloutSpec[] = [];

  if (f >= F.dim400m - 6 && f < F.whipCut) {
    callouts.push({
      id: "ship400",
      label: "400 m Ship",
      sublabel: "20,000 Containers",
      anchor: [shipX, 6.2, shipZ - 2],
      offsetX: 0,
      offsetY: -120,
      opacity: pillFade(f, F.dim400m - 6, F.whipCut, 10),
      variant: "blue",
    });
  }

  if (f >= F.windHit - 4 && f < F.whipCut) {
    callouts.push({
      id: "wind74",
      label: "74 km/h Gusts",
      sublabel: "Sandstorm",
      anchor: [-8, 7.5, 4],
      offsetX: -110,
      offsetY: -110,
      opacity: pillFade(f, F.windHit - 4, F.whipCut, 8),
      variant: "gold",
    });
  }

  if (f >= F.bowDug && f < F.canalLocked + 10) {
    callouts.push({
      id: "bankClay",
      label: "Sand & Clay Bank",
      anchor: [11.8, -0.8, -16.3],
      offsetX: 110,
      offsetY: -130,
      opacity: pillFade(f, F.bowDug, F.canalLocked + 10, 10),
      variant: "blue",
    });
  }

  if (f >= F.sternStuck && f < F.ships370) {
    callouts.push({
      id: "sternWedged",
      label: "Stern Wedged",
      anchor: [-10.2, 1.5, 14.5],
      offsetX: -115,
      offsetY: -105,
      opacity: pillFade(f, F.sternStuck, F.ships370, 10),
      variant: "blue",
    });
  }

  if (f >= F.canalLocked - 6 && f < F.cubeStart + 6) {
    callouts.push({
      id: "canal200",
      label: "205 m Canal LOCKED",
      anchor: [0, 4.0, 2],
      offsetX: 0,
      offsetY: -155,
      opacity: pillFade(f, F.canalLocked - 6, F.cubeStart + 6, 10),
      variant: "red",
    });
  }

  if (f >= F.ships370 - 6 && f < F.cubeStart + 10) {
    callouts.push({
      id: "queue370",
      label: "369+ Ships Stuck",
      anchor: [0, 3.0, 48],
      offsetX: 0,
      offsetY: -140,
      opacity: pillFade(f, F.ships370 - 6, F.cubeStart + 10, 10),
      variant: "blue",
    });
  }

  // Rising 3D Data Cube Callout Pill ($400M/hr -> $9.6B/day)
  const isDaily = f >= F.cubeGrow + 4;
  const cubeTopY = 2.0 + cubeScaleY * 18.0;
  if (f >= F.cubeStart - 4 && f < F.eiffelStart) {
    callouts.push({
      id: "costCube",
      label: isDaily ? "$9.6 BILLION / DAY" : "$400 MILLION / HR",
      sublabel: isDaily ? "12% of Global Trade" : "Trade Frozen",
      anchor: [0, cubeTopY + 1.0, 28],
      offsetX: 0,
      offsetY: -105,
      opacity: pillFade(f, F.cubeStart - 4, F.eiffelStart, 8),
      variant: isDaily ? "gold" : "blue",
    });
  }

  // Eiffel Tower vs Vertical Ever Given labels
  if (f >= F.eiffelStart + 6 && f < F.rescueStart) {
    callouts.push({
      id: "everHeight",
      label: "400 m",
      sublabel: "Ever Given",
      anchor: [21, 41.8, 6],
      offsetX: -75,
      offsetY: -65,
      opacity: pillFade(f, F.eiffelStart + 6, F.rescueStart, 10),
      variant: "blue",
    });
    callouts.push({
      id: "eiffelHeight",
      label: "330 m",
      sublabel: "Eiffel Tower",
      anchor: [36, 34.8, 6],
      offsetX: 75,
      offsetY: -45,
      opacity: pillFade(f, F.eiffelStart + 10, F.rescueStart, 10),
      variant: "dark",
    });
  }

  // Rescue cutaway labels
  if (f >= F.rescueStart && f < F.tugPull + 6) {
    callouts.push({
      id: "sand30k",
      label: "30,000 m³ Sand Dug",
      anchor: [13.2, 2.2, -16.8],
      offsetX: 100,
      offsetY: -120,
      opacity: pillFade(f, F.rescueStart, F.tugPull + 6, 10),
      variant: "blue",
    });
  }

  if (f >= F.tugPull && f < F.tideStart + 12) {
    callouts.push({
      id: "tugs14",
      label: "14 Tugboats",
      anchor: [-13.5, 2.0, 15.5],
      offsetX: -95,
      offsetY: -115,
      opacity: pillFade(f, F.tugPull, F.tideStart + 12, 10),
      variant: "blue",
    });
  }

  if (f >= F.moonReveal - 6 && f < F.breakFree + 6) {
    callouts.push({
      id: "tide46",
      label: "Spring Tide +46 cm",
      sublabel: "Full Worm Moon",
      anchor: [4.5, 2.6, -11.0],
      offsetX: 65,
      offsetY: -120,
      opacity: pillFade(f, F.moonReveal - 6, F.breakFree + 6, 10),
      variant: "blue",
    });
  }

  return {
    t,
    camPos,
    camLook,
    camFov,
    shipPos: [shipX, tideLevel * 0.55, shipZ],
    shipYaw,
    shipRoll,
    stormAmt,
    cutawayAmt,
    greenArrowsAmt,
    tugPullAmt,
    excavateAmt,
    tideLevel,
    moonAmt,
    queueWake,
    cubeAmt,
    cubeScaleY,
    eiffelAmt,
    bannerOpacity,
    whipFlash,
    card400mOpacity: pillFade(f, F.cubeStart, F.eiffelStart, 8),
    compareCardOpacity: pillFade(f, F.eiffelStart + 14, F.rescueStart - 4, 10),
    cubeHeaderText: isDaily ? "$9.6B / DAY" : "$400M / HR",
    cubeSubText: isDaily ? "12% Global Trade Frozen" : "Every Single Hour",
    callouts,
  };
}
