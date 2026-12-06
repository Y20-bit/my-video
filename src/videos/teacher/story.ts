import * as THREE from "three";
import { LightMode } from "./lights";
import { BEATS, FPS, TOTAL_FRAMES, VOICE_ENV } from "./timing";

export { BEATS, FPS, TOTAL_FRAMES, VOICE_ENV };

export interface ShotDef {
  id: string;
  s: number;
  e: number;
  light: LightMode;
  subjectPos: [number, number, number];
}

export const SHOTS: ShotDef[] = [
  { id: "hook_mom", s: 0, e: BEATS.diesHit, light: "classroom", subjectPos: [-0.55, 1.08, -0.7] },
  { id: "doom_dies", s: BEATS.diesHit, e: BEATS.fourSteps, light: "doom", subjectPos: [-0.55, 1.05, -0.7] },
  { id: "step1_dont_blink", s: BEATS.fourSteps, e: BEATS.secretChild, light: "classroom", subjectPos: [-0.55, 1.08, -0.7] },
  { id: "step1_class_gasp", s: BEATS.secretChild, e: BEATS.step2Second, light: "classroom", subjectPos: [0.0, 1.35, 1.7] },
  { id: "step2_turn_bully", s: BEATS.step2Second, e: BEATS.step3Third, light: "classroom", subjectPos: [1.95, 1.38, 4.10] },
  { id: "step3_stroll_sip", s: BEATS.step3Third, e: BEATS.divorceHit, light: "classroom", subjectPos: [0.42, 1.15, -3.2] },
  { id: "step3_divorce_sit", s: BEATS.divorceHit, e: BEATS.step4Finally, light: "classroom", subjectPos: [0.0, 1.45, -4.45] },
  { id: "step4_hand_keys", s: BEATS.step4Finally, e: BEATS.doorBurst, light: "classroom", subjectPos: [0.58, 1.18, -3.05] },
  { id: "step4_hall_exit", s: BEATS.doorBurst, e: BEATS.driveHome, light: "day", subjectPos: [14.5, 1.25, -2.2] },
  { id: "step4_car_drive", s: BEATS.driveHome, e: TOTAL_FRAMES, light: "day", subjectPos: [23.0, 1.1, 1.0] },
];

export const HARD_CUTS: readonly number[] = [BEATS.diesHit, BEATS.divorceHit];

export interface Kick {
  f: number;
  ampY: number;
  ampRot: number;
  dur: number;
}

export const KICKS: readonly Kick[] = [
  { f: BEATS.teacherMomWord, ampY: 0.08, ampRot: 0.018, dur: 7 },
  { f: BEATS.diesHit, ampY: 0.14, ampRot: 0.028, dur: 8 },
  { f: BEATS.secretChildPop, ampY: 0.08, ampRot: 0.015, dur: 6 },
  { f: BEATS.hitFreeze, ampY: 0.10, ampRot: 0.022, dur: 7 },
  { f: BEATS.sipSlurp + 4, ampY: 0.05, ampRot: 0.012, dur: 5 },
  { f: BEATS.divorceHit, ampY: 0.16, ampRot: 0.030, dur: 8 },
  { f: BEATS.chairImpact, ampY: 0.09, ampRot: 0.016, dur: 6 },
  { f: BEATS.keysGrab, ampY: 0.11, ampRot: 0.022, dur: 7 },
  { f: BEATS.doorBurst, ampY: 0.12, ampRot: 0.024, dur: 7 },
  { f: BEATS.carPeelOut, ampY: 0.13, ampRot: 0.026, dur: 8 },
];

export function shotAt(f: number): ShotDef {
  for (let i = 0; i < SHOTS.length; i++) {
    if (f >= SHOTS[i].s && f < SHOTS[i].e) return SHOTS[i];
  }
  return SHOTS[SHOTS.length - 1];
}

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smootherstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / Math.max(1e-5, b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Damped spring oscillator for physical doors, chairs, keys & car suspension */
export function dampedSpring(dtFrames: number, omega = 0.28, zeta = 0.38): number {
  if (dtFrames <= 0) return 0;
  const w = omega;
  const wd = w * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  const env = Math.exp(-zeta * w * dtFrames);
  return 1 - env * (Math.cos(wd * dtFrames) + (zeta * w / wd) * Math.sin(wd * dtFrames));
}

export function voiceAmpAt(f: number): number {
  const idx = Math.max(0, Math.min(VOICE_ENV.length - 1, Math.round(f)));
  return VOICE_ENV[idx] ?? 0;
}

/** Physics simulation values for all props and actors */
export function simAt(f: number) {
  // 1. Hero world position: desk (-0.55, -0.7) -> stroll aisle (+0.62, -2.9) -> keys grab (+0.70, -2.9) -> sprint through hallway -> car!
  let heroX = -0.55;
  let heroY = 0;
  let heroZ = -0.7;
  let heroWalkCycle = 0;
  let heroMode: "desk" | "stroll" | "deskFront" | "sprint" | "inCar" = "desk";

  if (f >= BEATS.strollToDesk && f < BEATS.loudSip - 2) {
    const u = smootherstep(BEATS.strollToDesk, BEATS.loudSip - 4, f);
    heroMode = "stroll";
    heroX = lerp(-0.55, 0.48, u);
    heroZ = lerp(-0.7, -2.85, u);
    heroWalkCycle = (f - BEATS.strollToDesk) / 10.0;
  } else if (f >= BEATS.loudSip - 2 && f < BEATS.sprintLot) {
    heroMode = "deskFront";
    if (f < BEATS.step4Finally) {
      heroX = 0.48;
      heroZ = -2.85;
    } else if (f < BEATS.snatchKeys) {
      const u = smootherstep(BEATS.step4Finally, BEATS.raiseHand + 12, f);
      heroX = lerp(0.48, 0.44, u);
      heroZ = lerp(-2.85, -2.75, u);
    } else {
      const u = smootherstep(BEATS.snatchKeys, BEATS.keysGrab + 8, f);
      heroX = lerp(0.44, 0.54, u);
      heroZ = lerp(-2.75, -2.85, u);
    }
  } else if (f >= BEATS.sprintLot && f < BEATS.driveHome - 2) {
    const u = clamp01((f - BEATS.sprintLot) / (BEATS.driveHome - 2 - BEATS.sprintLot));
    heroMode = "sprint";
    heroX = lerp(0.54, 22.0, u);
    heroZ = lerp(-2.85, -2.2, smootherstep(0, 0.25, u));
    heroY = Math.abs(Math.sin(u * Math.PI * 7)) * 0.08;
    heroWalkCycle = (f - BEATS.sprintLot) / 6.5;
  } else if (f >= BEATS.driveHome - 2) {
    heroMode = "inCar";
  }

  // 2. Classroom door & exterior double doors spring physics
  const doorAngle = dampedSpring(f - (BEATS.sprintLot + 6), 0.30, 0.34) * 1.92;
  const exitDoorAngle = dampedSpring(f - (BEATS.doorBurst - 6), 0.28, 0.36) * 1.75;

  // 3. Teacher rolling swivel chair recoil physics
  const chairKick = dampedSpring(f - BEATS.chairImpact, 0.24, 0.36);
  const teacherChairZ = -4.42 - chairKick * 0.44;
  const teacherChairTilt = f >= BEATS.chairImpact ? Math.exp(-(f - BEATS.chairImpact) * 0.14) * Math.sin((f - BEATS.chairImpact) * 0.65) * 0.16 : 0;

  // 4. Car trajectory, steering, wheel rotation & suspension squat
  let carX = 22.0;
  let carZ = -2.2;
  let carYaw = 0; // +Z nose
  let carPitch = 0;
  let carRoll = 0;
  let wheelSpin = 0;
  let carDoorOpen = 0;
  if (f >= BEATS.sprintLot + 22 && f < BEATS.driveHome + 2) {
    const uOpen = smootherstep(BEATS.sprintLot + 22, BEATS.driveHome - 6, f);
    const uShut = smootherstep(BEATS.driveHome - 3, BEATS.driveHome + 2, f);
    carDoorOpen = (1 - uShut) * uOpen * 1.15;
  }
  if (f >= BEATS.driveHome + 3) {
    const dt = f - (BEATS.driveHome + 3);
    const u = clamp01(dt / (TOTAL_FRAMES - (BEATS.driveHome + 3)));
    const accel = u * u * 16.5;
    carZ = -2.2 + accel * 0.92;
    carX = 22.0 + Math.pow(u, 1.8) * 6.5;
    carYaw = smootherstep(0.05, 0.75, u) * 0.42;
    wheelSpin = dt * 0.52;
    // Suspension squat on peel-out!
    const squatEnv = Math.exp(-Math.max(0, f - BEATS.carPeelOut) * 0.12);
    carPitch = -0.075 * squatEnv;
    carRoll = Math.sin(u * Math.PI) * 0.045;
  }
  if (heroMode === "inCar") {
    heroX = carX;
    heroY = 0;
    heroZ = carZ;
  }

  // 5. Coffee mug pickup height & angle
  let mugLift = 0;
  if (f >= BEATS.loudSip - 8 && f < BEATS.divorceLine + 8) {
    const up = smootherstep(BEATS.loudSip - 8, BEATS.sipSlurp - 4, f);
    const dn = smootherstep(BEATS.sipSlurp + 22, BEATS.divorceLine + 8, f);
    mugLift = up * (1 - dn);
  }

  // 6. Keys on desk vs snatched
  const keysSnatched = f >= BEATS.keysGrab;

  return {
    heroX,
    heroY,
    heroZ,
    heroWalkCycle,
    heroMode,
    doorAngle,
    exitDoorAngle,
    teacherChairZ,
    teacherChairTilt,
    carX,
    carZ,
    carYaw,
    carPitch,
    carRoll,
    wheelSpin,
    carDoorOpen,
    mugLift,
    keysSnatched,
  };
}

export interface CamPose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
}

function makeCam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40, roll = 0): CamPose {
  return {
    pos: new THREE.Vector3(px, py, pz),
    look: new THREE.Vector3(lx, ly, lz),
    fov,
    roll,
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

/**
 * Single-take continuous 3D camera choreography (NEVER freezes on any frame,
 * travels physically inside the 3D school campus, hard cuts ONLY on 2 punchlines).
 */
export function cameraAt(f: number): CamPose {
  const sim = simAt(f);
  let cam: CamPose;

  // 1. HOOK (0..67): Hero front-row -> holds Hero comfortably framed on "MOM" (f45..49), then whip-orbits smoothly to Teacher
  if (f < BEATS.apologizeMistake) {
    const c0 = makeCam(-0.04, 1.38, -2.92, -0.55, 1.02, -0.7, 42, -0.02);
    const c1 = makeCam(-0.14, 1.34, -2.42, -0.55, 1.04, -0.7, 40, 0.02);
    const c2 = makeCam(-0.88, 1.48, -1.75, -0.56, 1.38, -5.05, 43, -0.02);
    if (f < BEATS.teacherMomWord + 4) {
      cam = lerpCam(c0, c1, smootherstep(0, BEATS.teacherMomWord + 4, f));
    } else {
      cam = lerpCam(c1, c2, smootherstep(BEATS.teacherMomWord + 4, BEATS.apologizeMistake, f));
    }
  }
  // 2. APOLOGIZE MISTAKE -> SOCIAL LIFE DIES PUNCHLINE #1 (67..249)
  else if (f < BEATS.diesHit) {
    const cStart = makeCam(-0.88, 1.48, -1.75, -0.56, 1.38, -5.05, 43, -0.02);
    const cTeacherClose = makeCam(-0.72, 1.48, -2.55, -0.55, 1.38, -5.05, 42, 0.015);
    const cHero = makeCam(0.05, 1.36, -2.68, -0.55, 1.04, -0.7, 41, 0.02);
    const cTight = makeCam(-0.14, 1.30, -2.35, -0.55, 1.02, -0.7, 39, -0.035);
    if (f < BEATS.apologizeMistake + 48) {
      cam = lerpCam(cStart, cTeacherClose, smootherstep(BEATS.apologizeMistake, BEATS.apologizeMistake + 48, f));
    } else if (f < BEATS.provesAccident + 18) {
      cam = lerpCam(cTeacherClose, cHero, smootherstep(BEATS.apologizeMistake + 48, BEATS.provesAccident + 18, f));
    } else {
      cam = lerpCam(cHero, cTight, smootherstep(BEATS.provesAccident + 18, BEATS.diesHit, f));
    }
  }
  // 3. HARD CUT PUNCHLINE #1: "social life DIES right there" (249..273) -> crisp doom push-in with broken heart overhead
  else if (f < BEATS.fourSteps) {
    const base = makeCam(-0.12, 1.22, -2.54, -0.55, 1.08, -0.70, 40, -0.065);
    cam = pushHold(base, f - BEATS.diesHit, 0.012);
    cam.roll += (f - BEATS.diesHit) * 0.0018;
  }
  // 4. FOUR CRUCIAL STEPS & STEP 1 ("don't blink", "Sorry, mom, secret at school") (273..474)
  else if (f < BEATS.secretChild) {
    const cFrom = makeCam(-0.12, 1.22, -2.38, -0.55, 1.08, -0.70, 40, -0.03);
    const cStep1 = makeCam(-0.14, 1.34, -2.48, -0.55, 1.06, -0.70, 40, 0.015);
    const cBlink = makeCam(-0.18, 1.32, -2.42, -0.55, 1.08, -0.70, 39, -0.015);
    const cSigh = makeCam(-0.08, 1.36, -2.52, -0.52, 1.06, -0.70, 40, 0.025);
    if (f < BEATS.step1First) {
      cam = lerpCam(cFrom, cStep1, smootherstep(BEATS.fourSteps, BEATS.step1First, f));
    } else if (f < BEATS.sighLoudly) {
      cam = lerpCam(cStep1, cBlink, smootherstep(BEATS.step1First, BEATS.dontBlink + 12, f));
      cam = pushHold(cam, Math.max(0, f - (BEATS.dontBlink + 12)), 0.008);
    } else {
      cam = lerpCam(cBlink, cSigh, smootherstep(BEATS.sighLoudly, BEATS.secretChild, f));
    }
  }
  // 5. CLASS THINKS SECRET CHILD (474..554): Pull back & wide sweep capturing shocked classmates & secret baby icon
  else if (f < BEATS.step2Second) {
    const c0 = makeCam(-0.08, 1.36, -2.52, -0.52, 1.06, -0.70, 40, 0.025);
    const cWide = makeCam(-0.35, 1.82, -4.35, 0.0, 1.24, 1.70, 49, -0.02);
    const cSweep = makeCam(0.30, 1.78, -4.35, 0.0, 1.24, 1.70, 49, 0.02);
    if (f < BEATS.secretChild + 36) {
      cam = lerpCam(c0, cWide, smootherstep(BEATS.secretChild, BEATS.secretChild + 36, f));
    } else {
      cam = lerpCam(cWide, cSweep, smootherstep(BEATS.secretChild + 36, BEATS.step2Second, f));
    }
  }
  // 6. STEP 2: SINGLE-TAKE TRAVEL DOWN CLASSROOM AISLE TO BACK ROW BULLY (554..810)
  else if (f < BEATS.step3Third) {
    const c0 = makeCam(0.30, 1.78, -4.35, 0.0, 1.24, 1.70, 49, 0.02);
    const cAisle = makeCam(-1.18, 1.50, -2.25, 0.25, 1.24, 1.25, 44, -0.02);
    const cMidAisle = makeCam(-0.42, 1.54, -0.85, 1.15, 1.12, 3.65, 48, 0.01);
    const cBully = makeCam(0.72, 1.56, 1.40, 1.85, 1.54, 4.10, 42, 0.02);
    const cHit = makeCam(0.80, 1.52, 1.52, 1.85, 1.52, 4.10, 43, -0.03);
    const cTwin = makeCam(-0.88, 1.76, -1.65, 0.22, 1.36, 2.20, 48, 0.02);

    if (f < BEATS.turnToBully + 24) {
      cam = lerpCam(c0, cAisle, smootherstep(BEATS.step2Second, BEATS.turnToBully + 24, f));
    } else if (f < BEATS.bullyReveal + 24) {
      cam = lerpCam(cAisle, cMidAisle, smootherstep(BEATS.turnToBully + 24, BEATS.bullyReveal + 24, f));
    } else if (f < BEATS.cleanYourRoom + 12) {
      cam = lerpCam(cMidAisle, cBully, smootherstep(BEATS.bullyReveal + 24, BEATS.cleanYourRoom + 12, f));
    } else if (f < BEATS.hesYourBrother) {
      cam = lerpCam(cBully, cHit, smootherstep(BEATS.cleanYourRoom + 12, BEATS.hitFreeze + 8, f));
      cam = pushHold(cam, Math.max(0, f - (BEATS.hitFreeze + 8)), 0.008);
    } else {
      cam = lerpCam(cHit, cTwin, smootherstep(BEATS.hesYourBrother, BEATS.step3Third, f));
    }
  }
  // 7. STEP 3: TRAVEL BACK UP AISLE (LEFT-AISLE TRACK CLEAR OF LAMP & CLOSEUP CROP) -> COFFEE SIP -> DIVORCE (810..966)
  else if (f < BEATS.divorceHit) {
    const cTwin = makeCam(-0.88, 1.76, -1.65, 0.22, 1.36, 2.20, 48, 0.02);
    const trackCam = makeCam(sim.heroX - 1.05, 1.48, Math.max(-3.65, sim.heroZ - 2.30), sim.heroX, 1.04, sim.heroZ, 42, -0.02);
    const cMug = makeCam(1.44, 1.36, -1.05, 0.26, 1.08, -3.45, 42, 0.015);
    const cRoom = makeCam(0.95, 1.46, -1.30, 0.15, 1.24, -3.65, 42, -0.02);
    if (f < BEATS.strollToDesk + 22) {
      cam = lerpCam(cTwin, trackCam, smootherstep(BEATS.step3Third, BEATS.strollToDesk + 22, f));
    } else if (f < BEATS.divorceLine) {
      cam = lerpCam(trackCam, cMug, smootherstep(BEATS.strollToDesk + 22, BEATS.sipSlurp + 10, f));
      cam = pushHold(cam, Math.max(0, f - (BEATS.sipSlurp + 10)), 0.007);
    } else {
      cam = lerpCam(cMug, cRoom, smootherstep(BEATS.divorceLine, BEATS.divorceHit, f));
    }
  }
  // 8. HARD CUT PUNCHLINE #2: "since the DIVORCE!" -> Teacher collapses stunned into swivel chair (966..1074)
  else if (f < BEATS.step4Finally) {
    const cShock = makeCam(0.10, 1.48, -2.08, 0.0, 1.48, -4.45, 40, -0.045);
    const cSit = makeCam(0.22, 1.36, -2.26, 0.0, 1.26, -4.65, 41, 0.025);
    const cMemories = makeCam(0.08, 1.36, -2.54, 0.0, 1.24, -4.75, 40, -0.02);
    if (f < BEATS.chairImpact + 8) {
      cam = lerpCam(cShock, cSit, smootherstep(BEATS.divorceHit, BEATS.chairImpact + 8, f));
    } else {
      cam = lerpCam(cSit, cMemories, smootherstep(BEATS.chairImpact + 8, BEATS.step4Finally, f));
    }
  }
  // 9. STEP 4: RAISE HAND -> SNATCH KEYS -> SPRINT OUT DOOR & HALLWAY -> POLAR CAR ORBIT! (1074..1295)
  else {
    const cStart = makeCam(0.08, 1.36, -2.54, 0.0, 1.24, -4.75, 40, -0.02);
    const cHand = makeCam(-0.35, 1.40, -0.20, 0.16, 1.08, -3.15, 48, 0.01);
    const cKeys = makeCam(-0.15, 1.42, -0.25, 0.25, 1.06, -3.15, 48, -0.025);

    const makeTrail = (ff: number) => {
      const s = simAt(ff);
      const uOut = smootherstep(BEATS.sprintLot, BEATS.sprintLot + 14, ff);
      return makeCam(
        s.heroX - 2.45,
        1.48,
        lerp(-1.55, -1.95, clamp01((s.heroX - 4) / 14)),
        s.heroX + 1.35,
        1.22,
        -2.20,
        45,
        -0.03 * Math.sin(uOut * Math.PI)
      );
    };

    if (f < BEATS.snatchKeys) {
      const u = smootherstep(BEATS.step4Finally, BEATS.raiseHand + 14, f);
      cam = pushHold(lerpCam(cStart, cHand, u), Math.max(0, f - (BEATS.raiseHand + 14)), 0.008);
    } else if (f < BEATS.sprintLot) {
      const u = smootherstep(BEATS.snatchKeys, BEATS.keysGrab + 8, f);
      cam = pushHold(lerpCam(cHand, cKeys, u), Math.max(0, f - (BEATS.keysGrab + 8)), 0.01);
    } else if (f < BEATS.driveHome - 2) {
      const uOut = smootherstep(BEATS.sprintLot, BEATS.sprintLot + 14, f);
      cam = lerpCam(cKeys, makeTrail(f), uOut);
    } else {
      // Smooth polar orbit along sunlit driver side: front-left 3/4 (-0.35 rad) -> rear-left 3/4 chase (-2.38 rad)!
      const dt = f - (BEATS.driveHome - 2);
      const blendIn = smootherstep(0, 14, dt);
      const u = clamp01(dt / Math.max(1, TOTAL_FRAMES - (BEATS.driveHome - 2)));
      const cTrailEnd = makeTrail(BEATS.driveHome - 2);
      const theta = lerp(-0.35, -2.38, smootherstep(0.0, 0.92, u));
      const rad = lerp(8.4, 7.6, u);
      const cDrive = makeCam(
        sim.carX + Math.sin(theta) * rad,
        lerp(2.15, 2.05, u),
        sim.carZ + Math.cos(theta) * rad,
        sim.carX + 0.15,
        0.95,
        sim.carZ + 0.15,
        lerp(48, 46, u),
        lerp(-0.02, 0.04, u)
      );
      cam = lerpCam(cTrailEnd, cDrive, blendIn);
    }
  }

  return addKick(cam, f);
}

export const camAt = cameraAt;

/** Thin-lens depth-of-field table (tracks Hero on stroll/aisle/sprint & getaway car dynamically) */
export function dofAt(f: number, cam: CamPose): { focusM: number; cInf: number } {
  const sim = simAt(f);
  const sh = shotAt(f);
  const target = new THREE.Vector3(...sh.subjectPos);
  if (f >= BEATS.step2Second && f < BEATS.bullyReveal + 24) {
    target.set(-0.55, 1.08, -0.7);
  } else if (f >= BEATS.strollToDesk && f < BEATS.loudSip) {
    target.set(sim.heroX, 1.06, sim.heroZ);
  } else if (f >= BEATS.sprintLot && f < BEATS.driveHome - 2) {
    target.set(sim.heroX, 1.08, sim.heroZ);
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 6.2 };
  } else if (f >= BEATS.driveHome - 2) {
    target.set(sim.carX, 0.95, sim.carZ);
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 4.5 };
  }
  const focusM = Math.max(1.2, cam.pos.distanceTo(target));
  if (sh.id === "doom_dies") return { focusM, cInf: 14 };
  if (sh.id === "hook_mom" || sh.id === "step1_dont_blink") return { focusM, cInf: 11 };
  if (sh.id === "step3_divorce_sit") return { focusM, cInf: 13 };
  if (sh.id === "step1_class_gasp" || sh.id === "step4_car_drive") return { focusM, cInf: 3.5 };
  return { focusM, cInf: 6.5 };
}
