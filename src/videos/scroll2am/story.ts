import * as THREE from "three";
import { LightMode } from "./lights";
import { BEATS, FPS, TOTAL_FRAMES, VOICE_ENV } from "./timing";

export { BEATS, FPS, TOTAL_FRAMES, VOICE_ENV };

export const NEW_X = 48.0;

export interface ShotDef {
  id: string;
  s: number;
  e: number;
  light: LightMode;
  subjectPos: [number, number, number];
}

export const SHOTS: ShotDef[] = [
  { id: "hook_door", s: 0, e: BEATS.mistakeHit, light: "night", subjectPos: [0.15, 1.24, -2.10] },
  { id: "punch_mistake", s: BEATS.mistakeHit, e: BEATS.youSee, light: "doom", subjectPos: [-0.62, 1.24, -2.55] },
  { id: "loud_reactor", s: BEATS.youSee, e: BEATS.threeSteps, light: "night", subjectPos: [-0.62, 1.05, -2.30] },
  { id: "step1_point", s: BEATS.threeSteps, e: BEATS.whisperBehind, light: "night", subjectPos: [0.35, 1.26, -2.55] },
  { id: "whisper_behind", s: BEATS.whisperBehind, e: BEATS.momSprint, light: "doom", subjectPos: [1.22, 1.32, -2.15] },
  { id: "hallway_sprint", s: BEATS.momSprint, e: BEATS.step2Start, light: "night", subjectPos: [6.4, 1.28, -0.95] },
  { id: "step2_ceiling", s: BEATS.step2Start, e: BEATS.sweatSplat, light: "night", subjectPos: [0.72, 1.60, -1.05] },
  { id: "sweat_hit", s: BEATS.sweatSplat, e: BEATS.sellingHouse, light: "night", subjectPos: [0.72, 1.56, -1.05] },
  { id: "punch_selling", s: BEATS.sellingHouse, e: BEATS.step3Start, light: "day", subjectPos: [19.1, 1.38, 2.2] },
  { id: "step3_truck", s: BEATS.step3Start, e: BEATS.setupBed, light: "day", subjectPos: [28.15, 1.48, 2.8] },
  { id: "setup_peace", s: BEATS.setupBed, e: BEATS.handleTurn, light: "day", subjectPos: [NEW_X - 0.62, 1.22, -2.38] },
  { id: "loop_door", s: BEATS.handleTurn, e: TOTAL_FRAMES, light: "night", subjectPos: [NEW_X + 0.55, 1.15, -1.45] },
];

/** Hard cuts ONLY on the 2 punchlines! Every other transition travels cleanly through 3D space. */
export const HARD_CUTS: readonly number[] = [BEATS.mistakeHit, BEATS.sellingHouse];

export interface Kick {
  f: number;
  ampY: number;
  ampRot: number;
  dur: number;
}

export const KICKS: readonly Kick[] = [
  { f: BEATS.shovePhone, ampY: 0.045, ampRot: 0.012, dur: 5 },
  { f: BEATS.mistakeHit, ampY: 0.12, ampRot: 0.028, dur: 7 },
  { f: BEATS.nuclearReactor, ampY: 0.075, ampRot: 0.018, dur: 6 },
  { f: BEATS.sitStraightUp, ampY: 0.08, ampRot: 0.016, dur: 6 },
  { f: BEATS.whisperBehind, ampY: 0.09, ampRot: 0.022, dur: 6 },
  { f: BEATS.momSprint, ampY: 0.07, ampRot: 0.016, dur: 5 },
  { f: BEATS.sweatSplat, ampY: 0.14, ampRot: 0.030, dur: 7 },
  { f: BEATS.sellingHouse, ampY: 0.13, ampRot: 0.026, dur: 7 },
  { f: BEATS.setupBed + 12, ampY: 0.06, ampRot: 0.014, dur: 5 },
  { f: BEATS.handleClick, ampY: 0.09, ampRot: 0.020, dur: 6 },
];

export function shotAt(f: number): ShotDef {
  for (let i = 0; i < SHOTS.length; i++) {
    if (f >= SHOTS[i].s && f < SHOTS[i].e) return SHOTS[i];
  }
  return SHOTS[SHOTS.length - 1];
}

export function clamp01(t: number): number { return Math.max(0, Math.min(1, t)); }
export function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
export function smootherstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / Math.max(1e-5, b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
export function glide(a: number, b: number, x: number): number {
  const tLin = clamp01((x - a) / Math.max(1e-5, b - a));
  return 0.22 * tLin + 0.78 * smootherstep(a, b, x);
}
export function dampedSpring(dtFrames: number, omega = 0.28, zeta = 0.36): number {
  if (dtFrames <= 0) return 0;
  const w = omega, wd = w * Math.sqrt(Math.max(0.01, 1 - zeta * zeta)), env = Math.exp(-zeta * w * dtFrames);
  return 1 - env * (Math.cos(wd * dtFrames) + ((zeta * w) / wd) * Math.sin(wd * dtFrames));
}
export function voiceAmpAt(f: number): number {
  const idx = Math.max(0, Math.min(VOICE_ENV.length - 1, Math.round(f)));
  return VOICE_ENV[idx] ?? 0;
}

export interface SimState {
  doorYaw: number;
  handleAngle: number;
  heroX: number;
  heroY: number;
  heroZ: number;
  heroRoll: number;
  heroVisible: boolean;
  momX: number;
  momY: number;
  momZ: number;
  momPhase: number;
  momVisible: boolean;
  dadX: number;
  dadY: number;
  dadZ: number;
  dadPhase: number;
  dadVisible: boolean;
  pillowLift: number;
  pillowSquish: number;
  blanketGlow: number;
  blanketBreath: number;
  phoneVisible: boolean;
  sweatY: number;
  sweatVel: number;
  sweatVisible: boolean;
  sweatSplatT: number;
  fanAngle: number;
  newBedPop: number;
  newStandPop: number;
  newNightBlend: number;
  newDoorYaw: number;
  newHandleAngle: number;
}

export function simAt(f: number): SimState {
  // ---- BEDROOM DOOR & HANDLE (matches handleAngle=0, doorYaw=0.10 cleanly at both f=0 & f=995!) ----
  let doorYaw = 0.10;
  if (f < BEATS.doorCrack) {
    doorYaw = 0.10;
  } else if (f < BEATS.momPeek2am + 10) {
    doorYaw = lerp(0.10, 1.38, smootherstep(BEATS.doorCrack, BEATS.momPeek2am + 8, f));
  } else if (f < BEATS.momSprint) {
    doorYaw = 1.38;
  } else {
    doorYaw = 1.54; // Swung wide open flat against north hallway wall!
  }

  let handleAngle = 0;
  if (f >= 10 && f < BEATS.doorCrack) {
    handleAngle = -0.45 * smootherstep(10, BEATS.doorCrack, f);
  } else if (f >= BEATS.doorCrack && f < BEATS.doorCrack + 14) {
    handleAngle = -0.45 * (1 - smootherstep(BEATS.doorCrack, BEATS.doorCrack + 14, f));
  }

  // ---- PILLOW & BLANKET PHYSICS ----
  let pillowLift = 0, pillowSquish = 0;
  if (f >= BEATS.shovePhone && f < BEATS.mistakeHit) {
    const u = clamp01((f - BEATS.shovePhone) / 16);
    pillowLift = Math.sin(u * Math.PI) * 0.24;
    pillowSquish = smootherstep(BEATS.underPillow, BEATS.fakeSleep, f) * 0.18;
  } else if (f >= BEATS.mistakeHit && f < BEATS.sitStraightUp) {
    pillowSquish = 0.16;
  }

  const breathRate = f >= BEATS.breathingLoud && f < BEATS.threeSteps ? 0.34 : 0.14;
  const breathAmp = f >= BEATS.breathingLoud && f < BEATS.threeSteps ? 0.085 : 0.025;
  const blanketBreath = Math.sin(f * breathRate) * breathAmp;

  // Glow fades cleanly back to 0 by TOTAL_FRAMES-1 so Frame 0 === Frame 995!
  let blanketGlow = 0;
  if (f >= BEATS.shovePhone && f < BEATS.nuclearReactor) {
    blanketGlow = 0.25 + 0.15 * Math.sin(f * 0.22);
  }
  if (f >= BEATS.blanketGlow && f < BEATS.threeSteps) {
    const u = smootherstep(BEATS.blanketGlow, BEATS.nuclearReactor + 6, f);
    blanketGlow = lerp(0.35, 1.0, u) + 0.18 * Math.sin(f * 0.55) * u;
  } else if (f >= BEATS.threeSteps && f < BEATS.sitStraightUp) {
    blanketGlow = (1 - smootherstep(BEATS.threeSteps, BEATS.sitStraightUp, f)) * 0.7;
  } else if (f >= BEATS.scrollPeace && f < BEATS.handleTurn) {
    blanketGlow = 0.14 * Math.sin(clamp01((f - BEATS.scrollPeace) / (BEATS.handleTurn - BEATS.scrollPeace)) * Math.PI);
  }

  // ---- HERO MOTION ----
  let heroX = -0.62, heroY = 0.26, heroZ = -2.38, heroRoll = 0, heroVisible = true;
  if (f < BEATS.crawlCeiling) {
    if (f >= BEATS.underPillow && f < BEATS.sitStraightUp) {
      heroY = lerp(0.26, 0.32, smootherstep(BEATS.underPillow, BEATS.fakeSleep, f));
    } else if (f >= BEATS.sitStraightUp && f < BEATS.step2Start) {
      const pop = dampedSpring(f - BEATS.sitStraightUp, 0.38, 0.42);
      heroY = 0.26 + pop * 0.12;
      heroZ = -2.38 + pop * 0.12;
    }
  } else if (f < BEATS.sellingHouse) {
    // Hero clings flush against 2.88m ceiling DIRECTLY ABOVE Dad at (0.72, 1.14, -1.05)!
    const u = smootherstep(BEATS.crawlCeiling, BEATS.crawlCeiling + 22, f);
    heroX = lerp(0.15, 0.72, u);
    heroY = lerp(0.92, 1.14, u);
    heroZ = lerp(-2.05, -1.05, u);
    heroRoll = Math.sin(f * 0.32) * 0.025;
  } else if (f < BEATS.setupBed) {
    // Peeking clearly over lowered cardboard front rim in Moving Truck (28.15, 0.78, 2.8)!
    heroX = 28.15;
    heroY = 0.80;
    heroZ = 2.80;
    heroVisible = f >= BEATS.step3Start;
  } else {
    const pop = dampedSpring(f - BEATS.setupBed, 0.30, 0.40);
    heroX = NEW_X - 0.62;
    heroY = lerp(0.95, 0.26, pop);
    heroZ = -2.38;
  }

  // ---- MOM MOTION ----
  let momX = 1.95, momY = 0.06, momZ = -1.00, momPhase = 0, momVisible = true;
  if (f < BEATS.momPeek2am) {
    const u = smootherstep(BEATS.doorCrack, BEATS.momPeek2am, f);
    momX = lerp(1.95, 1.24, u);
    momZ = -1.00;
  } else if (f < BEATS.momSprint) {
    momX = 1.14;
    momZ = -1.18;
  } else if (f < BEATS.step2Start) {
    const u = smootherstep(BEATS.momSprint, BEATS.step2Start - 2, f);
    momX = lerp(1.55, 10.6, u);
    momZ = -0.95;
    momPhase = u * 5.2;
  } else if (f < BEATS.bringsDad) {
    momX = 2.40;
    momZ = -1.20;
    momVisible = false;
  } else if (f < BEATS.sellingHouse) {
    // Mom stands cleanly right beside Dad at X = 1.56 (zero head overlap!)
    const u = smootherstep(BEATS.bringsDad, BEATS.bringsDad + 24, f);
    momX = lerp(2.25, 1.56, u);
    momZ = -1.14;
    momPhase = u * 1.8;
    if (f >= BEATS.sweatSplat && f < BEATS.sweatSplat + 14) {
      momY = 0.06 + Math.sin(((f - BEATS.sweatSplat) / 14) * Math.PI) * 0.14;
    }
  } else if (f < BEATS.step3Start + 20) {
    const u = clamp01((f - BEATS.sellingHouse) / 55);
    momX = lerp(18.1, 21.4, u);
    momY = 0.0;
    momZ = lerp(2.85, 3.05, u);
    momPhase = u * 2.5;
  } else if (f >= BEATS.handleClick) {
    momX = NEW_X + 1.95;
    momY = 0.06;
    momZ = -1.00;
  } else {
    momVisible = false;
  }

  // ---- DAD MOTION ----
  let dadX = 2.45, dadY = 0.06, dadZ = -1.05, dadPhase = 0, dadVisible = false;
  if (f >= BEATS.bringsDad && f < BEATS.sellingHouse) {
    dadVisible = true;
    const u = smootherstep(BEATS.bringsDad, BEATS.bringsDad + 24, f);
    dadX = lerp(2.15, 0.72, u);
    dadZ = -1.05;
    dadPhase = u * 1.6;
    if (f >= BEATS.sweatSplat && f < BEATS.sweatSplat + 14) {
      dadY = 0.06 + Math.sin(((f - BEATS.sweatSplat) / 14) * Math.PI) * 0.18;
    }
  } else if (f >= BEATS.sellingHouse && f < BEATS.step3Start + 20) {
    dadVisible = true;
    const u = clamp01((f - BEATS.sellingHouse) / 55);
    dadX = lerp(19.4, 22.8, u);
    dadY = 0.0;
    dadZ = lerp(2.85, 3.05, u);
    dadPhase = u * 2.2;
  }

  // ---- SWEAT DROP GRAVITY BALLISTICS (aligned dead-center from Hero chin 1.92m -> Dad crown 1.56m at (0.72, 1.56, -1.05)!) ----
  let sweatY = 1.92, sweatVel = 0, sweatVisible = false, sweatSplatT = 0;
  const dropStart = BEATS.sweatForm + 14;
  const dropEnd = BEATS.sweatSplat;
  if (f >= BEATS.sweatForm && f < dropStart) {
    sweatVisible = true;
    const u = clamp01((f - BEATS.sweatForm) / 14);
    sweatY = 1.92 - u * 0.05;
  } else if (f >= dropStart && f < dropEnd) {
    sweatVisible = true;
    const u = (f - dropStart) / Math.max(1, dropEnd - dropStart);
    sweatY = lerp(1.87, 1.56, u * u);
    sweatVel = u;
  } else if (f >= dropEnd && f < dropEnd + 16) {
    sweatSplatT = clamp01((f - dropEnd) / 15);
  }

  // ---- NEW HOUSE SETUP & EXACT 90-DEG SYMMETRIC FAN LOOP ----
  const newBedPop = f >= BEATS.setupBed ? dampedSpring(f - BEATS.setupBed, 0.34, 0.38) : 0;
  const newStandPop = f >= BEATS.setupBed + 8 ? dampedSpring(f - (BEATS.setupBed + 8), 0.34, 0.38) : 0;
  const newNightBlend = smootherstep(BEATS.scrollPeace + 14, BEATS.handleTurn + 6, f);

  let newHandleAngle = 0, newDoorYaw = 0;
  if (f >= BEATS.handleTurn && f < BEATS.handleClick) {
    newHandleAngle = -0.45 * smootherstep(BEATS.handleTurn + 8, BEATS.handleClick, f);
  } else if (f >= BEATS.handleClick) {
    newHandleAngle = -0.45 * (1 - smootherstep(BEATS.handleClick + 6, BEATS.handleClick + 22, f));
    newDoorYaw = lerp(0, 0.10, smootherstep(BEATS.handleClick, TOTAL_FRAMES - 1, f));
  }

  const fanAngle = (f / (TOTAL_FRAMES - 1)) * (Math.PI * 2 * 4); // Exact integer turns at loop boundary!
  const phoneVisible = f < BEATS.underPillow || (f >= BEATS.step3Start && f < BEATS.setupBed) || f >= BEATS.scrollPeace;

  return {
    doorYaw, handleAngle, heroX, heroY, heroZ, heroRoll, heroVisible,
    momX, momY, momZ, momPhase, momVisible,
    dadX, dadY, dadZ, dadPhase, dadVisible,
    pillowLift, pillowSquish, blanketGlow, blanketBreath, phoneVisible,
    sweatY, sweatVel, sweatVisible, sweatSplatT, fanAngle,
    newBedPop, newStandPop, newNightBlend, newDoorYaw, newHandleAngle,
  };
}

export interface CamPose { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number }
function makeCam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 44, roll = 0): CamPose {
  return { pos: new THREE.Vector3(px, py, pz), look: new THREE.Vector3(lx, ly, lz), fov, roll };
}
function lerpCam(a: CamPose, b: CamPose, t: number): CamPose {
  return { pos: a.pos.clone().lerp(b.pos, t), look: a.look.clone().lerp(b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll, b.roll, t) };
}
function cubicBezierCam(p0: CamPose, c1: CamPose, c2: CamPose, p2: CamPose, t: number): CamPose {
  const u = clamp01(t), iu = 1 - u;
  const w0 = iu * iu * iu, w1 = 3 * iu * iu * u, w2 = 3 * iu * u * u, w3 = u * u * u;
  return {
    pos: new THREE.Vector3(
      w0 * p0.pos.x + w1 * c1.pos.x + w2 * c2.pos.x + w3 * p2.pos.x,
      w0 * p0.pos.y + w1 * c1.pos.y + w2 * c2.pos.y + w3 * p2.pos.y,
      w0 * p0.pos.z + w1 * c1.pos.z + w2 * c2.pos.z + w3 * p2.pos.z
    ),
    look: new THREE.Vector3(
      w0 * p0.look.x + w1 * c1.look.x + w2 * c2.look.x + w3 * p2.look.x,
      w0 * p0.look.y + w1 * c1.look.y + w2 * c2.look.y + w3 * p2.look.y,
      w0 * p0.look.z + w1 * c1.look.z + w2 * c2.look.z + w3 * p2.look.z
    ),
    fov: w0 * p0.fov + w1 * c1.fov + w2 * c2.fov + w3 * p2.fov,
    roll: w0 * p0.roll + w1 * c1.roll + w2 * c2.roll + w3 * p2.roll,
  };
}
function pushHold(base: CamPose, localF: number, ratePerFrame: number): CamPose {
  const dir = base.look.clone().sub(base.pos).normalize();
  return { pos: base.pos.clone().addScaledVector(dir, localF * ratePerFrame), look: base.look.clone(), fov: base.fov, roll: base.roll };
}
function addKick(cam: CamPose, f: number): CamPose {
  let offY = 0, roll = 0;
  for (const k of KICKS) {
    const df = f - k.f;
    if (df >= 0 && df < k.dur) {
      const env = Math.exp(-df * 0.42), sign = df % 2 === 0 ? 1 : -1;
      offY += sign * k.ampY * env;
      roll += -sign * k.ampRot * env;
    }
  }
  cam.pos.y += offY; cam.look.y += offY * 0.35; cam.roll += roll;
  return cam;
}

export function cameraAt(f: number): CamPose {
  const sim = simAt(f);
  let cam: CamPose;

  // Shared exact loop endpoint pose: wide inside bedroom framing Hero on bed left + Nightstand clock + Mom cracking door right!
  const LOOP_POSE = makeCam(-0.34, 1.56, 2.02, 0.24, 1.24, -1.75, 64, 0.0);
  const punchMistakeBase = makeCam(0.24, 1.38, 0.56, -0.58, 1.16, -2.42, 52, -0.045);

  // 1. HOOK (0..153)
  if (f < BEATS.mistakeHit) {
    const cDoor = makeCam(-0.18, 1.52, 1.98, 0.36, 1.26, -1.65, 64, 0.015);
    const cPeek = makeCam(-0.12, 1.48, 1.88, 0.42, 1.28, -1.55, 64, -0.015);
    const cPeekHold = makeCam(-0.10, 1.46, 1.80, 0.40, 1.26, -1.55, 62, -0.010);
    const cShove = makeCam(0.22, 1.40, 0.78, -0.62, 1.14, -2.42, 52, 0.024);
    const cFake = makeCam(0.20, 1.36, 0.62, -0.62, 1.10, -2.42, 52, -0.018);

    if (f < BEATS.doorCrack) cam = lerpCam(LOOP_POSE, cDoor, glide(0, BEATS.doorCrack, f));
    else if (f < BEATS.momPeek2am) cam = lerpCam(cDoor, cPeek, glide(BEATS.doorCrack, BEATS.momPeek2am, f));
    else if (f < BEATS.momPeek2am + 14) cam = lerpCam(cPeek, cPeekHold, glide(BEATS.momPeek2am, BEATS.momPeek2am + 14, f));
    else if (f < BEATS.shovePhone) cam = lerpCam(cPeekHold, cShove, glide(BEATS.momPeek2am + 14, BEATS.shovePhone, f));
    else if (f < BEATS.underPillow) cam = lerpCam(cShove, cFake, glide(BEATS.shovePhone, BEATS.underPillow, f));
    else cam = pushHold(cFake, f - BEATS.underPillow, 0.008);
  }
  // 2. HARD CUT PUNCHLINE #1 (153..187)
  else if (f < BEATS.youSee) {
    cam = pushHold(punchMistakeBase, f - BEATS.mistakeHit, 0.010);
    cam.roll += (f - BEATS.mistakeHit) * 0.0015;
  }
  // 3. BREATHING LOUD & NUCLEAR REACTOR -> STEP 1 POINT -> BEHIND YOU! (187..462)
  else if (f < BEATS.momSprint) {
    const punchEnd = pushHold(punchMistakeBase, BEATS.youSee - BEATS.mistakeHit, 0.010);
    punchEnd.roll += (BEATS.youSee - BEATS.mistakeHit) * 0.0015;
    const cBreath = makeCam(0.38, 1.36, 0.44, -0.58, 1.10, -2.35, 50, 0.015);
    const cReactor = makeCam(0.56, 1.44, 1.05, -0.45, 1.08, -2.25, 54, -0.025);
    const cThree = makeCam(0.42, 1.46, 0.92, -0.25, 1.18, -2.35, 52, 0.015);
    const cSitUp = makeCam(-0.88, 1.48, 0.95, 0.15, 1.26, -2.42, 58, -0.018);
    // Pulled back cleanly so Hero, Dark Coat-Rack Corner, AND Mom in Doorway are ALL 100% inside frame!
    const cPoint = makeCam(-1.58, 1.50, 1.08, 0.56, 1.32, -2.25, 64, 0.015);
    const cBehind = makeCam(-1.45, 1.48, 0.98, 0.68, 1.32, -2.15, 64, -0.035);

    if (f < BEATS.breathingLoud + 14) cam = lerpCam(punchEnd, cBreath, glide(BEATS.youSee, BEATS.breathingLoud + 14, f));
    else if (f < BEATS.blanketGlow) cam = lerpCam(cBreath, cReactor, glide(BEATS.breathingLoud + 14, BEATS.blanketGlow, f));
    else if (f < BEATS.threeSteps) cam = lerpCam(cReactor, cThree, glide(BEATS.blanketGlow, BEATS.threeSteps, f));
    else if (f < BEATS.sitStraightUp) cam = lerpCam(cThree, cSitUp, glide(BEATS.threeSteps, BEATS.sitStraightUp, f));
    else if (f < BEATS.whisperBehind) cam = lerpCam(cSitUp, cPoint, glide(BEATS.sitStraightUp, BEATS.whisperBehind, f));
    else cam = lerpCam(cPoint, cBehind, glide(BEATS.whisperBehind, BEATS.momSprint, f));
  }
  // 4. SINGLE-TAKE HALLWAY SPRINT -> BACK CLEANLY THROUGH DOORWAY -> CEILING & SWEAT DROP (462..703)
  else if (f < BEATS.sellingHouse) {
    const cBehind = makeCam(-1.45, 1.48, 0.98, 0.68, 1.32, -2.15, 64, -0.035);
    // Enter hallway cleanly on doorway centerline Z=-0.95 (zero doorframe trim clipping, dark corners framing doorway!)
    const cDoorGate = makeCam(0.92, 1.44, -0.95, 5.80, 1.24, -0.95, 60, 0.015);
    const cHallFollow = makeCam(5.40, 1.38, -0.78, 9.20, 1.22, -0.98, 54, -0.020);
    // Ultra-snappy whip-pan looking straight through open doorway at bedroom center (-0.2, 1.30, -1.65)!
    const cReturnDoor = makeCam(3.00, 1.44, -0.82, -0.20, 1.30, -1.65, 58, 0.0);
    const cReturnRoom = makeCam(-1.75, 1.46, 0.42, 0.78, 1.50, -1.20, 62, 0.015);
    const cCeilingLook = makeCam(-1.82, 1.45, 0.45, 0.82, 1.48, -1.20, 62, -0.02);
    const cDadEnter = makeCam(-1.78, 1.44, 0.44, 0.84, 1.44, -1.20, 62, 0.015);
    const cSweatDrop = makeCam(-1.70, 1.44, 0.40, 0.86, 1.44, -1.20, 60, -0.018);
    const cSplatEnd = makeCam(-1.60, 1.46, 0.36, 0.88, 1.42, -1.20, 58, 0.022);

    if (f < BEATS.momSprint + 14) {
      cam = cubicBezierCam(
        cBehind,
        makeCam(-0.65, 1.45, -0.45, 2.20, 1.30, -1.10, 60, 0),
        makeCam(0.35, 1.43, -0.92, 4.10, 1.26, -0.98, 58, 0),
        cDoorGate,
        glide(BEATS.momSprint, BEATS.momSprint + 14, f)
      );
    } else if (f < BEATS.step2Start) {
      cam = lerpCam(cDoorGate, cHallFollow, glide(BEATS.momSprint + 14, BEATS.step2Start, f));
    } else if (f < BEATS.step2Start + 5) {
      // Polar-safe fast whip-turn straight west down the corridor so f=518 faces bedroom door cleanly
      const t = smootherstep(BEATS.step2Start, BEATS.step2Start + 5, f);
      cam = lerpCam(cHallFollow, cReturnDoor, t);
    } else if (f < BEATS.crawlCeiling + 14) {
      cam = lerpCam(cReturnDoor, cReturnRoom, glide(BEATS.step2Start + 5, BEATS.crawlCeiling + 14, f));
    } else if (f < BEATS.bringsDad) {
      cam = lerpCam(cReturnRoom, cCeilingLook, glide(BEATS.crawlCeiling + 14, BEATS.bringsDad, f));
    } else if (f < BEATS.sweatForm) {
      cam = lerpCam(cCeilingLook, cDadEnter, glide(BEATS.bringsDad, BEATS.sweatForm, f));
    } else if (f < BEATS.sweatSplat) {
      cam = lerpCam(cDadEnter, cSweatDrop, glide(BEATS.sweatForm, BEATS.sweatSplat, f));
    } else {
      cam = lerpCam(cSweatDrop, cSplatEnd, glide(BEATS.sweatSplat, BEATS.sellingHouse, f));
    }

    if (f >= BEATS.sweatForm && f < BEATS.sweatSplat + 8) {
      const w = smootherstep(BEATS.sweatForm, BEATS.sweatForm + 6, f) * (1 - smootherstep(BEATS.sweatSplat + 2, BEATS.sweatSplat + 8, f));
      cam.look.lerp(new THREE.Vector3(0.72, sim.sweatY, -1.05), w * 0.22);
    }
  }
  // 5. HARD CUT PUNCHLINE #2 (703..741): Old House + Real Estate Icon Sign + Parents
  else if (f < BEATS.step3Start) {
    const cYardA = makeCam(19.6, 1.78, 10.6, 19.1, 1.48, 2.2, 58, -0.02);
    const cYardB = makeCam(21.2, 1.76, 10.2, 19.5, 1.46, 2.2, 58, 0.015);
    cam = lerpCam(cYardA, cYardB, glide(BEATS.sellingHouse, BEATS.step3Start, f));
  }
  // 6. STEP THREE: WIDE TRUCK REVEAL -> FLY INTO OPEN REAR TAILGATE -> BACK OUT CLEARLY TO NEW HOUSE -> HANDLE -> LOOP! (741..996)
  else {
    const cYardB = makeCam(21.2, 1.76, 10.2, 19.5, 1.46, 2.2, 58, 0.015);
    const cTruckSideWide = makeCam(27.5, 2.18, 12.8, 27.4, 1.88, 2.8, 60, -0.01);
    const cRampEntry = makeCam(36.2, 1.76, 2.8, 28.6, 1.46, 2.8, 48, -0.015);
    const cInTruck = makeCam(30.1, 1.56, 2.8, 28.0, 1.42, 2.8, 44, 0.018);
    // Pull straight back out open tailgate looking at Hero + hand truck BEFORE turning toward New House!
    const cTruckExit = makeCam(36.4, 1.82, 2.8, 29.0, 1.46, 2.8, 50, -0.012);
    const cNewFoyer = makeCam(NEW_X + 0.15, 1.54, 3.6, NEW_X - 0.30, 1.20, -2.25, 56, 0.015);
    const cNewBed = makeCam(NEW_X + 0.05, 1.44, 0.95, NEW_X - 0.55, 1.18, -2.35, 52, -0.015);
    const cScrollPeace = makeCam(NEW_X + 0.05, 1.44, 0.72, NEW_X - 0.42, 1.20, -2.32, 52, 0.012);
    // Keep Hero & cyan phone + bright bed highlights on left while handle clicks on right!
    const cHandleClick = makeCam(NEW_X - 0.16, 1.46, 1.48, NEW_X + 0.34, 1.20, -1.78, 60, -0.022);
    const loopEnd = makeCam(
      NEW_X + LOOP_POSE.pos.x, LOOP_POSE.pos.y, LOOP_POSE.pos.z,
      NEW_X + LOOP_POSE.look.x, LOOP_POSE.look.y, LOOP_POSE.look.z,
      LOOP_POSE.fov, LOOP_POSE.roll
    );

    if (f < BEATS.step3Start + 14) {
      cam = lerpCam(cYardB, cTruckSideWide, glide(BEATS.step3Start, BEATS.step3Start + 14, f));
    } else if (f < BEATS.hideTruck + 10) {
      cam = cubicBezierCam(
        cTruckSideWide,
        makeCam(35.8, 2.05, 9.6, 28.8, 1.48, 2.8, 52, 0),
        makeCam(38.2, 1.92, 5.2, 30.2, 1.46, 2.8, 50, -0.01),
        cRampEntry,
        glide(BEATS.step3Start + 14, BEATS.hideTruck + 10, f)
      );
    } else if (f < BEATS.setupBed) {
      cam = lerpCam(cRampEntry, cInTruck, glide(BEATS.hideTruck + 10, BEATS.setupBed, f));
    } else if (f < BEATS.setupBed + 10) {
      cam = lerpCam(cInTruck, cTruckExit, glide(BEATS.setupBed, BEATS.setupBed + 10, f));
    } else if (f < BEATS.setupBed + 24) {
      cam = cubicBezierCam(
        cTruckExit,
        makeCam(38.2, 1.88, 3.6, 44.5, 1.48, 1.4, 52, 0),
        makeCam(43.5, 1.72, 4.4, NEW_X - 0.3, 1.34, -1.2, 55, 0.01),
        cNewFoyer,
        glide(BEATS.setupBed + 10, BEATS.setupBed + 24, f)
      );
    } else if (f < BEATS.scrollPeace) {
      cam = lerpCam(cNewFoyer, cNewBed, glide(BEATS.setupBed + 24, BEATS.scrollPeace, f));
    } else if (f < BEATS.handleTurn) {
      cam = lerpCam(cNewBed, cScrollPeace, glide(BEATS.scrollPeace, BEATS.handleTurn, f));
    } else if (f < BEATS.handleClick) {
      cam = lerpCam(cScrollPeace, cHandleClick, glide(BEATS.handleTurn, BEATS.handleClick, f));
    } else {
      cam = lerpCam(cHandleClick, loopEnd, glide(BEATS.handleClick, TOTAL_FRAMES - 1, f));
    }
  }

  return addKick(cam, f);
}

export const camAt = cameraAt;

export function dofAt(f: number, cam: CamPose): { focusM: number; cInf: number } {
  const sh = shotAt(f);
  const target = new THREE.Vector3(...sh.subjectPos);
  const focusM = Math.max(0.8, cam.pos.distanceTo(target));

  if (sh.id === "punch_mistake" || sh.id === "whisper_behind") return { focusM, cInf: 11 };
  if (sh.id === "sweat_hit" || (f >= BEATS.sweatForm && f < BEATS.sellingHouse)) return { focusM, cInf: 7.5 };
  if (f >= BEATS.underPillow && f < BEATS.mistakeHit) return { focusM, cInf: 8.5 };
  if (sh.id === "hallway_sprint" || sh.id === "punch_selling" || sh.id === "step3_truck" || (f >= BEATS.setupBed && f < BEATS.setupBed + 24)) return { focusM, cInf: 0 };
  if (f >= BEATS.handleTurn && f < TOTAL_FRAMES - 14) return { focusM, cInf: 7.0 };
  return { focusM, cInf: 4.5 };
}
