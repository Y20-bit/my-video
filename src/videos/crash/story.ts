// Timeline of the crash short (~63 s, 30 fps): shots synced to SCRIPT.md beats, vehicle & drop physics,
// smootherstep glides, creeping push-ins (no static holds >= 4 f), 7-frame impact flip-kicks, and thin-lens DOF.
import { LightName } from "./lights";

export const FPS = 30;
export const TOTAL = 1890; // 63.0 s
export type V3 = [number, number, number];

export const TEXAS: V3 = [180, 0, 0];
export const MIND: V3 = [-180, 0, 0];
export const ALBUM: V3 = [-180, 0, -18];
export const LAMP_AT: V3 = [5.15, 0, 5.05];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics ----------------
export const SNAP = 17.85; // bumper hits the wooden lamppost (frame ~535.5)
export const DROP_T0 = 28.8; // Texas SCAD drop starts
export const DROP_LAND = 33.7; // lands in safety net (frame 1011)

/** Story time tau for the car-crash sequence: real-time -> slow-mo stretch -> snap impact. */
export const carTau = (id: number, t: number) => {
  if (id === 1) return 16.45 + t * 0.08; // hook: frozen mid-crash moment
  if (id <= 3) return t;
  if (id === 4) return lin([[10.17, 10.17], [11.4, 12.2], [13.17, 13.45]], t);
  if (id === 5) return 13.45 + (t - 13.17) * 0.45; // slow-mo stretch (coffee & coins hang)
  if (id === 6) return lin([[17.5, 15.4], [SNAP, SNAP], [19.5, 19.5]], t);
  return t;
};

export type CarPose = { x: number; z: number; yaw: number; pitch: number; crumple: number; lampTilt: number; brake: number };
export const carPoseAt = (tau: number): CarPose => {
  // Approaches along x = 2.0 toward z = 0, slams brakes around tau = 11.2, swerves gently to lamppost at (4.2, 4.35)
  const z = lin([[3.8, -22], [7.5, -11], [10.2, -4.5], [12.8, -0.5], [15.5, 2.2], [SNAP, 3.65]], tau);
  const swerve = smooth((tau - 11.0) / (SNAP - 11.0));
  const x = 1.9 + 2.15 * swerve;
  const yaw = 0.42 * swerve; // turns nose slightly right toward corner lamppost
  const brake = tau >= 10.5 && tau < SNAP ? Math.sin(clamp01((tau - 10.5) / 1.5) * Math.PI * 0.5) * (1 - 0.3 * clamp01((tau - 15) / 3)) : 0;
  const pitch = 0.065 * brake - (tau >= SNAP ? 0.05 * Math.exp(-(tau - SNAP) * 6) * Math.sin((tau - SNAP) * 24) : 0);
  const crumple = tau >= SNAP ? clamp01((tau - SNAP) / 0.12) : 0;
  const lampTilt = tau >= SNAP ? 0.07 * Math.exp(-(tau - SNAP) * 5) * Math.sin((tau - SNAP) * 20) : 0;
  return { x, z, yaw, pitch, crumple, lampTilt, brake };
};

export const vanPoseAt = (tau: number): { x: number; z: number } => ({
  x: lin([[3.8, -32], [7.5, -18], [9.5, -6], [11.5, 1.5], [15.5, 6.2], [18.0, 14]], tau),
  z: -1.8,
});

/** Texas SCAD volunteer drop y (m): tower platform 28 m -> net at 2.6 m. */
export const dropYAt = (t: number) => {
  if (t < DROP_T0) return 28.0;
  if (t >= DROP_LAND) {
    const dt = t - DROP_LAND;
    return 2.6 - 0.65 * Math.exp(-dt * 4.2) * Math.sin(dt * 12);
  }
  const u = clamp01((t - DROP_T0) / (DROP_LAND - DROP_T0));
  return 28.0 - 25.4 * (u * u);
};

// ---------------- shots ----------------
export type SceneZone = "town" | "texas" | "brain" | "album";
export type ShotDef = { id: number; a: number; b: number; light: LightName; zone: SceneZone };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 115, light: "day", zone: "town" },       // Hook: frozen windshield CU + floating coffee
  { id: 2, a: 115, b: 225, light: "day", zone: "town" },     // Setting: Tuesday morning, Leo driving hatchback
  { id: 3, a: 225, b: 305, light: "day", zone: "town" },     // Action 1: Van runs red light
  { id: 4, a: 305, b: 395, light: "day", zone: "town" },     // Action 2: Brakes slam, world stretches
  { id: 5, a: 395, b: 525, light: "day", zone: "town" },     // Action 3: Coffee & coins float past Leo's nose
  { id: 6, a: 525, b: 585, light: "day", zone: "town" },     // Snap: Bumper kisses wooden lamppost
  { id: 7, a: 585, b: 710, light: "day", zone: "town" },     // Deadpan: Nobody's hurt / swore it lasted ten
  { id: 8, a: 710, b: 860, light: "golden", zone: "texas" }, // Mystery & Texas 2007 tower + wrist screen prep
  { id: 9, a: 860, b: 1250, light: "golden", zone: "texas" }, // Fall w/ chronometer, net bounce, 36% overestimate
  { id: 10, a: 1250, b: 1500, light: "night", zone: "brain" }, // You see: amygdala alarm bell rings in brain
  { id: 11, a: 1500, b: 1750, light: "night", zone: "album" }, // Photo album analogy: 2 dull vs 50 crisp stack
  { id: 12, a: 1750, b: TOTAL, light: "day", zone: "town" },   // Callback twist: spilled coffee & lamppost
];

export const XFADE: Record<number, number> = { 8: 8, 10: 8, 11: 6, 12: 8 };
export const FLASH_AT = 115;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// ---- Shot framings (f -> Cam) ----
// Shot 1: Hook — outside Leo's windshield looking in at Leo & floating coffee/coins
const S1a = (f: number) => {
  const cp = carPoseAt(carTau(1, T(f)));
  return dolly([cp.x + 1.1, 1.55, cp.z + 3.4], [cp.x + 0.15, 1.15, cp.z + 0.1], pushK(f, 0, 0.0028), { fov: 40, roll: -0.04 });
};
const S1b = (f: number) => {
  const cp = carPoseAt(carTau(1, T(f)));
  return dolly([cp.x + 0.35, 1.32, cp.z + 2.35], [cp.x + 0.1, 1.18, cp.z + 0.05], pushK(f, 42, 0.003, 0.006, 30), { fov: 36, roll: 0.045 });
};

// Shot 2: Town morning — wide street -> glides beside Leo's hatchback
const S2a = (f: number) => zoom([11.5, 6.2, -26], [1.5, 2.2, -6], 44, pushK(f, 115, 0.002));
const S2b = (f: number) => {
  const cp = carPoseAt(carTau(2, T(f)));
  return dolly([cp.x + 3.8, 1.75, cp.z + 3.6], [cp.x, 1.15, cp.z + 0.2], pushK(f, 165, 0.0025), { fov: 38 });
};

// Shot 3: Red light + Delivery van bursting through intersection
const S3a = (f: number) => dolly([-9.5, 2.2, 8.2], [-3.5, 2.3, -2.5], pushK(f, 225, 0.0025), { fov: 42, roll: -0.03 });
const S3b = (f: number) => {
  const vp = vanPoseAt(carTau(3, T(f)));
  return dolly([vp.x + 5.8, 1.9, 6.2], [vp.x + 0.8, 1.3, vp.z], pushK(f, 260, 0.003), { fov: 40, roll: 0.04 });
};

// Shot 4: Brakes slam — low front-3/4 of Leo's hatchback pitching forward
const S4a = (f: number) => {
  const cp = carPoseAt(carTau(4, T(f)));
  return dolly([cp.x + 3.2, 1.05, cp.z + 4.4], [cp.x, 1.0, cp.z + 0.3], pushK(f, 305, 0.0025, 0.0055, 28), { fov: 39, roll: -0.06 });
};

// Shot 5: Macro slow-mo — coffee mug, droplets, and coins spinning past Leo's nose
const S5a = (f: number) => {
  const cp = carPoseAt(carTau(5, T(f)));
  return dolly([cp.x + 1.5, 1.48, cp.z + 2.45], [cp.x + 0.15, 1.24, cp.z + 0.35], pushK(f, 395, 0.0025), { fov: 34, roll: 0.045 });
};
const S5b = (f: number) => {
  const cp = carPoseAt(carTau(5, T(f)));
  return dolly([cp.x - 0.7, 1.38, cp.z + 2.05], [cp.x + 0.25, 1.26, cp.z + 0.15], pushK(f, 455, 0.0022), { fov: 32, roll: -0.03 });
};

// Shot 6: Crunch! Bumper kisses wooden lamppost
const S6a = (f: number) => dolly([8.6, 2.1, 1.4], [4.4, 1.3, 4.9], pushK(f, 525, 0.003), { fov: 40, roll: 0.05 });

// Shot 7: Deadpan double line — Leo standing by lamppost & pointing at watch
const S7a = (f: number) => dolly([8.8, 1.75, 1.0], [5.8, 1.3, 4.6], pushK(f, 585, 0.002), { fov: 40, roll: -0.025 });
const S7b = (f: number) => dolly([8.2, 1.65, 1.6], [6.2, 1.35, 4.5], pushK(f, 645, 0.0025), { fov: 36, roll: 0.04 });

// Shot 8: Texas 2007 SCAD tower (golden) -> Eagleman strapping watch on volunteer
const S8a = (f: number) => zoom([TEXAS[0] - 16, 6.5, -34], [TEXAS[0], 14, 4], 44, pushK(f, 704, 0.0022));
const S8b = (f: number) => dolly([TEXAS[0] - 2.6, 1.75, -13.8], [TEXAS[0] + 0.2, 1.35, -9.2], pushK(f, 790, 0.0025), { fov: 36 });

// Shot 9: Wrist chronometer CU during fall -> vertical drop alongside volunteer -> 36% longer post-drop
const S9a = (f: number) => {
  const y = dropYAt(T(f));
  return dolly([TEXAS[0] - 1.6, y + 1.25, -3.2], [TEXAS[0] - 0.1, y + 1.18, 0], pushK(f, 860, 0.0025), { fov: 34, roll: -0.045 });
};
const S9b = (f: number) => {
  const y = dropYAt(T(f));
  return dolly([TEXAS[0] + 6.5, y + 2.4, -10.5], [TEXAS[0], y + 0.8, 0], pushK(f, 940, 0.002), { fov: 44, roll: 0.05 });
};
const S9c = (f: number) => dolly([TEXAS[0] - 2.4, 1.7, -14.8], [TEXAS[0] + 0.2, 1.25, -10.2], pushK(f, 1025, 0.0025, 0.006, 32), { fov: 38 });

// Shot 10: Night-blue brain/amygdala dome
const S10a = (f: number) => dolly([MIND[0] + 4.5, 3.6, -9.5], [MIND[0], 2.5, 0], pushK(f, 1244, 0.0022), { fov: 40 });
const S10b = (f: number) => dolly([MIND[0] + 1.4, 2.75, -5.6], [MIND[0], 2.55, 0], pushK(f, 1365, 0.0028, 0.006, 35), { fov: 36, roll: -0.03 });

// Shot 11: Night-blue photo album analogy (2 dull snapshots vs 50 crisp Polaroid tower)
const S11a = (f: number) => dolly([ALBUM[0] - 1.8, 3.1, -24.5], [ALBUM[0] - 1.2, 1.25, ALBUM[2]], pushK(f, 1495, 0.002), { fov: 40 });
const S11b = (f: number) => dolly([ALBUM[0] + 2.2, 2.9, -24.8], [ALBUM[0] + 1.4, 1.75, ALBUM[2]], pushK(f, 1585, 0.0026, 0.006, 32), { fov: 42, roll: 0.035 });

// Shot 12: Callback twist — sunny corner, coffee stain on car seat + unbothered lamppost
const S12a = (f: number) => dolly([8.4, 1.7, 1.2], [5.0, 1.0, 4.4], pushK(f, 1744, 0.0025), { fov: 38 });
const S12b = (f: number) => dolly([9.6, 2.5, -1.2], [4.8, 1.4, 4.6], pushK(f, 1825, 0.0018), { fov: 42 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 42, dur: 28, s: S1b }],
  2: [{ f: 115, s: S2a }, { f: 165, dur: 26, s: S2b }],
  3: [{ f: 225, s: S3a }, { f: 260, dur: 22, s: S3b }],
  4: [{ f: 305, s: S4a }, { f: 345, dur: 24, s: rolled(S4a, 0.04) }],
  5: [{ f: 395, s: S5a }, { f: 455, dur: 26, s: S5b }],
  6: [{ f: 525, s: S6a }],
  7: [{ f: 585, s: S7a }, { f: 645, dur: 22, s: S7b }],
  8: [{ f: 704, s: S8a }, { f: 790, cut: true, s: S8b }],
  9: [{ f: 860, s: S9a }, { f: 940, cut: true, s: S9b }, { f: 1025, cut: true, s: S9c }],
  10: [{ f: 1244, s: S10a }, { f: 1365, dur: 28, s: S10b }],
  11: [{ f: 1495, s: S11a }, { f: 1585, dur: 24, s: S11b }],
  12: [{ f: 1744, s: S12a }, { f: 1825, dur: 26, s: S12b }],
};

const KICKS: [number, number][] = [[SNAP, 1.35], [DROP_LAND, 1.1]];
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
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 14 },                   // Hook windshield CU
  { f: 115, cInf: 0 },                  // Town morning wide
  { f: 165, dur: 26, cInf: 9 },         // Car MS
  { f: 225, cInf: 6 },                  // Red light + van
  { f: 305, cInf: 10 },                 // Brakes slam
  { f: 395, cInf: 15 },                 // Coffee & coins macro slow-mo
  { f: 525, cInf: 0 },                  // Impact crunch sharp
  { f: 585, cInf: 11 },                 // Deadpan Leo MS
  { f: 710, cInf: 0 },                  // Texas tower wide
  { f: 790, cInf: 11 },                 // Eagleman & volunteer watch strap CU
  { f: 860, cInf: 14 },                 // Wrist chronometer CU
  { f: 940, cInf: 0 },                  // Free fall wide
  { f: 1025, cInf: 10 },                // Post-drop 36% longer
  { f: 1250, cInf: 12 },                // Amygdala bell CU
  { f: 1500, cInf: 9 },                 // Photo album stacks
  { f: 1750, cInf: 11 },                // Callback coffee stain
  { f: 1825, dur: 26, cInf: 0 },        // Final pull-out sharp
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

export type Fg = { a: number; b: number; kind: "bush" | "cactus" | "polaroid"; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 585, b: 710, kind: "bush", pos: [7.6, 0.14, 2.2], s: 0.75, yaw: 0.4 },
  { a: 710, b: 860, kind: "cactus", pos: [TEXAS[0] - 8.5, 0, -21.5], s: 1.4, yaw: 0.3 },
  { a: 1500, b: 1750, kind: "polaroid", pos: [ALBUM[0] + 0.3, 0.9, -22.2], s: 0.55, yaw: -0.25 },
];
