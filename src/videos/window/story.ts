// Mathematically framed for 9:16 vertical (1080x1920, 30 fps, 60.0 s = 1800 frames).
// Continuous slow push-ins on every hold (zero static spans >= 4f); smootherstep glides; 7f kicks.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type LightPreset = "day" | "golden" | "cutaway";
export type StageMode = "cabin" | "exterior" | "cutaway" | "bouncer";

export const FPS = 30;
export const TOTAL_FRAMES = 1800;

/** World anchors (metres): +Z = inside cabin/aisle, -Z = exterior sky/wing, -X = plane nose, +X = tail */
export const WIN: V3 = [0, 1.35, 0];
export const HOLE: V3 = [0, 1.21, 0];
export const PASS_EYE: V3 = [0.24, 1.33, 0.56];
export const ATT_EYE: V3 = [0.46, 1.38, 0.96];
export const BOUNCER_STAGE: V3 = [20, 0, 0];

export const BEATS = {
  hookFlyStart: 2,
  hookFlash: 120,
  spotHole: 225,
  frostCut: 300,
  sodaCanCut: 385,
  napkinShot: 450,
  napkinSnatch: 540,
  cutawayStart: 630,
  explodeStart: 635,
  bouncerCut: 755,
  cutawayReturn: 855,
  holeAlign: 960,
  holeFlyThrough: 1010,
  cavityOrbit: 1120,
  climaxCut: 1290,
  outerCrackHit: 1312,
  middleHoldGlide: 1380,
  payoffReassemble: 1530,
  innerPoke: 1615,
  loopReturnGlide: 1720,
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

const full = (c: Partial<Cam> & { pos: V3; look: V3 }): Cam => ({
  pos: c.pos,
  look: c.look,
  fov: c.fov ?? 44,
  roll: c.roll ?? 0,
});

const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  pos: [lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t)],
  look: [lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t), lerp(a.look[2], b.look[2], t)],
  fov: lerp(a.fov, b.fov, t),
  roll: lerp(a.roll, b.roll, t),
});

export type Shot = {
  id: number;
  a: number;
  b: number;
  light: LightPreset;
  mode: StageMode;
  near?: number;
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: Shot[] = [
  { id: 1, a: 0, b: 120, light: "day", mode: "exterior", near: 0.04, sunAz: 65, sunEl: 42 },
  { id: 2, a: 120, b: 300, light: "day", mode: "cabin", near: 0.05, sunAz: 135, sunEl: 38 },
  { id: 3, a: 300, b: 385, light: "golden", mode: "exterior", near: 0.05, sunAz: 16, sunEl: 11 },
  { id: 4, a: 385, b: 450, light: "golden", mode: "cabin", near: 0.05, sunAz: 14, sunEl: 12 },
  { id: 5, a: 450, b: 630, light: "day", mode: "cabin", near: 0.05, sunAz: 135, sunEl: 38 },
  { id: 6, a: 630, b: 755, light: "cutaway", mode: "cutaway", near: 0.02 },
  { id: 7, a: 755, b: 855, light: "day", mode: "bouncer", near: 0.05, sunAz: 150, sunEl: 36 },
  { id: 8, a: 855, b: 1290, light: "cutaway", mode: "cutaway", near: 0.015 },
  { id: 9, a: 1290, b: 1530, light: "cutaway", mode: "cutaway", near: 0.02 },
  { id: 10, a: 1530, b: 1800, light: "golden", mode: "cabin", near: 0.04, sunAz: 14, sunEl: 12 },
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
  { f: BEATS.napkinSnatch, dur: 7, amp: 0.016, roll: 0.45 },
  { f: BEATS.outerCrackHit, dur: 7, amp: 0.022, roll: 0.6 },
  { f: BEATS.innerPoke, dur: 5, amp: 0.008, roll: 0.25 },
];

type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Partial<Cam> & { pos: V3; look: V3 } };

const LOOP_POS: V3 = [-0.26, 1.38, 0.52];
const LOOP_LOOK: V3 = [0.0, 1.34, -0.05];

export const CAMS: Key[] = [
  // Shot 1: Hook — glides straight through the open window into sunlit exterior 3/4 wide of the jet
  {
    f: 0,
    s: (f) => ({ pos: push(LOOP_POS, LOOP_LOOK, f, 0, 0.003), look: LOOP_LOOK, fov: 40, roll: 0 }),
  },
  {
    f: BEATS.hookFlyStart,
    dur: 38,
    s: (f) => {
      const look: V3 = [0.2, 1.12, -0.45];
      return { pos: push([-2.65, 1.88, -4.45], look, f, BEATS.hookFlyStart, 0.0024), look, fov: 46, roll: 3.5 };
    },
  },

  // Shot 2: Cabin pretzels MS from front-left aisle (unobstructed view of window + passenger + seat) -> pinhole CU
  {
    f: BEATS.hookFlash,
    cut: true,
    s: (f) => {
      const look: V3 = [0.14, 1.24, 0.34];
      return { pos: push([-1.18, 1.44, 2.12], look, f, BEATS.hookFlash, 0.0026), look, fov: 46, roll: 0 };
    },
  },
  {
    f: BEATS.spotHole,
    dur: 32,
    s: (f) => {
      const look: V3 = [0.0, 1.21, 0.0];
      return { pos: push([-0.14, 1.24, 0.42], look, f, BEATS.spotHole, 0.003), look, fov: 36, roll: 1.5 };
    },
  },

  // Shot 3: Exterior -55C golden stratosphere — clean 3/4 exterior view showing oval window, frost, wing & golden sky
  {
    f: BEATS.frostCut,
    cut: true,
    s: (f) => {
      const look: V3 = [0.1, 1.26, -0.1];
      return { pos: push([-1.65, 1.62, -2.55], look, f, BEATS.frostCut, 0.0032), look, fov: 44, roll: -3.0 };
    },
  },

  // Shot 4: Pressurized cabin soda-can push-in (shows glowing pressure rings around window + passenger reacting)
  {
    f: BEATS.sodaCanCut,
    cut: true,
    s: (f) => {
      const look: V3 = [0.08, 1.32, 0.25];
      return { pos: push([-0.92, 1.22, 1.98], look, f, BEATS.sodaCanCut, 0.0055), look, fov: 50, roll: 3.0 };
    },
  },

  // Shot 5: Napkin gag MS — wide enough for window (left), passenger (center), and flight attendant (right)
  {
    f: BEATS.napkinShot,
    cut: true,
    s: (f) => {
      const look: V3 = [0.2, 1.26, 0.46];
      return { pos: push([-1.38, 1.44, 2.34], look, f, BEATS.napkinShot, 0.0026), look, fov: 48, roll: 3.5 };
    },
  },

  // Shot 6: Side-on 3D exploded 3-pane acrylic cutaway (sleek cutaway ring, zero wall blocking)
  {
    f: BEATS.cutawayStart,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.34, -0.02];
      return { pos: push([1.35, 1.38, 0.22], look, f, BEATS.cutawayStart, 0.0024), look, fov: 40, roll: 0 };
    },
  },

  // Shot 7: Bouncer VIP club-door analogy — wide 9:16 frame showing bulging red door + both full bouncers + VIP rope
  {
    f: BEATS.bouncerCut,
    cut: true,
    s: (f) => {
      const look: V3 = [BOUNCER_STAGE[0] - 0.05, 1.18, 0.0];
      return { pos: push([BOUNCER_STAGE[0] + 0.08, 1.32, 4.18], look, f, BEATS.bouncerCut, 0.0038), look, fov: 46, roll: -2.0 };
    },
  },

  // Shot 8: Cutaway 3/4 -> align with bleed hole -> sleek macro bleed-hole fly-through -> cavity orbit
  {
    f: BEATS.cutawayReturn,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.28, -0.06];
      return { pos: push([0.82, 1.38, 0.68], look, f, BEATS.cutawayReturn, 0.0024), look, fov: 42, roll: 0 };
    },
  },
  {
    f: BEATS.holeAlign,
    dur: 38,
    s: (f) => {
      const look: V3 = [0.0, 1.24, -0.36];
      return { pos: push([0.24, 1.28, 0.56], look, f, BEATS.holeAlign, 0.0024), look, fov: 44, roll: 0 };
    },
  },
  {
    // Clean macro glide looking through the middle bleed hole & pressurized gap without clipping particles
    f: BEATS.holeFlyThrough,
    dur: 70,
    s: (f) => {
      const look: V3 = [0.0, 1.29, -0.36];
      return { pos: push([0.14, 1.25, -0.11], look, f, BEATS.holeFlyThrough, 0.0022), look, fov: 48, roll: 2.5 };
    },
  },
  {
    f: BEATS.cavityOrbit,
    dur: 40,
    s: (f) => {
      const look: V3 = [0.0, 1.34, -0.26];
      return { pos: push([0.52, 1.36, -0.18], look, f, BEATS.cavityOrbit, 0.0024), look, fov: 46, roll: 0 };
    },
  },

  // Shot 9: Climax — crisp unobstructed 3/4 exterior view of outer pane spiderweb crack + intact glowing middle pane
  {
    f: BEATS.climaxCut,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.35, -0.22];
      return { pos: push([0.46, 1.4, -1.04], look, f, BEATS.climaxCut, 0.0024), look, fov: 42, roll: -2.5 };
    },
  },
  {
    f: BEATS.middleHoldGlide,
    dur: 36,
    s: (f) => {
      const look: V3 = [0.0, 1.34, -0.08];
      return { pos: push([0.62, 1.38, 0.36], look, f, BEATS.middleHoldGlide, 0.0026), look, fov: 40, roll: 0 };
    },
  },

  // Shot 10: Payoff inside cabin (window + passenger poking inner pane + deadpan attendant) -> seamless loop lock to f=0
  {
    f: BEATS.payoffReassemble,
    dur: 34,
    s: (f) => {
      const look: V3 = [0.18, 1.26, 0.44];
      return { pos: push([-1.28, 1.42, 2.24], look, f, BEATS.payoffReassemble, 0.0026), look, fov: 46, roll: 0 };
    },
  },
  {
    f: BEATS.loopReturnGlide,
    dur: TOTAL_FRAMES - BEATS.loopReturnGlide,
    s: () => ({ pos: LOOP_POS, look: LOOP_LOOK, fov: 40, roll: 0 }),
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
  { f: 0, cInf: 10, focus: () => WIN },
  { f: BEATS.hookFlyStart, dur: 24, cInf: 0 },
  { f: BEATS.hookFlash, cInf: 11, focus: () => PASS_EYE },
  { f: BEATS.spotHole, dur: 24, cInf: 14, focus: () => HOLE },
  { f: BEATS.frostCut, cInf: 0 },
  { f: BEATS.sodaCanCut, cInf: 9, focus: () => WIN },
  { f: BEATS.napkinShot, cInf: 10, focus: () => PASS_EYE },
  { f: BEATS.cutawayStart, cInf: 5, focus: () => WIN },
  { f: BEATS.bouncerCut, cInf: 8, focus: () => [BOUNCER_STAGE[0], 1.25, 0] },
  { f: BEATS.cutawayReturn, cInf: 6, focus: () => HOLE },
  { f: BEATS.holeFlyThrough, dur: 30, cInf: 9, focus: () => [0, 1.28, -0.34] },
  { f: BEATS.climaxCut, cInf: 5, focus: () => [0, 1.35, -0.32] },
  { f: BEATS.payoffReassemble, dur: 24, cInf: 10, focus: () => PASS_EYE },
  { f: BEATS.loopReturnGlide, dur: 60, cInf: 10, focus: () => WIN },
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
  explode: number;
  outerBow: number;
  middleBow: number;
  outerLoadGlow: number;
  middleLoadGlow: number;
  airflowVis: number;
  mistVent: number;
  outerCrack: number;
  innerWobble: number;
};

export const windowStateAt = (f: number): WindowState => {
  const open = glide((f - BEATS.explodeStart) / 48);
  const close = glide((f - BEATS.payoffReassemble) / 34);
  const explode = clamp01(open - close);
  const cracked = glide((f - BEATS.outerCrackHit) / 10);
  const outerLoad = glide((f - (BEATS.cutawayReturn + 10)) / 30) * (1 - cracked);
  const middleLoad = cracked * (1 - close);
  const airflowVis = glide((f - (BEATS.cutawayReturn + 20)) / 26) * (1 - glide((f - BEATS.climaxCut) / 18));
  const mistVent = clamp01((f - BEATS.holeFlyThrough) / 160);
  const pokeDt = f - BEATS.innerPoke;
  const innerWobble = pokeDt >= 0 && pokeDt < 48 ? Math.sin(pokeDt * 0.65) * Math.exp(-pokeDt * 0.085) : 0;
  return {
    explode,
    outerBow: outerLoad,
    middleBow: middleLoad * 0.65,
    outerLoadGlow: outerLoad,
    middleLoadGlow: middleLoad,
    airflowVis,
    mistVent,
    outerCrack: cracked,
    innerWobble,
  };
};
