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
  { id: "hook_ruined", s: 0, e: BEATS.mistakeHit, light: "shop", subjectPos: [0.0, 1.38, -2.15] },
  { id: "punch_mistake", s: BEATS.mistakeHit, e: BEATS.youSee, light: "doom", subjectPos: [0.0, 1.34, -2.15] },
  { id: "weak_god", s: BEATS.youSee, e: BEATS.threeSteps, light: "shop", subjectPos: [-0.60, 1.42, -1.90] },
  { id: "step1_stand", s: BEATS.threeSteps, e: BEATS.step2Start, light: "shop", subjectPos: [0.35, 1.38, -2.20] },
  { id: "step2_mirror", s: BEATS.step2Start, e: BEATS.nowTwins, light: "shop", subjectPos: [0.0, 1.44, -5.85] },
  { id: "punch_twins", s: BEATS.nowTwins, e: BEATS.step3Start, light: "shop", subjectPos: [0.0, 1.40, -2.10] },
  { id: "step3_apron", s: BEATS.step3Start, e: BEATS.tossWindow, light: "shop", subjectPos: [0.0, 1.38, -1.60] },
  { id: "step3_toss", s: BEATS.tossWindow, e: BEATS.runShop, light: "day", subjectPos: [0.0, 1.35, 5.60] },
  { id: "step3_victim", s: BEATS.runShop, e: BEATS.reachesWallet, light: "shop", subjectPos: [0.0, 1.38, -2.15] },
  { id: "loop_wallet", s: BEATS.reachesWallet, e: TOTAL_FRAMES, light: "shop", subjectPos: [0.0, 1.34, -2.15] },
];

/** Hard cuts ONLY on the sharpest 2 comedy punchlines */
export const HARD_CUTS: readonly number[] = [BEATS.mistakeHit, BEATS.nowTwins];

export interface Kick {
  f: number;
  ampY: number;
  ampRot: number;
  dur: number;
}

export const KICKS: readonly Kick[] = [
  { f: BEATS.ruinsHaircut, ampY: 0.05, ampRot: 0.012, dur: 5 },
  { f: BEATS.mistakeHit, ampY: 0.13, ampRot: 0.028, dur: 7 },
  { f: BEATS.godReveal, ampY: 0.09, ampRot: 0.020, dur: 6 },
  { f: BEATS.standUp, ampY: 0.07, ampRot: 0.015, dur: 5 },
  { f: BEATS.grabClippers, ampY: 0.08, ampRot: 0.018, dur: 6 },
  { f: BEATS.sitsDown, ampY: 0.11, ampRot: 0.022, dur: 7 },
  { f: BEATS.nowTwins, ampY: 0.13, ampRot: 0.026, dur: 7 },
  { f: BEATS.windowCrash, ampY: 0.16, ampRot: 0.032, dur: 8 },
  { f: BEATS.ruinHairline + 14, ampY: 0.07, ampRot: 0.016, dur: 6 },
  { f: BEATS.walletGrab, ampY: 0.08, ampRot: 0.018, dur: 6 },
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

/** Damped spring oscillator for physical chair hydraulics, shop door, bell & awning */
export function dampedSpring(dtFrames: number, omega = 0.28, zeta = 0.36): number {
  if (dtFrames <= 0) return 0;
  const w = omega;
  const wd = w * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  const env = Math.exp(-zeta * w * dtFrames);
  return 1 - env * (Math.cos(wd * dtFrames) + ((zeta * w) / wd) * Math.sin(wd * dtFrames));
}

export function voiceAmpAt(f: number): number {
  const idx = Math.max(0, Math.min(VOICE_ENV.length - 1, Math.round(f)));
  return VOICE_ENV[idx] ?? 0;
}

export interface SimState {
  heroX: number;
  heroY: number;
  heroZ: number;
  heroWalkCycle: number;
  heroInChair: boolean;
  heroHasCape: boolean;
  heroHasApron: boolean;

  barberX: number;
  barberY: number;
  barberZ: number;
  barberRotZ: number;
  barberInChair: boolean;
  barberHasApron: boolean;
  barberShavePct: number;
  barberVisible: boolean;

  victimX: number;
  victimY: number;
  victimZ: number;
  victimWalkCycle: number;
  victimInChair: boolean;
  victimHasCape: boolean;
  victimHairRuined: boolean;
  victimVisible: boolean;

  chairYaw: number;
  chairDropY: number;
  pedalAngle: number;
  clippersHeldBy: "dock" | "hero" | "barber" | "none";
  mirrorHeldBy: "barber" | "hero" | "none";
  wallApronVisible: boolean;
  doorAngle: number;
  bellAngle: number;
  awningBounce: number;
  windowBroken: boolean;
}

export function simAt(f: number): SimState {
  // ---- HERO MOTION ----
  let heroX = 0.0;
  let heroY = 0.06;
  let heroZ = -2.15;
  let heroWalkCycle = 0;
  let heroInChair = true;
  let heroHasCape = true;
  let heroHasApron = false;

  if (f < BEATS.standUp) {
    heroInChair = true;
    heroHasCape = true;
  } else if (f < BEATS.grabClippers) {
    // Stands up & rips cape off, lunging toward station counter!
    const u = smootherstep(BEATS.standUp, BEATS.grabClippers, f);
    heroInChair = false;
    heroHasCape = false;
    heroX = lerp(0.0, 0.62, u);
    heroY = lerp(0.06, 0.0, u);
    heroZ = lerp(-2.15, -3.02, u);
    heroWalkCycle = u * 1.4;
  } else if (f < BEATS.pointChair) {
    heroInChair = false;
    heroHasCape = false;
    const u = smootherstep(BEATS.grabClippers, BEATS.pointChair, f);
    heroX = lerp(0.62, 0.60, u);
    heroY = 0.0;
    heroZ = lerp(-3.02, -2.26, u);
  } else if (f < BEATS.step2Start) {
    heroInChair = false;
    heroHasCape = false;
    const u = smootherstep(BEATS.pointChair, BEATS.step2Start, f);
    heroX = lerp(0.60, 0.54, u);
    heroY = 0.0;
    heroZ = lerp(-2.26, -2.10, u);
  } else if (f < BEATS.nowTwins) {
    // Steps behind chair to shave Barber while staring through the mirror!
    const u = smootherstep(BEATS.step2Start, BEATS.shaveDisaster + 12, f);
    heroInChair = false;
    heroHasCape = false;
    heroX = lerp(0.54, -0.34, u);
    heroY = 0.0;
    heroZ = lerp(-2.10, -1.74, u);
  } else if (f < BEATS.step3Start) {
    // Twins side-by-side!
    heroInChair = false;
    heroHasCape = false;
    heroX = -0.34;
    heroY = 0.0;
    heroZ = -2.02;
  } else if (f < BEATS.tossWindow) {
    // Put on apron & step up to grab Barber!
    const u = smootherstep(BEATS.putApron, BEATS.tossWindow, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = f >= BEATS.putApron + 8;
    heroX = lerp(-0.34, -0.22, u);
    heroY = 0.0;
    heroZ = lerp(-2.02, -1.85, u);
  } else if (f < BEATS.runShop) {
    // Toss wind-up & follow-through toward window
    const u = smootherstep(BEATS.tossWindow, BEATS.windowCrash + 12, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.22, -0.10, u);
    heroY = 0.0;
    heroZ = lerp(-1.85, 1.45, u);
    heroWalkCycle = u * 2.0;
  } else if (f < BEATS.waitVictim) {
    // Walks back beside chair proudly running the shop (cleanly inside right/left frame without blocking Victim!)
    const u = smootherstep(BEATS.runShop, BEATS.waitVictim, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.10, -0.48, u);
    heroY = 0.0;
    heroZ = lerp(1.45, -1.75, u);
    heroWalkCycle = u * 2.4;
  } else if (f < BEATS.leanClose) {
    // Behind / beside chair ruining victim's hairline & spinning him!
    const u = smootherstep(BEATS.ruinHairline, BEATS.spinMirror, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.48, -0.58, u);
    heroY = 0.0;
    heroZ = lerp(-1.75, -1.82, u);
  } else {
    // Leans in close beside chair matching exact Frame 0 Barber spot!
    const u = smootherstep(BEATS.leanClose, BEATS.tellHim + 10, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.58, -0.76, u);
    heroY = 0.0;
    heroZ = lerp(-1.82, -1.88, u);
  }

  // ---- BARBER MOTION ----
  let barberX = -0.76;
  let barberY = 0.0;
  let barberZ = -1.88;
  const barberRotZ = 0;
  let barberInChair = false;
  const barberHasApron = f < BEATS.putApron + 6;
  let barberShavePct = 0;
  let barberVisible = true;

  if (f < BEATS.pointChair) {
    barberX = -0.76;
    barberY = 0.0;
    barberZ = -1.88;
  } else if (f < BEATS.sitsDown) {
    // Backs nervously into chair under unblinking stare!
    const u = smootherstep(BEATS.pointChair, BEATS.sitsDown, f);
    barberX = lerp(-0.76, 0.0, u);
    barberY = lerp(0.0, 0.06, smootherstep(BEATS.doNotBlink + 12, BEATS.sitsDown, f));
    barberZ = lerp(-1.88, -2.15, u);
  } else if (f < BEATS.nowTwins) {
    barberInChair = true;
    barberX = 0.0;
    barberY = 0.06;
    barberZ = -2.15;
    barberShavePct = smootherstep(BEATS.shaveDisaster, BEATS.stareMirror + 16, f);
  } else if (f < BEATS.tossWindow) {
    const isTwins = f < BEATS.step3Start;
    barberInChair = isTwins;
    const standU = smootherstep(BEATS.step3Start, BEATS.putApron + 12, f);
    barberX = isTwins ? 0.22 : lerp(0.22, 0.28, standU);
    barberY = isTwins ? 0.06 : lerp(0.06, 0.0, standU);
    barberZ = isTwins ? -2.15 : lerp(-2.15, -1.55, standU);
    barberShavePct = 1.0;
  } else if (f < BEATS.runShop) {
    // Two-phase exact physics: Phase A inside shop -> strikes plate glass RIGHT AT BEATS.windowCrash!
    // Phase B bursts through shattered glass (Z = 5.20, Y = 1.48) -> sunny sidewalk (Z = 7.15, Y = 0.0)!
    barberShavePct = 1.0;
    if (f < BEATS.windowCrash) {
      const uA = smootherstep(BEATS.tossWindow, BEATS.windowCrash, f);
      barberX = lerp(0.28, -0.08, uA);
      barberZ = lerp(-1.55, 5.20, uA);
      barberY = lerp(0.0, 1.48, Math.sin(uA * Math.PI * 0.5));
    } else {
      const tLand = BEATS.runShop - 2;
      const uB = clamp01((f - BEATS.windowCrash) / Math.max(1, tLand - BEATS.windowCrash));
      barberX = lerp(-0.08, -0.25, uB);
      barberZ = lerp(5.20, 7.15, uB);
      const flightY = lerp(1.48, 0.0, uB * uB) + Math.sin(uB * Math.PI) * 0.25;
      const postBounce = f > tLand ? Math.abs(Math.sin((f - tLand) * 0.5)) * Math.exp(-(f - tLand) * 0.25) * 0.22 : 0;
      barberY = Math.max(0.0, flightY) + postBounce;
    }
  } else {
    // Sprawled dizzy on sidewalk outside
    barberShavePct = 1.0;
    barberX = -0.25;
    barberY = 0.0;
    barberZ = 7.15;
    barberVisible = f < BEATS.waitVictim + 18;
  }

  // ---- FRESH VICTIM MOTION ----
  let victimX = 3.15;
  let victimY = 0.0;
  let victimZ = 5.60;
  let victimWalkCycle = 0;
  let victimInChair = false;
  let victimHasCape = false;
  const victimHairRuined = f >= BEATS.ruinHairline + 14;
  const victimVisible = f >= BEATS.waitVictim - 10;

  if (f >= BEATS.waitVictim - 10 && f < BEATS.ruinHairline) {
    const u = smootherstep(BEATS.waitVictim - 10, BEATS.ruinHairline - 2, f);
    victimX = lerp(2.85, 0.0, u) + Math.sin(u * Math.PI) * 0.18;
    victimZ = lerp(5.40, -2.15, u);
    victimY = u > 0.85 ? lerp(0.0, 0.06, (u - 0.85) / 0.15) : 0.0;
    victimWalkCycle = u * 4.5;
    victimInChair = u > 0.85;
    victimHasCape = u > 0.90;
  } else if (f >= BEATS.ruinHairline) {
    victimX = 0.0;
    victimY = 0.06;
    victimZ = -2.15;
    victimInChair = true;
    victimHasCape = true;
  }

  // ---- CHAIR HYDRAULICS & SPIN ----
  let chairYaw = 0; // 0 = facing mirror (-Z)
  if (f >= BEATS.runShop && f < BEATS.ruinHairline) {
    chairYaw = smootherstep(BEATS.runShop, BEATS.waitVictim + 12, f) * Math.PI * 0.85;
  } else if (f >= BEATS.ruinHairline && f < BEATS.spinMirror) {
    chairYaw = Math.PI * 0.85;
  } else if (f >= BEATS.spinMirror) {
    // Spin smoothly toward the mirror (0 rad) so Victim sees his reflection AND matches Frame 0!
    chairYaw = lerp(Math.PI * 0.85, 0, smootherstep(BEATS.spinMirror, BEATS.reachesWallet - 4, f));
  }

  // Chair hydraulic bounce when Barber sits hard at sitsDown & Victim hops in!
  const dropB = f >= BEATS.sitsDown && f < BEATS.nowTwins ? (1 - dampedSpring(f - BEATS.sitsDown, 0.34, 0.35)) * 0.08 : 0;
  const dropV = f >= BEATS.ruinHairline - 4 && f < BEATS.spinMirror ? (1 - dampedSpring(f - (BEATS.ruinHairline - 4), 0.34, 0.38)) * 0.06 : 0;
  const chairDropY = -(dropB + dropV);
  const pedalAngle = f >= BEATS.sitsDown && f < BEATS.sitsDown + 18 ? Math.sin(((f - BEATS.sitsDown) / 18) * Math.PI) * 0.35 : 0;

  // ---- PROPS & DOORS ----
  let clippersHeldBy: "dock" | "hero" | "barber" | "none" = "dock";
  if (f < BEATS.youSee) clippersHeldBy = "barber";
  else if (f >= BEATS.grabClippers && f < BEATS.nowTwins) clippersHeldBy = "hero";
  else if (f >= BEATS.ruinHairline - 8 && f < BEATS.spinMirror + 8) clippersHeldBy = "hero";
  else if (f >= BEATS.leanClose) clippersHeldBy = "hero";

  let mirrorHeldBy: "barber" | "hero" | "none" = "none";
  if (f < BEATS.mostPeopleSmile + 12) mirrorHeldBy = "barber";
  else if (f >= BEATS.leanClose) mirrorHeldBy = "hero";

  const wallApronVisible = f < BEATS.putApron + 8;

  // Door swings open smoothly as Victim arrives
  let doorAngle = 0;
  if (f >= BEATS.waitVictim - 12 && f < BEATS.ruinHairline + 15) {
    const openU = smootherstep(BEATS.waitVictim - 12, BEATS.waitVictim + 6, f);
    const closeU = smootherstep(BEATS.waitVictim + 22, BEATS.ruinHairline + 12, f);
    doorAngle = openU * (1 - closeU) * 1.45;
  }
  const bellDt = f - (BEATS.waitVictim - 10);
  const bellAngle = bellDt > 0 ? Math.exp(-bellDt * 0.12) * Math.sin(bellDt * 0.75) * 0.42 : 0;

  const winDt = f - BEATS.windowCrash;
  const awningBounce = winDt > 0 ? Math.exp(-winDt * 0.15) * Math.sin(winDt * 0.65) * 0.16 : 0;
  const windowBroken = f >= BEATS.windowCrash;

  return {
    heroX,
    heroY,
    heroZ,
    heroWalkCycle,
    heroInChair,
    heroHasCape,
    heroHasApron,
    barberX,
    barberY,
    barberZ,
    barberRotZ,
    barberInChair,
    barberHasApron,
    barberShavePct,
    barberVisible,
    victimX,
    victimY,
    victimZ,
    victimWalkCycle,
    victimInChair,
    victimHasCape,
    victimHairRuined,
    victimVisible,
    chairYaw,
    chairDropY,
    pedalAngle,
    clippersHeldBy,
    mirrorHeldBy,
    wallApronVisible,
    doorAngle,
    bellAngle,
    awningBounce,
    windowBroken,
  };
}

export interface CamPose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
}

function makeCam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 42, roll = 0): CamPose {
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
 * travels physically inside 3D space, hard cuts ONLY on 2 punchlines, and
 * matches Frame 0 at TOTAL_FRAMES - 1 for a seamless loop!).
 */
export function cameraAt(f: number): CamPose {
  const sim = simAt(f);
  let cam: CamPose;

  // Shared exact loop endpoint pose (Frame 0 === Frame TOTAL_FRAMES - 1!)
  const LOOP_POSE = makeCam(1.16, 1.44, -3.52, -0.18, 1.32, -2.04, 44, -0.02);

  // 1. HOOK (0..155): Opens on ruined haircut + barber leaning -> tight fake smile "I love it"
  if (f < BEATS.mistakeHit) {
    const cAsk = makeCam(0.96, 1.44, -3.56, -0.24, 1.36, -2.02, 44, 0.015);
    const cSmile = makeCam(-0.42, 1.44, -3.65, -0.10, 1.36, -2.10, 44, -0.015);
    const cTight = makeCam(-0.22, 1.42, -3.58, -0.04, 1.38, -2.12, 43, 0.02);
    if (f < BEATS.asksHowLooks) {
      cam = lerpCam(LOOP_POSE, cAsk, smootherstep(0, BEATS.asksHowLooks, f));
    } else if (f < BEATS.mostPeopleSmile) {
      cam = lerpCam(cAsk, cSmile, smootherstep(BEATS.asksHowLooks, BEATS.mostPeopleSmile, f));
    } else {
      cam = lerpCam(cSmile, cTight, smootherstep(BEATS.mostPeopleSmile, BEATS.mistakeHit, f));
    }
  }
  // 2. HARD CUT PUNCHLINE #1 (155..184): "That's a MISTAKE!" doom push-in
  else if (f < BEATS.youSee) {
    const base = makeCam(-0.44, 1.38, -3.72, 0.14, 1.44, -2.10, 46, -0.055);
    cam = pushHold(base, f - BEATS.mistakeHit, 0.010);
    cam.roll += (f - BEATS.mistakeHit) * 0.0016;
  }
  // 3. PAYING PROVES WEAK -> THINKS HE'S A GOD -> THREE STEPS (184..334)
  else if (f < BEATS.standUp) {
    const cPay = makeCam(1.18, 1.40, -3.48, -0.32, 1.24, -2.00, 45, 0.015);
    const cPayPull = makeCam(1.38, 1.38, -3.32, -0.38, 1.22, -1.96, 46, -0.01);
    const cGodLow = makeCam(-0.28, 0.96, -3.58, -0.76, 1.50, -1.88, 47, -0.04);
    const cGodPeak = makeCam(-0.42, 0.92, -3.46, -0.76, 1.52, -1.88, 46, 0.03);
    const cThree = makeCam(1.36, 1.58, -0.68, -0.20, 1.30, -2.15, 45, 0.015);
    const cStep1 = makeCam(1.26, 1.54, -0.92, -0.08, 1.32, -2.15, 44, -0.01);

    if (f < BEATS.weakHit) {
      cam = lerpCam(cPay, cPayPull, smootherstep(BEATS.youSee, BEATS.weakHit, f));
    } else if (f < BEATS.godReveal) {
      cam = lerpCam(cPayPull, cGodLow, smootherstep(BEATS.weakHit, BEATS.godReveal, f));
    } else if (f < BEATS.threeSteps) {
      cam = lerpCam(cGodLow, cGodPeak, smootherstep(BEATS.godReveal, BEATS.threeSteps, f));
    } else if (f < BEATS.step1Start) {
      cam = lerpCam(cGodPeak, cThree, smootherstep(BEATS.threeSteps, BEATS.step1Start, f));
    } else {
      cam = lerpCam(cThree, cStep1, smootherstep(BEATS.step1Start, BEATS.standUp, f));
    }
  }
  // 4. STEP ONE: STAND UP, GRAB CLIPPERS, POINT AT CHAIR, DO NOT BLINK UNTIL HE SITS (334..458)
  else if (f < BEATS.step2Start) {
    const cStep1 = makeCam(1.26, 1.54, -0.92, -0.08, 1.32, -2.15, 44, -0.01);
    const cGrab = makeCam(1.52, 1.48, -2.15, 0.62, 1.24, -3.12, 43, 0.02);
    const cPoint = makeCam(1.82, 1.50, -1.45, 0.08, 1.32, -2.15, 47, -0.02);
    const cBlink = makeCam(1.62, 1.48, -3.68, 0.05, 1.36, -2.12, 47, 0.02);
    const cSit = makeCam(1.34, 1.46, -3.62, 0.08, 1.36, -2.15, 44, -0.015);

    if (f < BEATS.grabClippers) {
      cam = lerpCam(cStep1, cGrab, smootherstep(BEATS.standUp, BEATS.grabClippers, f));
    } else if (f < BEATS.pointChair) {
      cam = lerpCam(cGrab, cPoint, smootherstep(BEATS.grabClippers, BEATS.pointChair, f));
    } else if (f < BEATS.doNotBlink) {
      cam = lerpCam(cPoint, cBlink, smootherstep(BEATS.pointChair, BEATS.doNotBlink, f));
    } else {
      cam = lerpCam(cBlink, cSit, smootherstep(BEATS.doNotBlink, BEATS.step2Start, f));
    }
  }
  // 5. STEP TWO: SHAVE DISASTER & STARE INTO HIS SOUL THROUGH THE MIRROR (458..613)
  else if (f < BEATS.nowTwins) {
    const cFrom = makeCam(1.34, 1.46, -3.62, 0.08, 1.36, -2.15, 44, -0.015);
    const cBehind = makeCam(0.95, 1.50, -0.75, -0.06, 1.40, -5.45, 43, 0.02);
    const cShave = makeCam(0.68, 1.48, -1.16, -0.06, 1.42, -5.85, 41, -0.015);
    const cMirrorPush = makeCam(0.40, 1.46, -1.56, -0.06, 1.44, -5.85, 37, 0.01);

    if (f < BEATS.shaveDisaster + 14) {
      cam = lerpCam(cFrom, cBehind, smootherstep(BEATS.step2Start, BEATS.shaveDisaster + 14, f));
    } else if (f < BEATS.stareMirror) {
      cam = lerpCam(cBehind, cShave, smootherstep(BEATS.shaveDisaster + 14, BEATS.stareMirror, f));
    } else {
      cam = lerpCam(cShave, cMirrorPush, smootherstep(BEATS.stareMirror, BEATS.nowTwins, f));
    }
  }
  // 6. HARD CUT PUNCHLINE #2 (613..679): "Now, you're twins, and he's crying too."
  else if (f < BEATS.step3Start) {
    const cTwinsA = makeCam(-0.08, 1.46, -3.82, -0.06, 1.44, -2.10, 48, 0.02);
    const cTwinsB = makeCam(-0.14, 1.44, -3.68, -0.06, 1.44, -2.10, 47, -0.015);
    cam = lerpCam(cTwinsA, cTwinsB, smootherstep(BEATS.nowTwins, BEATS.step3Start, f));
  }
  // 7. STEP THREE: PUT ON APRON -> TOSS OUT WINDOW -> RUN SHOP -> VICTIM -> SPIN -> WALLET -> LOOP (679..977)
  else {
    const cTwinsB = makeCam(-0.14, 1.44, -3.68, -0.06, 1.44, -2.10, 47, -0.015);
    const cApron = makeCam(-1.32, 1.46, -3.72, -0.14, 1.36, -1.80, 48, -0.02);
    const cTossLaunch = makeCam(1.25, 1.56, 1.65, -0.05, 1.48, 4.90, 47, 0.025);
    const cPassWindow = makeCam(2.05, 1.56, 8.20, -0.10, 1.65, 5.20, 49, -0.02);
    const cOutCrash = makeCam(2.35, 1.56, 10.65, -0.20, 1.68, 5.20, 49, -0.02);
    const cSidewalk = makeCam(1.45, 1.58, 10.45, -0.25, 1.15, 7.05, 46, 0.02);
    const cRunBack = makeCam(-1.35, 1.50, -3.72, 0.36, 1.28, 1.85, 52, -0.015);
    const cWaitDoor = makeCam(-1.35, 1.48, -3.72, 0.38, 1.28, 1.65, 52, 0.015);
    const cRuinCut = makeCam(1.54, 1.46, -2.85, -0.10, 1.34, -2.12, 45, -0.02);
    const cSpinChair = makeCam(1.38, 1.44, -3.48, -0.10, 1.36, -2.12, 45, 0.02);
    const cWallet = makeCam(1.06, 1.24, -3.44, -0.02, 1.04, -2.15, 42, -0.022);

    if (f < BEATS.tossWindow) {
      cam = lerpCam(cTwinsB, cApron, smootherstep(BEATS.step3Start, BEATS.tossWindow, f));
    } else if (f < BEATS.windowCrash) {
      const u = smootherstep(BEATS.tossWindow, BEATS.windowCrash, f);
      cam = u < 0.50 ? lerpCam(cApron, cTossLaunch, u / 0.50) : lerpCam(cTossLaunch, cPassWindow, (u - 0.50) / 0.50);
    } else if (f < BEATS.runShop) {
      const u = smootherstep(BEATS.windowCrash, BEATS.runShop, f);
      cam = u < 0.30 ? lerpCam(cPassWindow, cOutCrash, u / 0.30) : lerpCam(cOutCrash, cSidewalk, (u - 0.30) / 0.70);
    } else if (f < BEATS.waitVictim) {
      cam = lerpCam(cSidewalk, cRunBack, smootherstep(BEATS.runShop, BEATS.waitVictim, f));
    } else if (f < BEATS.ruinHairline) {
      cam = lerpCam(cRunBack, cWaitDoor, smootherstep(BEATS.waitVictim, BEATS.ruinHairline, f));
    } else if (f < BEATS.spinMirror) {
      cam = lerpCam(cWaitDoor, cRuinCut, smootherstep(BEATS.ruinHairline, BEATS.spinMirror, f));
    } else if (f < BEATS.reachesWallet) {
      cam = lerpCam(cRuinCut, cSpinChair, smootherstep(BEATS.spinMirror, BEATS.reachesWallet, f));
    } else if (f < BEATS.leanClose) {
      cam = lerpCam(cSpinChair, cWallet, smootherstep(BEATS.reachesWallet, BEATS.leanClose, f));
    } else {
      // Exact seamless loop back to Frame 0!
      cam = lerpCam(cWallet, LOOP_POSE, smootherstep(BEATS.leanClose, TOTAL_FRAMES - 1, f));
    }
  }

  // Track Barber flying through window & keep Victim + shop interior cleanly composed!
  if (f >= BEATS.windowCrash && f < BEATS.runShop) {
    cam.look.set(sim.barberX, Math.max(1.30, sim.barberY + 0.80), sim.barberZ);
  } else if (f >= BEATS.waitVictim && f < BEATS.ruinHairline) {
    cam.look.set(lerp(cam.look.x, sim.victimX * 0.65, 0.58), lerp(cam.look.y, 1.32, 0.58), lerp(cam.look.z, sim.victimZ * 0.55, 0.58));
  }

  return addKick(cam, f);
}

export const camAt = cameraAt;

/** Thin-lens depth-of-field table (tracks active subject & optical mirror reflection depth!) */
export function dofAt(f: number, cam: CamPose): { focusM: number; cInf: number } {
  const sim = simAt(f);
  const sh = shotAt(f);
  const target = new THREE.Vector3(...sh.subjectPos);

  if (f >= BEATS.step2Start && f < BEATS.nowTwins) {
    // Focus directly onto reflected faces inside the optical mirror chamber while keeping foreground readable!
    target.set(-0.12, 1.42, -5.65);
    const focusM = Math.max(1.2, cam.pos.distanceTo(target));
    return { focusM, cInf: f >= BEATS.stareMirror ? 8.5 : 5.5 };
  }
  if (f >= BEATS.windowCrash && f < BEATS.runShop + 18) {
    target.set(sim.barberX, sim.barberY + 0.95, sim.barberZ);
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 5.5 };
  }
  if (f >= BEATS.runShop + 18 && f < BEATS.waitVictim) {
    const enterU = smootherstep(BEATS.runShop + 18, BEATS.waitVictim, f);
    target.set(lerp(sim.barberX, 0.0, enterU), lerp(0.95, 1.38, enterU), lerp(sim.barberZ, -2.15, enterU));
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 5.5 };
  }
  if (f >= BEATS.waitVictim && f < BEATS.ruinHairline) {
    target.set(sim.victimX, 1.35, sim.victimZ);
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 6.0 };
  }
  const focusM = Math.max(1.2, cam.pos.distanceTo(target));
  if (sh.id === "punch_mistake") return { focusM, cInf: 14 };
  if (f >= BEATS.mostPeopleSmile && f < BEATS.mistakeHit) return { focusM, cInf: 12 };
  if (f >= BEATS.doNotBlink && f < BEATS.step2Start) return { focusM, cInf: 11 };
  if (sh.id === "punch_twins") return { focusM, cInf: 10.5 };
  if (f >= BEATS.reachesWallet && f < BEATS.leanClose) return { focusM, cInf: 12 };
  return { focusM, cInf: 6.5 };
}
