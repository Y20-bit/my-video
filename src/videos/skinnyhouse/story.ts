// Timeline for SkinnyHouseShort (30 fps): auto-scaled to DURATION_SEC for tight loop timing.
import { LightName } from "./lights";

export const FPS = 30;
export const DURATION_SEC = 46.600000; // Updated automatically to exact ffprobe duration of mix.wav
export const TOTAL = Math.round(DURATION_SEC * FPS);
export type V3 = [number, number, number];

export const BOSTON_O: V3 = [0, 0, 0];
export const MANSION_X = -4.2;
export const SKINNY_X  =  1.55;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth  = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const F = (pct: number) => Math.round(pct * TOTAL);
const TSec = (pct: number) => pct * DURATION_SEC;

export const MANSION_THUD  = TSec(0.395);
export const BRICK_STACK_1 = TSec(0.682);
export const BRICK_STACK_2 = TSec(0.713);
export const BRICK_STACK_3 = TSec(0.744);
export const BRICK_STACK_4 = TSec(0.775);
export const SHADOW_DROP   = TSec(0.805);

export const mansionBuildAt = (t: number, id?: number): number => {
  if (id === 1) return 1;
  if (id === 2 || id === 3) return 0;
  if (id !== undefined && id >= 5) return 1;
  const t0 = TSec(0.345), t1 = MANSION_THUD;
  if (t <= t0) return 0;
  if (t >= t1) return 1;
  return easeOut((t - t0) / (t1 - t0));
};

export const skinnyBuildAt = (t: number, id?: number): number => {
  if (id === 1) return 1;
  if (id !== undefined && id >= 2 && id <= 6) return 0;
  if (id !== undefined && id >= 8) return 1;
  const t0 = TSec(0.66), t1 = TSec(0.785);
  if (t <= t0) return 0;
  if (t >= t1) return 1;
  const raw = clamp01((t - t0) / (t1 - t0)) * 4;
  const fl = Math.min(3, Math.floor(raw));
  const local = easeOut(clamp01((raw - fl) * 1.45));
  return (fl + local) / 4;
};

export type ShotDef = { id: number; a: number; b: number; light: LightName };
export const SHOTS: ShotDef[] = [
  { id: 1, a: F(0.00), b: F(0.13), light: "day"    },
  { id: 2, a: F(0.13), b: F(0.24), light: "day"    },
  { id: 3, a: F(0.24), b: F(0.34), light: "day"    },
  { id: 4, a: F(0.34), b: F(0.48), light: "day"    },
  { id: 5, a: F(0.48), b: F(0.59), light: "day"    },
  { id: 6, a: F(0.59), b: F(0.66), light: "day"    },
  { id: 7, a: F(0.66), b: F(0.79), light: "day"    },
  { id: 8, a: F(0.79), b: F(0.87), light: "day"    },
  { id: 9, a: F(0.87), b: TOTAL,   light: "golden" },
];

export const XFADE: Record<number, number> = { 4: 6, 5: 6, 7: 6, 9: 10 };
export const FLASH_AT = F(0.13);

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2)
      return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key  = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix  = (a: Cam, b: Cam, k: number): Cam => ({
  pos:  a.pos.map((v, i)  => v + (b.pos[i]  - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run  = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 22)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 28) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++)
    s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom  = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });

const S1a = (f: number) => dolly([2.2, 2.1, -19.5], [-0.4, 3.6, -2.5], pushK(f, F(0.00), 0.0032, 0.0068, 28), { fov: 44, roll: -0.045 });
const S1b = (f: number) => dolly([0.4, 1.62, -9.8],  [0.2,  1.52, -5.4], pushK(f, F(0.065), 0.0038, 0.006, 24), { fov: 36, roll: 0.035 });

const S2a = (f: number) => zoom([-9.5, 6.8, -23.5], [-2.0, 1.4, -1.5], 46, pushK(f, F(0.13), 0.0025));
const S2b = (f: number) => dolly([-4.2, 2.0, -14.2], [-1.2, 1.48, -5.3], pushK(f, F(0.185), 0.0028), { fov: 38, roll: -0.02 });

const S3a = (f: number) => dolly([SKINNY_X + 3.8, 1.65, -11.8], [SKINNY_X + 0.6, 1.48, -5.5], pushK(f, F(0.24), 0.0028), { fov: 38, roll: -0.03 });
const S3b = (f: number) => dolly([-0.8, 1.62, -9.4], [-2.1, 1.56, -5.3], pushK(f, F(0.295), 0.0034), { fov: 34, roll: 0.035 });

const S4a = (f: number) => dolly([-6.2, 4.8, -22.5], [-2.4, 3.6, -1.0], pushK(f, F(0.34), 0.0026, 0.006, 30), { fov: 45 });
const S4b = (f: number) => dolly([3.6, 2.6, -14.0],  [-0.2, 1.6, -4.2], pushK(f, F(0.415), 0.0030), { fov: 40, roll: -0.035 });

const S5a = (f: number) => dolly([0.2, 1.62, -9.6],  [-1.6, 1.56, -5.4], pushK(f, F(0.48), 0.0032), { fov: 35, roll: 0.035 });
const S5b = (f: number) => dolly([2.9, 1.60, -9.0],  [SKINNY_X - 0.1, 1.56, -5.4], pushK(f, F(0.535), 0.0036), { fov: 34, roll: -0.035 });

const S6a = (f: number) => dolly([SKINNY_X + 1.8, 1.60, -8.8], [SKINNY_X - 0.1, 1.58, -5.4], pushK(f, F(0.59),  0.0030), { fov: 35, roll: -0.02 });
const S6b = (f: number) => dolly([SKINNY_X + 1.2, 1.62, -7.8], [SKINNY_X - 0.1, 1.62, -5.4], pushK(f, F(0.613), 0.0036), { fov: 29, roll:  0.03 });
const S6c = (f: number) => dolly([SKINNY_X + 0.6, 1.64, -7.1], [SKINNY_X - 0.1, 1.64, -5.4], pushK(f, F(0.636), 0.0046), { fov: 24, roll: -0.04 });

const S7a = (f: number) => dolly([5.2, 2.4, -20.0], [0.6, 3.0, -1.8], pushK(f, F(0.66), 0.0026), { fov: 44, roll: -0.035 });
const S7b = (f: number) => dolly([4.8, 4.8, -21.5], [0.8, 5.2, -1.2], pushK(f, F(0.71), 0.0028, 0.0055, 24), { fov: 44, roll: 0.03 });
const S7c = (f: number) => dolly([-0.8, 1.64, -9.2], [-2.0, 1.56, -5.4], pushK(f, F(0.755), 0.0038), { fov: 34, roll: -0.04 });

const S8a = (f: number) => dolly([0.8, 5.2, -15.0],  [-0.2, 4.8, -0.8], pushK(f, F(0.79), 0.0030, 0.006, 24), { fov: 40, roll: 0.03 });
const S8b = (f: number) => dolly([0.6, 1.62, -10.2], [-0.4, 1.52, -5.4], pushK(f, F(0.83), 0.0036), { fov: 36, roll: -0.035 });

const S9a = (f: number) => zoom([-6.2, 4.8, -23.5], [-0.8, 4.4, -1.2], 45, pushK(f, F(0.87), 0.0024));
const S9b = (f: number) => dolly([4.4, 1.75, -10.4], [SKINNY_X + 1.4, 1.25, -4.95], pushK(f, F(0.915), 0.0032), { fov: 36, roll: -0.025 });
const S9c = (f: number) => dolly([SKINNY_X + 0.9, 1.62, -8.2], [SKINNY_X - 0.1, 1.58, -5.4], pushK(f, F(0.955), 0.0040), { fov: 30, roll: 0.035 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: F(0.00), s: S1a }, { f: F(0.065), dur: 20, s: S1b }],
  2: [{ f: F(0.13), s: S2a }, { f: F(0.185), dur: 24, s: S2b }],
  3: [{ f: F(0.24), s: S3a }, { f: F(0.295), cut: true, s: S3b }],
  4: [{ f: F(0.34), s: S4a }, { f: F(0.415), dur: 20, s: S4b }],
  5: [{ f: F(0.48), s: S5a }, { f: F(0.535), cut: true, s: S5b }],
  6: [{ f: F(0.59), s: S6a }, { f: F(0.613), cut: true, s: S6b }, { f: F(0.636), cut: true, s: S6c }],
  7: [{ f: F(0.66), s: S7a }, { f: F(0.71), dur: 22, s: S7b }, { f: F(0.755), cut: true, s: S7c }],
  8: [{ f: F(0.79), s: S8a }, { f: F(0.83), cut: true, s: S8b }],
  9: [{ f: F(0.87), s: S9a }, { f: F(0.915), cut: true, s: S9b }, { f: F(0.955), cut: true, s: S9c }],
};

const KICKS: [number, number][] = [
  [MANSION_THUD,  1.5],
  [BRICK_STACK_1, 1.0],
  [BRICK_STACK_2, 1.1],
  [BRICK_STACK_3, 1.15],
  [BRICK_STACK_4, 1.3],
  [SHADOW_DROP,   1.1],
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.0045 };
};

export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: F(0.00), cInf: 0  },
  { f: F(0.065), dur: 18, cInf: 14 },
  { f: F(0.13), cInf: 0  },
  { f: F(0.185), dur: 20, cInf: 11 },
  { f: F(0.24), cInf: 12 },
  { f: F(0.295), cInf: 15 },
  { f: F(0.34), cInf: 0  },
  { f: F(0.415), dur: 18, cInf: 10 },
  { f: F(0.48), cInf: 14 },
  { f: F(0.535), cInf: 15 },
  { f: F(0.59), cInf: 16 },
  { f: F(0.66), cInf: 0  },
  { f: F(0.755), cInf: 15 },
  { f: F(0.79), cInf: 0  },
  { f: F(0.83), cInf: 14 },
  { f: F(0.87), cInf: 0  },
  { f: F(0.915), cInf: 13 },
  { f: F(0.955), cInf: 16 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

export type Fg = { a: number; b: number; kind: "tree" | "fence" | "bush"; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: F(0.24), b: F(0.34), kind: "bush",  pos: [SKINNY_X + 6.8, 0, -9.5], s: 1.0, yaw: 0.3  },
  { a: F(0.48), b: F(0.59), kind: "fence", pos: [MANSION_X - 3.6, 0, -7.8], s: 0.9, yaw: 0.15 },
  { a: F(0.66), b: F(0.79), kind: "tree",  pos: [MANSION_X - 5.2, 0, -12.5], s: 0.9, yaw: -0.2 },
  { a: F(0.87), b: TOTAL,   kind: "bush",  pos: [SKINNY_X + 5.8, 0, -9.8], s: 0.95, yaw: 0.4 },
];
