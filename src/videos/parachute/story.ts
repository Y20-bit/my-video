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
  { id: "hook_fall", s: BEATS.hookStart, e: BEATS.prizeCut, mode: "sky", light: "day", subjectPos: [0, 43.8, 0] },
  { id: "prize_plaza", s: BEATS.prizeCut, e: BEATS.copyCut, mode: "fairground", light: "day", subjectPos: [0, 1.5, -2.5] },
  { id: "copy_booth", s: BEATS.copyCut, e: BEATS.nightCut, mode: "fairground", light: "day", subjectPos: [7.7, 1.4, -4.1] },
  { id: "workshop_night", s: BEATS.nightCut, e: BEATS.morningCut, mode: "workshop", light: "workshop", subjectPos: [0.35, 1.3, -0.65] },
  { id: "morning_launch", s: BEATS.morningCut, e: BEATS.rivalOpenCut, mode: "fairground", light: "golden", subjectPos: [0, 2.2, -3.5] },
  { id: "sky_rival_open", s: BEATS.rivalOpenCut, e: BEATS.heroShockCut, mode: "sky", light: "day", subjectPos: [0, 41.6, 0] },
  { id: "sky_hero_hole", s: BEATS.heroShockCut, e: BEATS.bowlCut, mode: "sky", light: "day", subjectPos: [0, 42.0, 0] },
  { id: "dock_bowl_demo", s: BEATS.bowlCut, e: BEATS.rivalWhipCut, mode: "dock", light: "day", subjectPos: [0, 1.45, 0.25] },
  { id: "sky_rival_whip", s: BEATS.rivalWhipCut, e: BEATS.heroSteadyCut, mode: "sky", light: "golden", subjectPos: [0, 41.4, 0] },
  { id: "sky_hero_steady", s: BEATS.heroSteadyCut, e: BEATS.landingCut, mode: "sky", light: "golden", subjectPos: [0, 41.4, 0] },
  { id: "fairground_finale", s: BEATS.landingCut, e: TOTAL_FRAMES, mode: "fairground", light: "golden", subjectPos: [1.8, 1.4, -0.4] },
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
  { f: BEATS.holeReveal, ampY: 0.08, ampRot: 0.014, dur: 7 },
  { f: BEATS.snipHit, ampY: 0.12, ampRot: 0.022, dur: 7 },
  { f: BEATS.rockLaugh, ampY: 0.10, ampRot: 0.018, dur: 7 },
  { f: BEATS.rivalOpenCut + 8, ampY: 0.10, ampRot: 0.018, dur: 7 },
  { f: BEATS.heroShockCut + 4, ampY: 0.13, ampRot: 0.024, dur: 7 },
  { f: BEATS.bowlRock + 72, ampY: 0.10, ampRot: 0.016, dur: 7 },
  { f: BEATS.mudHit, ampY: 0.22, ampRot: 0.032, dur: 7 },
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

/** Smooth continuous pendulum dynamics for physics HUD & canopy animation */
export function parachuteSimAt(f: number): {
  rivalAngleDeg: number;
  bowlTiltDeg: number;
  bowlVented: boolean;
  heroSteadinessDeg: number;
} {
  let rivalAngleDeg = 0;
  if (f >= BEATS.rivalOpenCut && f < BEATS.heroShockCut) {
    const whipAmt = smootherstep(BEATS.rivalOpenCut + 24, BEATS.rivalOpenCut + 75, f);
    rivalAngleDeg = Math.sin((f - BEATS.rivalOpenCut) * 0.21) * 32 * whipAmt;
  } else if (f >= BEATS.rivalWhipCut && f < BEATS.heroSteadyCut) {
    rivalAngleDeg = Math.sin((f - BEATS.rivalWhipCut) * 0.23) * 44;
  } else if (f >= BEATS.rivalSwingBeat && f < BEATS.mudHit) {
    rivalAngleDeg = Math.sin((f - BEATS.rivalSwingBeat) * 0.27) * 42;
  }

  const bowlVentFrame = BEATS.bowlRock + 72;
  const bowlVented = f >= bowlVentFrame;
  let bowlTiltDeg = 0;
  if (f >= BEATS.bowlRock && f < BEATS.rivalWhipCut) {
    const damp = bowlVented ? 1 - smootherstep(bowlVentFrame, bowlVentFrame + 14, f) : 1;
    bowlTiltDeg = Math.sin((f - BEATS.bowlRock) * 0.26) * 26 * damp;
  }

  const heroSteadinessDeg = f >= BEATS.heroSteadyCut && f < BEATS.landingCut ? Math.sin(f * 0.05) * 0.4 : 0.4;
  return { rivalAngleDeg, bowlTiltDeg, bowlVented, heroSteadinessDeg };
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

  // 1. HOOK FALL FROM HOT AIR BALLOON -> PARACHUTE HOLE REVEAL (0..116)
  if (f < BEATS.prizeCut) {
    const cJump = makeCam(0.0, 47.4, 14.0, 0.0, 45.8, -1.0, 43);
    const cOpen = makeCam(0.10, 43.2, 10.6, 0.0, 43.3, 0.0, 40);
    const cHole = makeCam(0.22, 42.1, 9.0, 0.0, 43.9, 0.0, 40);

    if (f < BEATS.hookOpen - 4) {
      cam = pushHold(cJump, f, 0.018);
    } else if (f < BEATS.holeReveal - 4) {
      const g = smootherstep(BEATS.hookOpen - 4, BEATS.holeReveal - 4, f);
      cam = lerpCam(pushHold(cJump, BEATS.hookOpen - 4, 0.018), cOpen, g);
    } else {
      const g = smootherstep(BEATS.holeReveal - 4, BEATS.holeReveal + 24, f);
      cam = pushHold(lerpCam(cOpen, cHole, g), Math.max(0, f - (BEATS.holeReveal + 24)), 0.015);
    }
    return addKick(cam, f);
  }

  // 2. PRIZE PLAZA: EMPTY WALLET -> SHINY GRAND PRIZE (116..250)
  if (f < BEATS.copyCut) {
    const cPlaza = makeCam(-0.15, 2.35, 10.4, 0.0, 2.25, -4.6, 40);
    const cPrizeTight = makeCam(0.08, 2.02, 0.35, 0.02, 1.92, -4.8, 39);
    if (f < BEATS.grandPrizeBeat - 10) {
      cam = pushHold(cPlaza, f - BEATS.prizeCut, 0.014);
    } else {
      const g = smootherstep(BEATS.grandPrizeBeat - 10, BEATS.grandPrizeBeat + 22, f);
      cam = pushHold(
        lerpCam(pushHold(cPlaza, BEATS.grandPrizeBeat - 10 - BEATS.prizeCut, 0.014), cPrizeTight, g),
        Math.max(0, f - (BEATS.grandPrizeBeat + 22)),
        0.014
      );
    }
    return addKick(cam, f);
  }

  // 3. COPY BOOTH: STITCH-FOR-STITCH SPYING & BLUEPRINT (250..350)
  if (f < BEATS.nightCut) {
    const localF = f - BEATS.copyCut;
    const base = makeCam(3.85, 2.15, 2.2, 7.65, 1.60, -4.15, 40);
    cam = pushHold(base, localF, 0.013);
    return addKick(cam, f);
  }

  // 4. WORKSHOP NIGHT: SLEEPING HERO, SNEAKY SHEARS, CUTOUT HOLE & ROCK THOUGHT (350..550)
  if (f < BEATS.morningCut) {
    const cWideHero = makeCam(-0.35, 1.88, 6.25, -0.45, 1.28, -0.80, 40);
    const cBenchCenter = makeCam(0.32, 2.02, 3.85, 0.45, 1.05, -0.60, 38);
    const cSnipTight = makeCam(0.28, 1.98, 3.15, 0.45, 1.04, -0.60, 37);
    const cCackle = makeCam(0.62, 2.05, 4.15, 0.62, 1.42, -1.15, 40);

    if (f < BEATS.nightCut + 42) {
      cam = pushHold(cWideHero, f - BEATS.nightCut, 0.010);
    } else if (f < BEATS.snipHit - 12) {
      const g = smootherstep(BEATS.nightCut + 42, BEATS.snipHit - 12, f);
      cam = lerpCam(pushHold(cWideHero, 42, 0.010), cBenchCenter, g);
    } else if (f < BEATS.rockLaugh - 8) {
      const g = smootherstep(BEATS.snipHit - 12, BEATS.snipHit + 14, f);
      cam = pushHold(lerpCam(cBenchCenter, cSnipTight, g), Math.max(0, f - (BEATS.snipHit + 14)), 0.010);
    } else {
      const g = smootherstep(BEATS.rockLaugh - 8, BEATS.rockLaugh + 22, f);
      cam = pushHold(lerpCam(cSnipTight, cCackle, g), Math.max(0, f - (BEATS.rockLaugh + 22)), 0.014);
    }
    return addKick(cam, f);
  }

  // 5. MORNING LAUNCH: TWIN BALLOONS CLIMB, WAVE & LEAP IN FRAME (550..731)
  if (f < BEATS.rivalOpenCut) {
    const cPrep = makeCam(0.0, 2.25, 11.2, 0.0, 2.45, -3.5, 42);
    const cRise = makeCam(0.0, 12.2, 16.5, 0.0, 12.8, -3.6, 45);
    const cWave = makeCam(0.0, 13.0, 11.4, 0.0, 12.9, -3.6, 43);
    const cLeap = makeCam(0.0, 11.8, 12.6, 0.0, 10.6, -3.2, 44);

    if (f < BEATS.balloonRise - 16) {
      cam = pushHold(cPrep, f - BEATS.morningCut, 0.014);
    } else if (f < BEATS.waveCrowd - 4) {
      const g = smootherstep(BEATS.balloonRise - 16, BEATS.waveCrowd - 6, f);
      cam = pushHold(lerpCam(cPrep, cRise, g), Math.max(0, f - (BEATS.waveCrowd - 6)), 0.012);
    } else if (f < BEATS.leapMoment - 4) {
      const g = smootherstep(BEATS.waveCrowd - 4, BEATS.leapMoment - 6, f);
      cam = lerpCam(cRise, cWave, g);
    } else {
      const g = smootherstep(BEATS.leapMoment - 4, BEATS.rivalOpenCut, f);
      cam = pushHold(lerpCam(cWave, cLeap, g), Math.max(0, f - BEATS.leapMoment), 0.016);
    }
    return addKick(cam, f);
  }

  // 6. RIVAL CHUTE OPENS & STARTS WOBBLING (731..829)
  if (f < BEATS.heroShockCut) {
    const localF = f - BEATS.rivalOpenCut;
    const base = makeCam(-0.15, 42.2, 11.0, 0.0, 41.6, 0.0, 41);
    cam = pushHold(base, localF, 0.016);
    return addKick(cam, f);
  }

  // 7. HERO PULLS RIPCORD -> LOOKS UP AT BLUE SKY HOLE (829..979)
  if (f < BEATS.bowlCut) {
    const cRipcord = makeCam(0.18, 42.6, 6.2, 0.0, 42.3, 0.0, 40);
    const cBloomUp = makeCam(-0.22, 41.2, 9.8, 0.0, 43.3, 0.0, 40);
    const cSkyHole = makeCam(-0.10, 40.6, 8.6, 0.0, 43.9, 0.0, 39);

    if (f < BEATS.lookUpHole - 12) {
      cam = pushHold(cRipcord, f - BEATS.heroShockCut, 0.016);
    } else if (f < BEATS.blueSkyHole - 4) {
      const g = smootherstep(BEATS.lookUpHole - 12, BEATS.lookUpHole + 18, f);
      cam = pushHold(lerpCam(cRipcord, cBloomUp, g), Math.max(0, f - (BEATS.lookUpHole + 18)), 0.014);
    } else {
      const g = smootherstep(BEATS.blueSkyHole - 4, BEATS.blueSkyHole + 24, f);
      cam = pushHold(lerpCam(cBloomUp, cSkyHole, g), Math.max(0, f - (BEATS.blueSkyHole + 24)), 0.015);
    }
    return addKick(cam, f);
  }

  // 8. DOCK WATER LAB TANK: UNVENTED WOBBLE VS VENTED JET (979..1228)
  if (f < BEATS.rivalWhipCut) {
    const cTankWide = makeCam(0.55, 1.95, 5.35, -0.05, 1.52, 0.12, 39);
    const cTankClose = makeCam(0.42, 1.84, 4.48, -0.02, 1.48, 0.25, 38);
    if (f < BEATS.bowlRock - 12) {
      cam = pushHold(cTankWide, f - BEATS.bowlCut, 0.010);
    } else {
      const g = smootherstep(BEATS.bowlRock - 12, BEATS.bowlRock + 26, f);
      cam = pushHold(lerpCam(cTankWide, cTankClose, g), Math.max(0, f - (BEATS.bowlRock + 26)), 0.010);
    }
    return addKick(cam, f);
  }

  // 9. RIVAL VIOLENT PENDULUM WHIP (1228..1348)
  if (f < BEATS.heroSteadyCut) {
    const localF = f - BEATS.rivalWhipCut;
    const base = makeCam(0.0, 42.0, 14.0, 0.0, 41.3, 0.0, 43);
    cam = pushHold(base, localF, 0.015);
    return addKick(cam, f);
  }

  // 10. HERO DEAD-STEADY VENTED GLIDE (1348..1483)
  if (f < BEATS.landingCut) {
    const t = smootherstep(BEATS.heroSteadyCut, BEATS.landingCut, f);
    const cA = makeCam(-0.95, 41.8, 10.6, 0.0, 41.5, 0.0, 40);
    const cB = makeCam(0.85, 41.4, 9.6, 0.0, 41.7, 0.0, 39);
    return addKick(lerpCam(cA, cB, t), f);
  }

  // 11. FAIRGROUND LANDING, RIVAL MUD SPLAT & CHAMPION FINALE (1483..1767)
  const cTarget = makeCam(-0.15, 2.35, 9.6, 0.0, 1.75, -0.4, 40);
  const cMudPan = makeCam(4.1, 2.55, 12.2, 4.3, 2.55, 0.0, 43);
  const cOutroWide = makeCam(2.25, 2.35, 14.2, 2.40, 1.78, -0.2, 43);

  if (f < BEATS.rivalSwingBeat - 10) {
    cam = pushHold(cTarget, f - BEATS.landingCut, 0.014);
  } else if (f < BEATS.rivalSwingBeat + 22) {
    const g = smootherstep(BEATS.rivalSwingBeat - 10, BEATS.rivalSwingBeat + 22, f);
    cam = lerpCam(pushHold(cTarget, BEATS.rivalSwingBeat - 10 - BEATS.landingCut, 0.014), cMudPan, g);
  } else if (f < BEATS.outroCut - 6) {
    cam = pushHold(cMudPan, f - (BEATS.rivalSwingBeat + 22), 0.014);
  } else if (f < BEATS.outroCut + 28) {
    const g = smootherstep(BEATS.outroCut - 6, BEATS.outroCut + 28, f);
    cam = lerpCam(pushHold(cMudPan, BEATS.outroCut - 6 - (BEATS.rivalSwingBeat + 22), 0.014), cOutroWide, g);
  } else {
    cam = pushHold(cOutroWide, f - (BEATS.outroCut + 28), 0.013);
  }
  return addKick(cam, f);
}

/** Tuple adapter for scripts/fast-preview.mjs zero-frozen-camera audit */
export function camAt(f: number): {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll: number;
} {
  const c = cameraAt(f);
  return {
    pos: [c.pos.x, c.pos.y, c.pos.z],
    look: [c.look.x, c.look.y, c.look.z],
    fov: c.fov,
    roll: c.roll,
  };
}

export function dofAt(f: number, cam: CamPose): { focusM: number; cInf: number } {
  const sh = shotAt(f);
  const sub = new THREE.Vector3(sh.subjectPos[0], sh.subjectPos[1], sh.subjectPos[2]);

  if (sh.id === "prize_plaza" && f >= BEATS.grandPrizeBeat) {
    sub.set(0.05, 1.5, -4.8);
  } else if (sh.id === "workshop_night") {
    sub.set(f < BEATS.nightCut + 42 ? -0.5 : 0.5, 1.2, -0.65);
  } else if (sh.id === "morning_launch" && f >= BEATS.balloonRise - 16) {
    const u = clamp01((f - (BEATS.balloonRise - 16)) / (BEATS.waveCrowd - BEATS.balloonRise + 16));
    sub.set(0, 2.4 + u * 10.6, -3.6);
  } else if (sh.id === "fairground_finale") {
    if (f >= BEATS.rivalSwingBeat && f < BEATS.outroCut) {
      sub.set(4.5, 1.3, 0.3);
    } else if (f >= BEATS.outroCut) {
      sub.set(2.3, 1.4, -0.2);
    } else {
      sub.set(0.0, 1.3, -0.1);
    }
  }

  const focusM = Math.max(1.8, cam.pos.distanceTo(sub));

  let cInf = 0;
  if (sh.id === "prize_plaza") cInf = f >= BEATS.grandPrizeBeat ? 11.5 : 8.0;
  else if (sh.id === "copy_booth") cInf = 12.0;
  else if (sh.id === "workshop_night") cInf = f < BEATS.nightCut + 42 ? 6.5 : 12.0;
  else if (sh.id === "dock_bowl_demo") cInf = 12.5;
  else if (sh.id === "fairground_finale") cInf = f >= BEATS.outroCut ? 8.5 : 9.5;

  return { focusM, cInf };
}
