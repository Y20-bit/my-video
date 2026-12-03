import * as THREE from "three";
import { LightMode } from "./lights";
import { BEATS, FPS, TOTAL_FRAMES } from "./timing";

export { BEATS, FPS, TOTAL_FRAMES };

export type WorldZone = "underwater" | "harbor" | "pool" | "office";

export interface ShotDef {
  id: string;
  s: number;
  e: number;
  zone: WorldZone;
  light: LightMode;
  subjectPos: [number, number, number];
}

export const POOL_ORIGIN: [number, number, number] = [80, 0, 0];
export const OFFICE_ORIGIN: [number, number, number] = [160, 0, 0];

export const SHOTS: ShotDef[] = [
  // 1. Underwater Hook: Sunken 5,000-ton ship + 27M white spheres swirling up (-Z ocean clear view)
  { id: "hook_underwater", s: BEATS.hookStart, e: BEATS.harborCut, zone: "underwater", light: "underwater", subjectPos: [-0.5, -2.5, -2.4] },
  // 2. 1964 Kuwait Harbor & Sunken Ship beside Main Dock (elevated seaward overview)
  { id: "harbor_overview", s: BEATS.harborCut, e: BEATS.craneCut, zone: "harbor", light: "day", subjectPos: [-1.0, 0.8, 0.5] },
  // 3. Heavy Salvage Cranes Haul & Steel Cables SNAP (unobstructed east harbor profile)
  { id: "crane_snap", s: BEATS.craneCut, e: BEATS.panicCut, zone: "harbor", light: "day", subjectPos: [-3.4, 2.2, 0.6] },
  // 4. Wreck Blocks Port & Officials Panic on Pier
  { id: "pier_panic", s: BEATS.panicCut, e: BEATS.karlEnterCut, zone: "harbor", light: "day", subjectPos: [-0.2, 2.55, 4.6] },
  // 5. Enter Karl with Wheelbarrow of White Foam Spheres
  { id: "karl_enters", s: BEATS.karlEnterCut, e: BEATS.bossLookCut, zone: "harbor", light: "day", subjectPos: [-1.2, 2.55, 4.9] },
  // 6. Harbor Boss Laughs ("Are you building a giant ball pit?")
  { id: "boss_laughs", s: BEATS.bossLookCut, e: BEATS.karlHoseCut, zone: "harbor", light: "day", subjectPos: [0.4, 2.60, 4.9] },
  // 7. Karl Hooks Giant Hoses & Starts Diesel Pump
  { id: "karl_pumping", s: BEATS.karlHoseCut, e: BEATS.blizzardCut, zone: "harbor", light: "day", subjectPos: [1.5, 2.55, 4.2] },
  // 8. Endless Blizzard of White Spheres Underwater
  { id: "blizzard_under", s: BEATS.blizzardCut, e: BEATS.crowdBetCut, zone: "underwater", light: "underwater", subjectPos: [-0.8, -3.0, -3.2] },
  // 9. Crowds Bet Against Karl on Pier
  { id: "crowd_bet", s: BEATS.crowdBetCut, e: BEATS.mysteryCut, zone: "harbor", light: "day", subjectPos: [4.5, 2.55, 4.9] },
  // 10. Mystery: 1 Tiny Ball vs 5,000 Tons Steel
  { id: "mystery_scale", s: BEATS.mysteryCut, e: BEATS.poolCut, zone: "underwater", light: "underwater", subjectPos: [-4.4, -2.05, -7.8] },
  // 11. Pool Analogy: Beach Ball Pushed Underwater
  { id: "pool_analogy", s: BEATS.poolCut, e: BEATS.hullPackCut, zone: "pool", light: "pool", subjectPos: [POOL_ORIGIN[0], -0.35, 0.0] },
  // 12. Cutaway: 27 Million Air Pockets Under Ship's Ceiling Shoving Upward (-Z open hold at y=-5.25!)
  { id: "hull_pack", s: BEATS.hullPackCut, e: BEATS.suddenlyCut, zone: "underwater", light: "underwater", subjectPos: [-1.1, -5.25, -2.2] },
  // 13. Suddenly: 5,000-Ton Ship Shoots Straight to Surface Like Giant Cork
  { id: "ship_breach", s: BEATS.suddenlyCut, e: BEATS.harborSavedCut, zone: "harbor", light: "day", subjectPos: [-0.8, 0.6, -2.2] },
  // 14. Golden Celebration: Karl Saves the Harbor
  { id: "harbor_saved", s: BEATS.harborSavedCut, e: BEATS.patentCut, zone: "harbor", light: "golden", subjectPos: [0.0, 2.55, 4.6] },
  // 15. Patent Office Rejection & 1949 Comic Book Duck
  { id: "patent_comic", s: BEATS.patentCut, e: TOTAL_FRAMES, zone: "office", light: "office", subjectPos: [OFFICE_ORIGIN[0] + 0.1, 1.0, 0.14] },
];

export const XFADE: Array<{ frame: number; dur: number }> = [
  { frame: BEATS.blizzardCut, dur: 8 },
  { frame: BEATS.crowdBetCut, dur: 8 },
  { frame: BEATS.poolCut, dur: 10 },
  { frame: BEATS.hullPackCut, dur: 8 },
  { frame: BEATS.suddenlyCut, dur: 8 },
  { frame: BEATS.harborSavedCut, dur: 10 },
  { frame: BEATS.patentCut, dur: 10 },
];

export const FLASH_AT: readonly number[] = [BEATS.harborCut, BEATS.shipBreach];

export interface Kick {
  f: number;
  ampY: number;
  ampRot: number;
  dur: number;
}

export const KICKS: readonly Kick[] = [
  { f: BEATS.hookBallsReveal, ampY: 0.07, ampRot: 0.012, dur: 6 },
  { f: BEATS.cableSnap, ampY: 0.24, ampRot: 0.040, dur: 8 },
  { f: BEATS.bossLaugh, ampY: 0.06, ampRot: 0.014, dur: 5 },
  { f: BEATS.pumpStart, ampY: 0.09, ampRot: 0.016, dur: 6 },
  { f: BEATS.waterShove, ampY: 0.12, ampRot: 0.022, dur: 7 },
  { f: BEATS.shipBreach, ampY: 0.28, ampRot: 0.044, dur: 9 },
  { f: BEATS.rejectStamp, ampY: 0.18, ampRot: 0.032, dur: 7 },
];

export function shotAt(f: number): ShotDef {
  for (let i = 0; i < SHOTS.length; i++) {
    if (f >= SHOTS[i].s && f < SHOTS[i].e) return SHOTS[i];
  }
  return SHOTS[SHOTS.length - 1];
}

export function xfadeAt(f: number): { fromF: number; toF: number; mix: number } | null {
  for (const x of XFADE) {
    const half = x.dur * 0.5;
    if (f >= x.frame - half && f <= x.frame + half) {
      const mix = clamp01((f - (x.frame - half)) / x.dur);
      return {
        fromF: Math.max(0, Math.floor(x.frame - 1)),
        toF: Math.min(TOTAL_FRAMES - 1, Math.ceil(x.frame + 1)),
        mix,
      };
    }
  }
  return null;
}

export function flashAt(f: number): number {
  let maxA = 0;
  for (const ff of FLASH_AT) {
    const d = Math.abs(f - ff);
    if (d <= 3.5) {
      maxA = Math.max(maxA, 1 - d / 4.0);
    }
  }
  return maxA;
}

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

export function smootherstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / Math.max(1e-5, b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface CamPose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
}

function makeCam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): CamPose {
  return {
    pos: new THREE.Vector3(px, py, pz),
    look: new THREE.Vector3(lx, ly, lz),
    fov,
    roll: 0,
  };
}

function lerpCam(a: CamPose, b: CamPose, t: number): CamPose {
  return {
    pos: a.pos.clone().lerp(b.pos, t),
    look: a.look.clone().lerp(b.look, t),
    fov: lerp(a.fov, b.fov, t),
    roll: lerp(a.roll, b.roll, t),
  };
}

function pushHold(base: CamPose, localF: number, ratePerFrame: number): CamPose {
  const dir = base.look.clone().sub(base.pos).normalize();
  return {
    pos: base.pos.clone().addScaledVector(dir, localF * ratePerFrame),
    look: base.look.clone(),
    fov: base.fov,
    roll: base.roll,
  };
}

function orbitCam(
  center: [number, number, number],
  radius: number,
  heightY: number,
  ang0Deg: number,
  ang1Deg: number,
  u: number,
  fov = 42,
  roll = 0
): CamPose {
  const ang = (lerp(ang0Deg, ang1Deg, u) * Math.PI) / 180;
  return {
    pos: new THREE.Vector3(center[0] + Math.cos(ang) * radius, heightY, center[2] + Math.sin(ang) * radius),
    look: new THREE.Vector3(center[0], center[1], center[2]),
    fov,
    roll,
  };
}

function addKick(cam: CamPose, f: number): CamPose {
  let offY = 0;
  let roll = 0;
  for (const k of KICKS) {
    const df = f - k.f;
    if (df >= 0 && df < k.dur) {
      const env = Math.exp(-df * 0.42);
      const sign = df % 2 === 0 ? 1 : -1;
      offY += sign * k.ampY * env;
      roll += -sign * k.ampRot * env;
    }
  }
  cam.pos.y += offY;
  cam.look.y += offY * 0.35;
  cam.roll += roll;
  return cam;
}

export function cameraAt(f: number): CamPose {
  let cam: CamPose;

  // 1. HOOK UNDERWATER (0..harborCut) - Unobstructed ocean (-Z) sweep toward sunken ship & rising spheres
  if (f < BEATS.harborCut) {
    const t = f / BEATS.harborCut;
    const u = smootherstep(0, 1, t);
    const r = lerp(14.5, 11.2, u);
    const y = lerp(-2.2, -3.2, u);
    cam = orbitCam([1.4, -3.0, -2.4], r, y, -42, -98, u, lerp(44, 39, u), lerp(-0.035, 0.025, u));
    if (f >= BEATS.hookBallsReveal) {
      const k = smootherstep(BEATS.hookBallsReveal, BEATS.harborCut - 6, f);
      cam = lerpCam(cam, makeCam(4.8, -2.9, -11.4, -0.4, -3.1, -2.4, 38), k * 0.55);
    }
  }
  // 2. HARBOR OVERVIEW & SUNKEN SHIP (harborCut..craneCut) - Elevated seaward harbor overview
  else if (f < BEATS.craneCut) {
    const a0 = makeCam(15.2, 6.8, -11.2, -1.0, 0.8, 0.5, 44);
    a0.roll = -0.025;
    const a1 = makeCam(9.4, 5.0, -8.8, -1.2, 0.4, 0.2, 41);
    a1.roll = 0.02;
    const u = smootherstep(BEATS.harborCut, BEATS.craneCut - 10, f);
    cam = pushHold(lerpCam(a0, a1, u), f - BEATS.harborCut, 0.008);
  }
  // 3. CRANE STRAIN & CABLE SNAP (craneCut..panicCut) - Full cab + gantry + boom + cables + sparks in frame!
  else if (f < BEATS.panicCut) {
    if (f < BEATS.cableSnap) {
      const c0 = makeCam(10.6, 5.2, -7.2, -2.4, 2.7, -1.2, 46);
      c0.roll = -0.025;
      const c1 = makeCam(9.4, 4.9, -6.2, -2.4, 2.6, -1.2, 45);
      c1.roll = 0.025;
      cam = lerpCam(c0, c1, smootherstep(BEATS.craneCut, BEATS.cableSnap, f));
    } else {
      const cSnap = makeCam(9.8, 5.0, -6.4, -2.5, 2.8, -1.4, 46);
      cSnap.roll = -0.038;
      cam = pushHold(cSnap, f - BEATS.cableSnap, 0.020);
    }
  }
  // 4. PORT BLOCKED & OFFICIALS PANIC (panicCut..karlEnterCut)
  else if (f < BEATS.karlEnterCut) {
    const c0 = makeCam(5.0, 3.1, 10.8, -0.2, 2.50, 4.7, 44);
    const c1 = makeCam(3.6, 2.95, 10.6, -0.2, 2.55, 4.7, 44);
    cam = pushHold(lerpCam(c0, c1, smootherstep(BEATS.panicCut, BEATS.karlEnterCut - 6, f)), f - BEATS.panicCut, 0.010);
  }
  // 5. ENTER KARL & WHEELBARROW (karlEnterCut..bossLookCut) - Full Karl + entire wheelbarrow cleanly inside margins!
  else if (f < BEATS.bossLookCut) {
    const cEnter = makeCam(-4.8, 2.95, 12.6, -2.6, 2.62, 4.9, 46);
    const cWheel = makeCam(-0.45, 2.95, 13.5, -0.45, 2.62, 4.9, 46);
    const u = smootherstep(BEATS.karlEnterCut, BEATS.wheelbarrowReveal + 24, f);
    cam = pushHold(lerpCam(cEnter, cWheel, u), f - BEATS.karlEnterCut, 0.010);
  }
  // 6. HARBOR BOSS LAUGHS (bossLookCut..karlHoseCut) - Full framing of Karl, Wheelbarrow, Laughing Boss & "HAHA!"
  else if (f < BEATS.karlHoseCut) {
    const c0 = makeCam(-0.42, 2.98, 13.5, -0.45, 2.65, 4.9, 47);
    const c1 = makeCam(-0.25, 2.96, 13.3, -0.45, 2.65, 4.9, 47);
    c1.roll = -0.022;
    cam = pushHold(lerpCam(c0, c1, smootherstep(BEATS.bossLookCut, BEATS.bossLaugh + 16, f)), f - BEATS.bossLookCut, 0.011);
  }
  // 7. KARL HOOKS GIANT HOSES & PUMPS (karlHoseCut..blizzardCut) - Karl + full diesel blower + PSI dial + hoses!
  else if (f < BEATS.blizzardCut) {
    const c0 = makeCam(-0.2, 3.30, 10.6, 1.0, 2.55, 4.2, 44);
    const c1 = makeCam(1.4, 3.45, 9.9, 1.1, 2.55, 4.2, 44);
    c1.roll = 0.022;
    cam = pushHold(lerpCam(c0, c1, smootherstep(BEATS.pumpStart, BEATS.blizzardCut - 8, f)), f - BEATS.karlHoseCut, 0.010);
  }
  // 8. ENDLESS BLIZZARD UNDERWATER (blizzardCut..crowdBetCut) - Open -Z ocean looking under hull & nozzles
  else if (f < BEATS.crowdBetCut) {
    const u = smootherstep(BEATS.blizzardCut, BEATS.crowdBetCut, f);
    cam = lerpCam(
      makeCam(3.8, -2.7, -10.2, -0.8, -3.0, -2.8, 42),
      makeCam(-1.4, -3.2, -8.8, -0.8, -2.9, -2.8, 39),
      u
    );
  }
  // 9. CROWD BETS AGAINST HIM (crowdBetCut..mysteryCut) - Generous headroom for Boss, crowd & "10:1" bubble
  else if (f < BEATS.mysteryCut) {
    const c0 = makeCam(4.6, 2.95, 11.4, 4.5, 2.62, 4.9, 44);
    cam = pushHold(c0, f - BEATS.crowdBetCut, 0.018);
  }
  // 10. MYSTERY SCALE: 1 BALL VS 5,000 TONS (mysteryCut..poolCut) - Open -Z with foreground heroBall + full steel hull!
  else if (f < BEATS.poolCut) {
    const u = smootherstep(BEATS.mysteryCut, BEATS.poolCut, f);
    cam = lerpCam(
      makeCam(-9.0, -1.8, -12.8, 0.4, -1.9, -2.4, 44),
      makeCam(-7.4, -2.0, -11.4, 0.4, -1.9, -2.4, 43),
      u
    );
  }
  // 11. SWIMMING POOL ANALOGY (poolCut..hullPackCut)
  else if (f < BEATS.hullPackCut) {
    const px = POOL_ORIGIN[0];
    const c0 = makeCam(px - 0.8, 2.25, 6.2, px, 0.35, 0.0, 42);
    const c1 = makeCam(px + 1.0, 1.55, 5.2, px, -0.45, 0.0, 41);
    c1.roll = 0.022;
    const u = smootherstep(BEATS.poolCut + 8, BEATS.oneBallPush + 24, f);
    cam = pushHold(lerpCam(c0, c1, u), f - BEATS.poolCut, 0.009);
  }
  // 12. 27M AIR POCKETS UNDER HULL CEILING (hullPackCut..suddenlyCut) - Dead-on eye-level inside -Z cutaway cargo hold!
  else if (f < BEATS.suddenlyCut) {
    const u = smootherstep(BEATS.hullPackCut, BEATS.suddenlyCut, f);
    cam = lerpCam(
      makeCam(-2.2, -5.15, -10.8, -1.1, -5.25, -2.2, 42),
      makeCam(-0.6, -5.15, -9.8, -1.1, -5.25, -2.2, 41),
      u
    );
  }
  // 13. GIANT CORK BREACH! (suddenlyCut..harborSavedCut) - Wide-open seaward bow hero breach shot!
  else if (f < BEATS.harborSavedCut) {
    const u = smootherstep(BEATS.shipBreach - 6, BEATS.shipBreach + 32, f);
    const cLow = makeCam(13.8, 2.1, -10.8, -0.8, -0.2, -2.4, 44);
    cLow.roll = -0.035;
    const cHigh = makeCam(16.2, 5.2, -13.6, -0.8, 1.4, -2.4, 45);
    cHigh.roll = 0.028;
    cam = pushHold(lerpCam(cLow, cHigh, u), f - BEATS.suddenlyCut, 0.012);
  }
  // 14. GOLDEN VICTORY: KARL SAVES THE HARBOR (harborSavedCut..patentCut) - Full cast + proud surfaced ship!
  else if (f < BEATS.patentCut) {
    const c0 = makeCam(0.0, 3.40, 14.6, 0.0, 2.55, 2.4, 48);
    cam = pushHold(c0, f - BEATS.harborSavedCut, 0.016);
  }
  // 15. PATENT REJECTED & 1949 COMIC DUCK -> LOOP (patentCut..TOTAL_FRAMES)
  else {
    const ox = OFFICE_ORIGIN[0];
    if (f < BEATS.comicCut) {
      const cDesk = makeCam(ox - 0.55, 2.02, 2.65, ox - 0.05, 1.32, -0.1, 38);
      const cPaper = makeCam(ox - 0.25, 1.88, 1.96, ox - 0.14, 1.15, -0.05, 38);
      const u = smootherstep(BEATS.patentCut, BEATS.rejectStamp + 10, f);
      cam = pushHold(lerpCam(cDesk, cPaper, u), f - BEATS.patentCut, 0.008);
    } else if (f < BEATS.loopOutro) {
      const cComic = makeCam(ox + 0.30, 1.92, 2.18, ox + 0.30, 1.16, -0.06, 45);
      cComic.roll = -0.016;
      const cZoom = makeCam(ox + 0.32, 1.82, 1.96, ox + 0.32, 1.12, -0.04, 44);
      cZoom.roll = 0.008;
      const tRaw = clamp01((f - BEATS.comicCut) / Math.max(1, BEATS.loopOutro - BEATS.comicCut));
      const uComic = tRaw * 0.25 + smootherstep(BEATS.comicCut, BEATS.loopOutro, f) * 0.75;
      cam = lerpCam(cComic, cZoom, uComic);
    } else {
      const cEnd = makeCam(ox + 0.32, 1.82, 1.96, ox + 0.32, 1.12, -0.04, 44);
      cam = pushHold(cEnd, f - BEATS.loopOutro, 0.016);
    }
  }

  return addKick(cam, f);
}

/** Tuple adapter for frozen-camera audit script */
export function camAt(f: number): { pos: [number, number, number]; look: [number, number, number]; fov: number; roll: number } {
  const c = cameraAt(f);
  return {
    pos: [c.pos.x, c.pos.y, c.pos.z],
    look: [c.look.x, c.look.y, c.look.z],
    fov: c.fov,
    roll: c.roll,
  };
}

export interface DofSetting {
  focusM: number;
  cInf: number;
}

export function dofAt(f: number, cp: CamPose): DofSetting {
  const s = shotAt(f);
  const sub = new THREE.Vector3(...s.subjectPos);
  const fwd = cp.look.clone().sub(cp.pos).normalize();
  const dist = Math.max(0.4, sub.sub(cp.pos).dot(fwd));

  let cInf = 0;
  if (s.id === "harbor_overview" || s.id === "pier_panic" || s.id === "ship_breach" || s.id === "crane_snap") cInf = 0;
  else if (s.id === "karl_enters" || s.id === "boss_laughs" || s.id === "crowd_bet") cInf = 7.5;
  else if (s.id === "patent_comic") cInf = 8.0;
  else if (s.id === "pool_analogy") cInf = 6.5;
  else if (s.id === "harbor_saved") cInf = 5.5;
  else if (s.id === "hook_underwater" || s.id === "blizzard_under" || s.id === "hull_pack") cInf = 4.0;
  else cInf = 3.5;

  return { focusM: dist, cInf };
}

export interface ShipSimState {
  shipY: number;
  shipRoll: number;
  shipPitch: number;
  hullCutaway: number;
  craneTension: number;
  craneSnapped: boolean;
  snapTime: number;
  pumpActive: boolean;
  ballCount: number;
  ballProgress: number;
  poolBallY: number;
  poolWaterRise: number;
  poolForceGlow: number;
  stampDown: number;
  stamped: boolean;
}

export function shipStateAt(f: number): ShipSimState {
  // Crane strain -> snap at cableSnap
  const craneSnapped = f >= BEATS.cableSnap;
  const snapTime = craneSnapped ? (f - BEATS.cableSnap) / FPS : -1;
  const craneTension = f >= BEATS.craneCut && f < BEATS.cableSnap
    ? smootherstep(BEATS.craneCut, BEATS.cableSnap, f)
    : 0;

  // Pump active from pumpStart through shipBreach
  const pumpActive = f >= BEATS.pumpStart && f < BEATS.harborSavedCut;
  const ballProgress = f < BEATS.pumpStart
    ? 0
    : clamp01((f - BEATS.pumpStart) / Math.max(1, BEATS.suddenlyCut - BEATS.pumpStart));
  const ballCount = f < BEATS.harborCut
    ? 27_000_000
    : Math.round(27_000_000 * Math.pow(ballProgress, 0.85));

  // Hull cutaway open during hullPackCut..suddenlyCut
  const hullCutaway = f >= BEATS.hullPackCut && f < BEATS.suddenlyCut
    ? smootherstep(BEATS.hullPackCut, BEATS.hullPackCut + 18, f)
    : 0;

  // Ship depth & buoyant breach physics
  let shipY = -4.6;
  let shipRoll = -0.34;
  let shipPitch = 0.08;

  if (f >= BEATS.craneCut && f < BEATS.cableSnap) {
    // Crane lifts slightly & vibrates before snapping back down
    const lift = craneTension * 0.42;
    shipY += lift + Math.sin(f * 1.4) * 0.04 * craneTension;
    shipRoll += lift * 0.08;
  } else if (craneSnapped && snapTime < 1.2) {
    // Drops back onto seabed with damped bounce
    const drop = Math.exp(-snapTime * 4.5) * Math.cos(snapTime * 14) * 0.35;
    shipY += Math.max(-0.15, drop);
  }

  if (f >= BEATS.waterShove && f < BEATS.suddenlyCut) {
    // Shuddering before breaking seabed suction
    const sh = clamp01((f - BEATS.waterShove) / (BEATS.suddenlyCut - BEATS.waterShove));
    shipY += sh * 0.45 + Math.sin(f * 1.7) * 0.06 * sh;
    shipRoll += Math.sin(f * 1.3) * 0.03 * sh;
  } else if (f >= BEATS.suddenlyCut && f < BEATS.harborSavedCut) {
    const dt = (f - BEATS.shipBreach) / FPS;
    if (dt < 0) {
      // Pre-breach upward acceleration under water
      const pre = clamp01((f - BEATS.suddenlyCut) / Math.max(1, BEATS.shipBreach - BEATS.suddenlyCut));
      shipY = lerp(-4.3, -1.8, pre * pre);
      shipRoll = lerp(-0.32, -0.18, pre);
      shipPitch = lerp(0.08, -0.12, pre);
    } else {
      // Shoots straight out of water & settles via damped heave oscillation!
      const settle = 1 - Math.exp(-dt * 2.4) * Math.cos(dt * 4.8);
      shipY = lerp(-1.8, 0.05, settle) + Math.sin(dt * 2.1) * 0.06;
      shipRoll = lerp(-0.18, 0.0, settle) + Math.sin(dt * 2.6) * 0.035 * Math.exp(-dt * 1.2);
      shipPitch = -0.14 * Math.exp(-dt * 2.2) * Math.cos(dt * 4.2);
    }
  } else if (f >= BEATS.harborSavedCut) {
    // Calmly floating upright at pier
    const t = f / FPS;
    shipY = 0.04 + Math.sin(t * 1.4) * 0.05;
    shipRoll = Math.sin(t * 1.1) * 0.018;
    shipPitch = Math.cos(t * 0.9) * 0.012;
  }

  // Swimming pool beach-ball Archimedes bounce physics
  let poolBallY = 0.42;
  let poolWaterRise = 0;
  let poolForceGlow = 0;
  if (f >= BEATS.poolCut && f < BEATS.hullPackCut) {
    const tPush = (f - BEATS.poolCut) / FPS;
    const tOne = (f - BEATS.oneBallPush) / FPS;
    if (tOne < 0.7) {
      const push = smootherstep(0.2, 2.2, tPush);
      poolBallY = lerp(0.45, -0.78, push);
      poolWaterRise = push * 0.09;
      poolForceGlow = push;
    } else {
      // Released! Shoots upward and bobs on surface
      const rel = tOne - 0.7;
      const spring = 1 - Math.exp(-rel * 3.2) * Math.cos(rel * 8.5);
      poolBallY = lerp(-0.78, 0.36, spring);
      poolWaterRise = lerp(0.09, 0.01, clamp01(rel * 1.8));
      poolForceGlow = Math.max(0.25, 1.1 * Math.exp(-rel * 1.6));
    }
  }

  // Patent REJECTED stamp slam
  const tStamp = (f - BEATS.rejectStamp) / FPS;
  let stampDown = 0;
  if (tStamp >= -0.25 && tStamp < 0) {
    stampDown = smootherstep(-0.25, 0, tStamp);
  } else if (tStamp >= 0) {
    stampDown = Math.max(0.35, 1.0 - smootherstep(0.15, 0.55, tStamp) * 0.65);
  }
  const stamped = f >= BEATS.rejectStamp + 1;

  return {
    shipY,
    shipRoll,
    shipPitch,
    hullCutaway,
    craneTension,
    craneSnapped,
    snapTime,
    pumpActive,
    ballCount,
    ballProgress,
    poolBallY,
    poolWaterRise,
    poolForceGlow,
    stampDown,
    stamped,
  };
}
