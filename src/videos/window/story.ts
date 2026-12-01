// Precision 9:16 portrait choreography (1080x1920, 30 fps, 60.0 s = 1800 frames).
// Dramatic front-3/4 airliner angles, zero seat-headrest clipping, zero frozen spans >= 4f.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type LightPreset = "day" | "golden" | "cutaway";
export type StageMode = "exterior" | "cabin" | "cutaway" | "bouncer";

export const FPS = 30;
export const TOTAL_FRAMES = 1800;

/** World anchors (metres): +Z = aisle, -Z = exterior sky, -X = plane nose, +X = plane tail */
export const WIN: V3 = [0, 1.35, 0];
export const HOLE: V3 = [0, 1.21, 0];
export const PASS_POS: V3 = [0.02, 0.04, 0.54];  // 42cm clear in front of seatback (x=0.46) -> ZERO clipping!
export const PASS_EYE: V3 = [0.02, 1.22, 0.54];
export const ATT_POS: V3 = [0.46, 0.0, 0.98];    // identical 2.73 m distance to passenger in Shot 5
export const ATT_EYE: V3 = [0.46, 1.38, 0.98];
export const TRAY_CAN: V3 = [-0.39, 0.90, 0.48]; // contoured red soda can on fold-down tray
export const BOUNCER_STAGE: V3 = [20, 0, 0];

export const BEATS = {
  hookOrbitEnd: 82,
  hookFlash: 120,
  spotHole: 218,
  frostCut: 300,
  sodaCanCut: 385,
  napkinShot: 450,
  napkinSnatch: 540,
  napkinReaction: 562,
  cutawayStart: 630,
  explodeStart: 634,
  bouncerCut: 755,
  cutawayReturn: 855,
  bleedFlowZoom: 940,
  cavityOrbit: 1020,
  mistVentOrbit: 1155,
  climaxCut: 1290,
  outerCrackHit: 1312,
  middleHoldGlide: 1385,
  payoffReassemble: 1530,
  innerPoke: 1615,
  loopReturnGlide: 1705,
} as const;

export const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};

const push = (pos: V3, look: V3, f: number, f0: number, rate = 0.0026): V3 => {
  const k = (1 - rate) ** Math.max(0, f - f0);
  return [
    look[0] + (pos[0] - look[0]) * k,
    look[1] + (pos[1] - look[1]) * k,
    look[2] + (pos[2] - look[2]) * k,
  ];
};

const orbit = (center: V3, r: number, y: number, ang0Deg: number, ang1Deg: number, u: number): V3 => {
  const a = (lerp(ang0Deg, ang1Deg, glide(u)) * Math.PI) / 180;
  return [center[0] + Math.cos(a) * r, y, center[2] + Math.sin(a) * r];
};

const full = (c: Partial<Cam> & { pos: V3; look: V3 }): Cam => ({
  pos: c.pos, look: c.look, fov: c.fov ?? 44, roll: c.roll ?? 0,
});

const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  pos: [lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t)],
  look: [lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t), lerp(a.look[2], b.look[2], t)],
  fov: lerp(a.fov, b.fov, t),
  roll: lerp(a.roll, b.roll, t),
});

export type Shot = {
  id: number; a: number; b: number; light: LightPreset; mode: StageMode;
  near?: number; sunAz?: number; sunEl?: number;
};

export const SHOTS: Shot[] = [
  { id: 1, a: 0, b: 120, light: "day", mode: "exterior", near: 0.1, sunAz: 55, sunEl: 38 },
  { id: 2, a: 120, b: 300, light: "day", mode: "cabin", near: 0.04, sunAz: 132, sunEl: 38 },
  { id: 3, a: 300, b: 385, light: "golden", mode: "exterior", near: 0.08, sunAz: 18, sunEl: 13 },
  { id: 4, a: 385, b: 450, light: "day", mode: "cabin", near: 0.03, sunAz: 140, sunEl: 40 }, // bright warm key on red soda can!
  { id: 5, a: 450, b: 630, light: "day", mode: "cabin", near: 0.04, sunAz: 132, sunEl: 38 },
  { id: 6, a: 630, b: 755, light: "cutaway", mode: "cutaway", near: 0.03 },
  { id: 7, a: 755, b: 855, light: "day", mode: "bouncer", near: 0.05, sunAz: 148, sunEl: 34 },
  { id: 8, a: 855, b: 1290, light: "cutaway", mode: "cutaway", near: 0.03 },
  { id: 9, a: 1290, b: 1530, light: "cutaway", mode: "cutaway", near: 0.03 },
  { id: 10, a: 1530, b: 1800, light: "golden", mode: "cabin", near: 0.04, sunAz: 16, sunEl: 13 },
];

export const shotAt = (f: number): Shot =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const FLASH_AT = [BEATS.hookFlash, BEATS.outerCrackHit];
export const XFADE = [
  { f: BEATS.bouncerCut, dur: 6 },
  { f: BEATS.cutawayReturn, dur: 6 },
];

export type Kick = { f: number; dur: number; amp: number; roll: number };
export const KICKS: Kick[] = [
  { f: BEATS.napkinSnatch, dur: 7, amp: 0.018, roll: 0.5 },
  { f: BEATS.outerCrackHit, dur: 8, amp: 0.026, roll: 0.75 },
  { f: BEATS.innerPoke, dur: 5, amp: 0.009, roll: 0.25 },
];

type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Partial<Cam> & { pos: V3; look: V3 } };

export const CAMS: Key[] = [
  // Shot 1 (0-4s): Dramatic front-3/4 nose angle showing cockpit, full sleek fuselage, hollow spinning turbofan & tail!
  {
    f: 0,
    s: (f) => {
      const u = f / BEATS.hookOrbitEnd;
      return {
        pos: orbit([-1.4, 0.1, 0], lerp(13.4, 10.8, glide(u)), lerp(2.1, 1.25, glide(u)), -164, -144, u),
        look: [-0.8, -0.15, -0.2],
        fov: 46,
        roll: lerp(-4.5, 2.0, glide(u)),
      };
    },
  },
  {
    f: BEATS.hookOrbitEnd,
    dur: 38,
    s: (f) => {
      const look: V3 = [0.0, 0.34, -1.04];
      return { pos: push([-0.9, 0.65, -2.55], look, f, BEATS.hookOrbitEnd, 0.01), look, fov: 38, roll: 0 };
    },
  },

  // Shot 2 (4-10s): Cabin MS showing oval window + tray props + unobstructed 2D passenger -> pinhole CU
  {
    f: BEATS.hookFlash,
    cut: true,
    s: (f) => {
      const look: V3 = [0.02, 1.18, 0.36];
      return { pos: push([-1.28, 1.38, 1.98], look, f, BEATS.hookFlash, 0.0028), look, fov: 46, roll: 0 };
    },
  },
  {
    f: BEATS.spotHole,
    dur: 32,
    s: (f) => {
      const look: V3 = [0.0, 1.22, -0.06];
      return { pos: push([-0.24, 1.26, 0.58], look, f, BEATS.spotHole, 0.0034), look, fov: 38, roll: 1.5 };
    },
  },

  // Shot 3 (10-13s): Golden front-3/4 hero angle showing cockpit, hollow spinning engine blades, sunset disc & 3D icy thermometer!
  {
    f: BEATS.frostCut,
    cut: true,
    s: (f) => {
      const u = (f - BEATS.frostCut) / 85;
      return {
        pos: orbit([-1.2, 0.0, -0.4], lerp(8.4, 7.0, glide(u)), lerp(1.35, 0.92, glide(u)), -158, -140, u),
        look: [-1.35, 0.22, -0.75],
        fov: 45,
        roll: lerp(-3.5, -1.0, glide(u)),
      };
    },
  },

  // Shot 4 (13-15s): Dynamic macro push onto front-lit glossy red soda can, pillowed pretzel pouch & 3D pretzels on tray!
  {
    f: BEATS.sodaCanCut,
    cut: true,
    s: (f) => {
      const look: V3 = [TRAY_CAN[0], TRAY_CAN[1] + 0.02, TRAY_CAN[2] + 0.02];
      return { pos: push([-0.08, 1.04, 0.94], look, f, BEATS.sodaCanCut, 0.0055), look, fov: 38, roll: 4.0 };
    },
  },

  // Shot 5 (15-21s): Clean balanced 9:16 2-shot: oval window (left) + passenger (center-left) + full attendant (right)
  {
    f: BEATS.napkinShot,
    cut: true,
    s: (f) => {
      const look: V3 = [0.18, 1.22, 0.68];
      return { pos: push([-1.62, 1.38, 2.74], look, f, BEATS.napkinShot, 0.0024), look, fov: 48, roll: 2.0 };
    },
  },
  {
    f: BEATS.napkinReaction,
    dur: 24,
    s: (f) => {
      const look: V3 = [0.20, 1.24, 0.70];
      return { pos: push([-1.44, 1.36, 2.48], look, f, BEATS.napkinReaction, 0.0028), look, fov: 46, roll: -1.5 };
    },
  },

  // Shot 6 (21-25s): Clean studio orbital sweep around exploding 3-pane Fresnel glass cutaway
  {
    f: BEATS.cutawayStart,
    cut: true,
    s: (f) => {
      const u = (f - BEATS.cutawayStart) / 125;
      return {
        pos: orbit([0.02, 1.36, -0.02], lerp(1.92, 1.72, glide(u)), lerp(1.52, 1.42, glide(u)), 42, -16, u),
        look: [0.02, 1.35, -0.02],
        fov: 44,
        roll: lerp(0, -1.5, glide(u)),
      };
    },
  },

  // Shot 7 (25-28.5s): Vibrant VIP club corridor showing ornate bulging red door + both bouncers + brass VIP rope
  {
    f: BEATS.bouncerCut,
    cut: true,
    s: (f) => {
      const look: V3 = [BOUNCER_STAGE[0] - 0.10, 1.18, 0.0];
      return { pos: push([BOUNCER_STAGE[0] + 0.02, 1.28, 4.46], look, f, BEATS.bouncerCut, 0.0046), look, fov: 46, roll: -2.0 };
    },
  },

  // Shot 8 (28.5-43s): Clean blueprint-studio cutaway orbits (radius 2.05-2.18 m so leftmost pane never clips)
  {
    f: BEATS.cutawayReturn,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.36, -0.04];
      return { pos: push([1.56, 1.50, 1.48], look, f, BEATS.cutawayReturn, 0.0024), look, fov: 44, roll: 0 };
    },
  },
  {
    f: BEATS.bleedFlowZoom,
    dur: 34,
    s: (f) => {
      const look: V3 = [0.0, 1.35, -0.04];
      return { pos: push([1.46, 1.46, 1.42], look, f, BEATS.bleedFlowZoom, 0.0024), look, fov: 43, roll: 1.5 };
    },
  },
  {
    f: BEATS.cavityOrbit,
    dur: 42,
    s: (f) => {
      const u = (f - BEATS.cavityOrbit) / 135;
      return {
        pos: orbit([0.0, 1.36, -0.04], 2.15, lerp(1.46, 1.56, glide(u)), 44, -22, u),
        look: [0.0, 1.36, -0.04],
        fov: 44,
        roll: 0,
      };
    },
  },
  {
    f: BEATS.mistVentOrbit,
    dur: 38,
    s: (f) => {
      const u = (f - BEATS.mistVentOrbit) / 135;
      return {
        pos: orbit([0.0, 1.36, -0.06], 2.12, lerp(1.32, 1.52, glide(u)), 142, 198, u),
        look: [0.0, 1.36, -0.06],
        fov: 44,
        roll: -1.5,
      };
    },
  },

  // Shot 9 (43-51s): Hailstone shatter climax -> 36 gleaming shards -> glowing cyan middle backup lock
  {
    f: BEATS.climaxCut,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.36, -0.20];
      return { pos: push([0.66, 1.46, -1.34], look, f, BEATS.climaxCut, 0.0032), look, fov: 44, roll: -2.5 };
    },
  },
  {
    f: BEATS.middleHoldGlide,
    dur: 42,
    s: (f) => {
      const u = (f - BEATS.middleHoldGlide) / 145;
      return {
        pos: orbit([0.02, 1.35, -0.06], lerp(1.56, 1.42, glide(u)), 1.44, -46, 38, u),
        look: [0.04, 1.35, -0.06],
        fov: 42,
        roll: 0,
      };
    },
  },

  // Shot 10 (51-60s): Intact golden cabin payoff -> seamless swoop back into frame 0
  {
    f: BEATS.payoffReassemble,
    cut: true,
    s: (f) => {
      const look: V3 = [0.16, 1.24, 0.68];
      return { pos: push([-1.78, 1.42, 2.46], look, f, BEATS.payoffReassemble, 0.0028), look, fov: 46, roll: 0 };
    },
  },
  {
    f: BEATS.loopReturnGlide,
    dur: TOTAL_FRAMES - BEATS.loopReturnGlide,
    s: (f) => {
      const u = (f - BEATS.loopReturnGlide) / (TOTAL_FRAMES - BEATS.loopReturnGlide);
      return {
        pos: [lerp(-0.28, -0.04, glide(u)), lerp(1.36, 1.35, glide(u)), lerp(0.58, 0.16, glide(u))],
        look: [0.0, 1.35, -1.2],
        fov: lerp(42, 46, glide(u)),
        roll: lerp(0, -4.5, glide(u)),
      };
    },
  },
];

const runCam = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

export const camAt = (f: number): Cam => {
  const c = runCam(CAMS, f);
  let dx = 0, dy = 0, dr = 0;
  for (const k of KICKS) {
    const dt = f - k.f;
    if (dt >= 0 && dt < k.dur) {
      const decay = 1 - dt / k.dur;
      const sign = dt % 2 === 0 ? 1 : -1;
      dx += sign * k.amp * decay;
      dy += -sign * k.amp * 0.7 * decay;
      dr += sign * k.roll * decay;
    }
  }
  return {
    pos: [c.pos[0] + dx, c.pos[1] + dy, c.pos[2]],
    look: [c.look[0] + dx * 0.5, c.look[1] + dy * 0.5, c.look[2]],
    fov: c.fov,
    roll: c.roll + dr,
  };
};

export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: BEATS.hookFlash, cInf: 9, focus: () => PASS_EYE },
  { f: BEATS.spotHole, dur: 24, cInf: 13, focus: () => HOLE },
  { f: BEATS.frostCut, cInf: 0 },
  { f: BEATS.sodaCanCut, cInf: 10, focus: () => TRAY_CAN },
  { f: BEATS.napkinShot, cInf: 8, focus: () => PASS_EYE },
  { f: BEATS.cutawayStart, cInf: 4, focus: () => WIN },
  { f: BEATS.bouncerCut, cInf: 7, focus: () => [BOUNCER_STAGE[0], 1.25, 0] },
  { f: BEATS.cutawayReturn, cInf: 4, focus: () => HOLE },
  { f: BEATS.climaxCut, cInf: 4, focus: () => [0, 1.35, -0.34] },
  { f: BEATS.payoffReassemble, cInf: 8, focus: () => PASS_EYE },
  { f: BEATS.loopReturnGlide, dur: 40, cInf: 0 },
];

export const dofAt = (f: number) => {
  let i = 0;
  while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i];
  const p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? clamp01((f - d.f) / d.dur) : 1;
  return { cInf: lerp(p.cInf, d.cInf, k), focus: d.focus };
};

export type WindowState = {
  explode: number; outerBow: number; middleBow: number;
  outerLoadGlow: number; middleLoadGlow: number; airflowVis: number;
  mistClear: number; outerCrack: number; shardTime: number;
  hailProgress: number; gaugePsi: number; innerWobble: number;
};

export const windowStateAt = (f: number): WindowState => {
  const inCutaway = f >= BEATS.cutawayStart && f < BEATS.payoffReassemble;
  const explode = inCutaway ? glide((f - BEATS.explodeStart) / 42) : 0;
  const cracked = inCutaway ? glide((f - BEATS.outerCrackHit) / 7) : 0;
  const outerLoad = inCutaway ? glide((f - (BEATS.cutawayReturn + 10)) / 32) * (1 - cracked) : 0;
  const middleLoad = inCutaway ? cracked : 0;
  const airflowVis = inCutaway
    ? glide((f - (BEATS.cutawayReturn + 12)) / 24) * (1 - glide((f - BEATS.climaxCut) / 14))
    : 0;
  const mistClear = inCutaway ? clamp01((f - BEATS.mistVentOrbit) / 110) : 0;
  const hailProgress = clamp01((f - (BEATS.outerCrackHit - 14)) / 14);
  const shardTime = inCutaway && f >= BEATS.outerCrackHit ? (f - BEATS.outerCrackHit) / FPS : -1;

  let gaugePsi = 0;
  if (inCutaway) {
    gaugePsi = 8.0 * glide((f - BEATS.cutawayReturn) / 45);
    if (f >= BEATS.outerCrackHit) {
      const dt = f - BEATS.outerCrackHit;
      gaugePsi -= 0.55 * Math.exp(-dt * 0.14) * Math.sin(dt * 0.65);
    }
  }
  const pokeDt = f - BEATS.innerPoke;
  const innerWobble = pokeDt >= 0 && pokeDt < 48 ? Math.sin(pokeDt * 0.65) * Math.exp(-pokeDt * 0.085) : 0;

  return {
    explode, outerBow: outerLoad, middleBow: middleLoad * 0.65,
    outerLoadGlow: outerLoad, middleLoadGlow: middleLoad, airflowVis,
    mistClear, outerCrack: cracked, shardTime, hailProgress, gaugePsi, innerWobble,
  };
};
