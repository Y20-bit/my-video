import * as THREE from "three";
import { LightMode } from "./lights";
import { BEATS, FPS, TOTAL_FRAMES } from "./timing";

export { BEATS, FPS, TOTAL_FRAMES };

export type WorldMode = "sky" | "fairground" | "workshop" | "dock";

export interface ShotDef {
  id: string;
  s: number;
  e: number;
  mode: WorldMode;
  light: LightMode;
  subjectPos: [number, number, number];
}

export const SHOTS: ShotDef[] = [
  { id: "hook_fall", s: BEATS.hookStart, e: BEATS.prizeCut, mode: "sky", light: "day", subjectPos: [0, 44, 0] },
  { id: "prize_plaza", s: BEATS.prizeCut, e: BEATS.copyCut, mode: "fairground", light: "day", subjectPos: [0, 1.6, -2.5] },
  { id: "copy_booth", s: BEATS.copyCut, e: BEATS.nightCut, mode: "fairground", light: "day", subjectPos: [8.0, 1.3, -4.3] },
  { id: "workshop_night", s: BEATS.nightCut, e: BEATS.morningCut, mode: "workshop", light: "workshop", subjectPos: [0.4, 1.3, -0.6] },
  { id: "morning_launch", s: BEATS.morningCut, e: BEATS.rivalOpenCut, mode: "fairground", light: "golden", subjectPos: [0, 2.2, -3.2] },
  { id: "sky_rival_open", s: BEATS.rivalOpenCut, e: BEATS.heroShockCut, mode: "sky", light: "day", subjectPos: [0, 42, 0] },
  { id: "sky_hero_hole", s: BEATS.heroShockCut, e: BEATS.bowlCut, mode: "sky", light: "day", subjectPos: [0, 42, 0] },
  { id: "dock_bowl_demo", s: BEATS.bowlCut, e: BEATS.rivalWhipCut, mode: "dock", light: "day", subjectPos: [0, 1.5, 0.2] },
  { id: "sky_rival_whip", s: BEATS.rivalWhipCut, e: BEATS.heroSteadyCut, mode: "sky", light: "golden", subjectPos: [0, 42, 0] },
  { id: "sky_hero_steady", s: BEATS.heroSteadyCut, e: BEATS.landingCut, mode: "sky", light: "golden", subjectPos: [0, 42, 0] },
  { id: "fairground_finale", s: BEATS.landingCut, e: TOTAL_FRAMES, mode: "fairground", light: "golden", subjectPos: [0, 1.5, -1.0] },
];

export const XFADE: Array<{ frame: number; dur: number }> = [
  { frame: BEATS.nightCut, dur: 10 },
  { frame: BEATS.morningCut, dur: 10 },
  { frame: BEATS.bowlCut, dur: 10 },
  { frame: BEATS.rivalWhipCut, dur: 10 },
  { frame: BEATS.landingCut, dur: 10 },
];

export const FLASH_AT: readonly number[] = [BEATS.prizeCut];

export interface Kick {
  f: number;
  ampY: number;
  ampRot: number;
  dur: number;
}

export const KICKS: readonly Kick[] = [
  { f: BEATS.holeReveal, ampY: 0.08, ampRot: 0.015, dur: 7 },
  { f: BEATS.snipHit, ampY: 0.12, ampRot: 0.024, dur: 7 },
  { f: BEATS.rockThud, ampY: 0.16, ampRot: 0.028, dur: 7 },
  { f: BEATS.rivalOpenCut + 8, ampY: 0.10, ampRot: 0.020, dur: 7 },
  { f: BEATS.heroShockCut + 4, ampY: 0.13, ampRot: 0.024, dur: 7 },
  { f: BEATS.mudHit, ampY: 0.20, ampRot: 0.032, dur: 7 },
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
    if (d <= 4) {
      maxA = Math.max(maxA, 1 - d / 4.5);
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

export interface CamPose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
}

function makeCam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 39): CamPose {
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
    fov: a.fov + (b.fov - a.fov) * t,
    roll: a.roll + (b.roll - a.roll) * t,
  };
}

function pushHold(base: CamPose, localF: number, ratePerFrame: number): CamPose {
  const dir = base.look.clone().sub(base.pos).normalize();
  const dist = localF * ratePerFrame;
  return {
    pos: base.pos.clone().addScaledVector(dir, dist),
    look: base.look.clone(),
    fov: base.fov,
    roll: base.roll,
  };
}

function addKick(cam: CamPose, f: number): CamPose {
  let offY = 0;
  let roll = 0;
  for (const k of KICKS) {
    const df = f - k.f;
    if (df >= 0 && df < k.dur) {
      const env = Math.exp(-df * 0.45);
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

  // 1. HOOK FALL (0..127)
  if (f < BEATS.prizeCut) {
    if (f < BEATS.holeReveal) {
      const c0 = makeCam(-0.15, 44.8, 7.4, 0.05, 43.8, 0, 40);
      cam = pushHold(c0, f, 0.016);
    } else {
      const g = smootherstep(BEATS.holeReveal, BEATS.holeReveal + 24, f);
      const cA = makeCam(-0.15, 44.8, 6.8, 0.05, 43.8, 0, 40);
      const cB = makeCam(0.25, 42.3, 6.9, -0.2, 44.5, 0, 38);
      cam = pushHold(lerpCam(cA, cB, g), Math.max(0, f - (BEATS.holeReveal + 24)), 0.014);
    }
    return addKick(cam, f);
  }

  // 2. PRIZE PLAZA (127..269)
  if (f < BEATS.copyCut) {
    const localF = f - BEATS.prizeCut;
    const base = makeCam(-0.2, 2.35, 9.2, 0.0, 2.30, -4.6, 39);
    cam = pushHold(base, localF, 0.012);
    return addKick(cam, f);
  }

  // 3. COPY BOOTH (269..375)
  if (f < BEATS.nightCut) {
    const localF = f - BEATS.copyCut;
    const base = makeCam(4.4, 2.10, 1.0, 7.8, 1.50, -4.1, 38);
    cam = pushHold(base, localF, 0.011);
    return addKick(cam, f);
  }

  // 4. WORKSHOP NIGHT (375..589)
  if (f < BEATS.morningCut) {
    const cWideHero = makeCam(-0.35, 1.92, 6.1, -0.35, 1.35, -0.75, 40);
    const cBenchCenter = makeCam(0.55, 2.05, 3.85, 0.55, 1.05, -0.60, 38);
    const cSnipTight = makeCam(0.52, 2.02, 3.05, 0.54, 1.02, -0.60, 36);
    const cPackSide = makeCam(1.50, 2.18, 4.35, 1.72, 1.38, -0.95, 38);

    if (f < BEATS.nightCut + 48) {
      cam = pushHold(cWideHero, f - BEATS.nightCut, 0.008);
    } else if (f < BEATS.snipHit - 12) {
      const g = smootherstep(BEATS.nightCut + 48, BEATS.snipHit - 12, f);
      cam = lerpCam(pushHold(cWideHero, 48, 0.008), cBenchCenter, g);
    } else if (f < BEATS.rockLaugh - 8) {
      const g = smootherstep(BEATS.snipHit - 12, BEATS.snipHit + 12, f);
      cam = pushHold(lerpCam(cBenchCenter, cSnipTight, g), Math.max(0, f - (BEATS.snipHit + 12)), 0.010);
    } else {
      const g = smootherstep(BEATS.rockLaugh - 8, BEATS.rockLaugh + 22, f);
      cam = pushHold(lerpCam(cSnipTight, cPackSide, g), Math.max(0, f - (BEATS.rockLaugh + 22)), 0.014);
    }
    return addKick(cam, f);
  }

  // 5. MORNING LAUNCH (589..782)
  if (f < BEATS.rivalOpenCut) {
    const cPrep = makeCam(-0.15, 2.35, 10.6, 0.0, 2.4, -3.4, 40);
    const cRise = makeCam(0.3, 9.5, 14.6, 0.0, 10.6, -3.4, 41);
    const cHigh = makeCam(1.0, 18.2, 12.2, -1.2, 17.8, -3.4, 40);

    if (f < BEATS.balloonRise) {
      cam = pushHold(cPrep, f - BEATS.morningCut, 0.012);
    } else if (f < BEATS.waveCrowd) {
      const g = smootherstep(BEATS.balloonRise, BEATS.balloonRise + 36, f);
      cam = pushHold(lerpCam(cPrep, cRise, g), Math.max(0, f - (BEATS.balloonRise + 36)), 0.012);
    } else {
      const g = smootherstep(BEATS.waveCrowd, BEATS.waveCrowd + 26, f);
      cam = pushHold(lerpCam(cRise, cHigh, g), Math.max(0, f - (BEATS.waveCrowd + 26)), 0.015);
    }
    return addKick(cam, f);
  }

  // 6. RIVAL CHUTE OPENS (782..887)
  if (f < BEATS.heroShockCut) {
    const localF = f - BEATS.rivalOpenCut;
    const base = makeCam(-0.2, 42.3, 10.2, 0.0, 41.6, 0, 40);
    cam = pushHold(base, localF, 0.014);
    return addKick(cam, f);
  }

  // 7. HERO SHOCK -> LOOK UP AT HOLE (887..1045)
  if (f < BEATS.bowlCut) {
    const cPlunge = makeCam(0.3, 43.8, 8.4, 0.0, 42.4, 0, 40);
    const cUpHole = makeCam(-0.25, 39.8, 8.2, 0.0, 42.2, 0, 39);
    if (f < BEATS.lookUpHole) {
      cam = pushHold(cPlunge, f - BEATS.heroShockCut, 0.016);
    } else {
      const g = smootherstep(BEATS.lookUpHole, BEATS.lookUpHole + 28, f);
      cam = pushHold(lerpCam(cPlunge, cUpHole, g), Math.max(0, f - (BEATS.lookUpHole + 28)), 0.015);
    }
    return addKick(cam, f);
  }

  // 8. DOCK BOWL WATER DEMO (1045..1311)
  if (f < BEATS.rivalWhipCut) {
    const cTankWide = makeCam(0.38, 1.85, 5.2, 0.0, 1.45, 0.15, 39);
    const cTankClose = makeCam(0.24, 1.72, 4.15, 0.0, 1.44, 0.28, 37);
    if (f < BEATS.bowlRock - 12) {
      cam = pushHold(cTankWide, f - BEATS.bowlCut, 0.008);
    } else {
      const g = smootherstep(BEATS.bowlRock - 12, BEATS.bowlRock + 24, f);
      cam = pushHold(lerpCam(cTankWide, cTankClose, g), Math.max(0, f - (BEATS.bowlRock + 24)), 0.009);
    }
    return addKick(cam, f);
  }

  // 9. RIVAL WHIP SKY COMPARISON (1311..1440)
  if (f < BEATS.heroSteadyCut) {
    const localF = f - BEATS.rivalWhipCut;
    const base = makeCam(0.15, 42.0, 10.4, 0.0, 41.4, 0, 40);
    cam = pushHold(base, localF, 0.013);
    return addKick(cam, f);
  }

  // 10. HERO STEADY SKY GLIDE (1440..1584)
  if (f < BEATS.landingCut) {
    const localF = f - BEATS.heroSteadyCut;
    const base = makeCam(-0.4, 41.5, 9.2, 0.0, 41.3, 0, 39);
    cam = pushHold(base, localF, 0.014);
    return addKick(cam, f);
  }

  // 11. FAIRGROUND LANDING, MUD PIT & TROPHY OUTRO (1584..1888)
  const cTarget = makeCam(-0.4, 2.35, 8.6, 0.0, 1.65, -0.8, 39);
  const cMud = makeCam(5.05, 2.45, 9.0, 5.0, 1.45, -0.35, 39);
  const cOutro = makeCam(-0.15, 2.05, 7.6, 0.10, 1.75, -1.8, 38);

  if (f < BEATS.rivalSwingBeat - 10) {
    cam = pushHold(cTarget, f - BEATS.landingCut, 0.011);
  } else if (f < BEATS.rivalSwingBeat + 18) {
    const g = smootherstep(BEATS.rivalSwingBeat - 10, BEATS.rivalSwingBeat + 18, f);
    cam = lerpCam(cTarget, cMud, g);
  } else if (f < BEATS.outroCut - 6) {
    cam = pushHold(cMud, f - (BEATS.rivalSwingBeat + 18), 0.012);
  } else if (f < BEATS.outroCut + 26) {
    const g = smootherstep(BEATS.outroCut - 6, BEATS.outroCut + 26, f);
    cam = lerpCam(pushHold(cMud, BEATS.outroCut - 6 - (BEATS.rivalSwingBeat + 18), 0.012), cOutro, g);
  } else {
    cam = pushHold(cOutro, f - (BEATS.outroCut + 26), 0.011);
  }
  return addKick(cam, f);
}

export function dofAt(f: number, cam: CamPose): { focusM: number; cInf: number } {
  const sh = shotAt(f);
  const sub = new THREE.Vector3(sh.subjectPos[0], sh.subjectPos[1], sh.subjectPos[2]);

  // Adjust dynamic focus target for mid-shot camera shifts inside multi-beat shots
  if (sh.id === "workshop_night") {
    sub.set(f < BEATS.nightCut + 48 ? -0.45 : 0.65, 1.15, -0.60);
  } else if (sh.id === "morning_launch" && f >= BEATS.balloonRise) {
    const u = clamp01((f - BEATS.balloonRise) / (BEATS.waveCrowd - BEATS.balloonRise));
    sub.set(0, 2.2 + u * 15.0, -3.4);
  } else if (sh.id === "fairground_finale") {
    if (f >= BEATS.rivalSwingBeat && f < BEATS.outroCut + 8) {
      sub.set(4.6, 1.0, 0.35);
    } else if (f >= BEATS.outroCut + 8) {
      sub.set(0.0, 1.3, -1.0);
    } else {
      sub.set(0.0, 1.2, -0.2);
    }
  }

  const focusM = Math.max(1.8, cam.pos.distanceTo(sub));

  // Wide establishing / aerial vistas keep cInf = 0; CU / MS / tank / bench inserts keep thin-lens CoC 11..15
  let cInf = 0;
  if (sh.id === "prize_plaza") cInf = 8.0;
  else if (sh.id === "copy_booth") cInf = 12.5;
  else if (sh.id === "workshop_night") cInf = f < BEATS.nightCut + 48 ? 6.0 : 12.5;
  else if (sh.id === "dock_bowl_demo") cInf = 12.5;
  else if (sh.id === "fairground_finale") {
    cInf = f >= BEATS.outroCut ? 11.0 : 9.5;
  }

  return { focusM, cInf };
}
