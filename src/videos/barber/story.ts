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
  { id: "hook_ruined", s: 0, e: BEATS.mistakeHit, light: "shop", subjectPos: [0.0, 1.24, -2.26] },
  { id: "punch_mistake", s: BEATS.mistakeHit, e: BEATS.youSee, light: "doom", subjectPos: [0.0, 1.22, -2.26] },
  { id: "weak_god", s: BEATS.youSee, e: BEATS.threeSteps, light: "shop", subjectPos: [-0.60, 1.32, -2.10] },
  { id: "step1_stand", s: BEATS.threeSteps, e: BEATS.step2Start, light: "shop", subjectPos: [0.35, 1.28, -2.26] },
  { id: "step2_mirror", s: BEATS.step2Start, e: BEATS.nowTwins, light: "shop", subjectPos: [0.0, 1.30, -5.74] },
  { id: "punch_twins", s: BEATS.nowTwins, e: BEATS.step3Start, light: "shop", subjectPos: [-0.30, 1.28, -2.32] },
  { id: "step3_apron", s: BEATS.step3Start, e: BEATS.tossWindow, light: "shop", subjectPos: [0.0, 1.30, -2.40] },
  { id: "step3_toss", s: BEATS.tossWindow, e: BEATS.runShop + 16, light: "day", subjectPos: [0.0, 1.35, 5.60] },
  { id: "step3_victim", s: BEATS.runShop + 16, e: BEATS.reachesWallet, light: "shop", subjectPos: [0.0, 1.24, -2.26] },
  { id: "loop_wallet", s: BEATS.reachesWallet, e: TOTAL_FRAMES, light: "shop", subjectPos: [0.0, 1.22, -2.26] },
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

/** Smooth easing with 22% linear velocity floor so endpoints never plateau or freeze */
export function glide(a: number, b: number, x: number): number {
  const tLin = clamp01((x - a) / Math.max(1e-5, b - a));
  return 0.22 * tLin + 0.78 * smootherstep(a, b, x);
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
  // ---- CHAIR HYDRAULICS & SPIN (spins -66 deg -> 0 deg so backrest NEVER blocks seated victim!) ----
  let chairYaw = 0; // 0 = facing mirror (-Z)
  if (f >= BEATS.runShop && f < BEATS.ruinHairline) {
    chairYaw = -smootherstep(BEATS.runShop, BEATS.waitVictim + 12, f) * 1.15;
  } else if (f >= BEATS.ruinHairline && f < BEATS.spinMirror) {
    chairYaw = -1.15;
  } else if (f >= BEATS.spinMirror) {
    chairYaw = lerp(-1.15, 0, smootherstep(BEATS.spinMirror, BEATS.reachesWallet - 4, f));
  }

  // Exact front-cushion seating point along chair facing (-sin yaw, -cos yaw) seated cleanly IN the chair!
  const seatFrontX = -0.11 * Math.sin(chairYaw);
  const seatFrontZ = -2.15 - 0.11 * Math.cos(chairYaw);

  // ---- HERO MOTION ----
  let heroX = 0.0;
  let heroY = 0.0;
  let heroZ = -2.26;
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
    heroX = lerp(0.0, 0.58, u);
    heroY = 0.0;
    heroZ = lerp(-2.26, -2.98, u);
    heroWalkCycle = u * 1.4;
  } else if (f < BEATS.pointChair) {
    heroInChair = false;
    heroHasCape = false;
    const u = smootherstep(BEATS.grabClippers, BEATS.pointChair, f);
    heroX = lerp(0.58, 0.62, u);
    heroY = 0.0;
    heroZ = lerp(-2.98, -2.22, u);
  } else if (f < BEATS.step2Start) {
    heroInChair = false;
    heroHasCape = false;
    heroX = 0.62;
    heroY = 0.0;
    heroZ = -2.22;
  } else if (f < BEATS.nowTwins) {
    // Steps behind/beside chair to shave Barber while staring through the mirror!
    const u = smootherstep(BEATS.step2Start, BEATS.shaveDisaster + 12, f);
    heroInChair = false;
    heroHasCape = false;
    heroX = lerp(0.62, -0.44, u);
    heroY = 0.0;
    heroZ = lerp(-2.22, -1.78, u) + Math.sin(u * Math.PI) * 0.74;
  } else if (f < BEATS.step3Start) {
    // Twins side-by-side cleanly clear of armrests in front of chair!
    heroInChair = false;
    heroHasCape = false;
    heroX = -0.74;
    heroY = 0.0;
    heroZ = -2.38;
  } else if (f < BEATS.tossWindow) {
    // Put on apron cleanly IN FRONT of chair side-by-side with Barber!
    const u = smootherstep(BEATS.putApron, BEATS.tossWindow, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = f >= BEATS.putApron + 8;
    heroX = lerp(-0.74, -0.54, u);
    heroY = 0.0;
    heroZ = lerp(-2.38, -2.62, u);
  } else if (f < BEATS.runShop) {
    // Toss wind-up & follow-through toward window
    const u = smootherstep(BEATS.tossWindow, BEATS.windowCrash + 12, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.54, -0.10, u);
    heroY = 0.0;
    heroZ = lerp(-2.62, 1.45, u);
    heroWalkCycle = u * 2.0;
  } else if (f < BEATS.waitVictim) {
    // Walks back proudly running the shop (cleanly inside camera view as Victim enters!)
    const u = smootherstep(BEATS.runShop, BEATS.waitVictim, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.10, -0.52, u);
    heroY = 0.0;
    heroZ = lerp(1.45, 0.35, u);
    heroWalkCycle = u * 2.4;
  } else if (f < BEATS.leanClose) {
    // Cleanly clear beside chair ruining victim's hairline & spinning him!
    const u = smootherstep(BEATS.ruinHairline, BEATS.spinMirror, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.52, -0.82, u);
    heroY = 0.0;
    heroZ = lerp(0.35, -2.46, u);
  } else {
    // Leans in close beside chair matching exact Frame 0 Barber spot (cleanly clear in front of chair)!
    const u = smootherstep(BEATS.leanClose, BEATS.tellHim + 10, f);
    heroInChair = false;
    heroHasCape = false;
    heroHasApron = true;
    heroX = lerp(-0.82, -0.78, u);
    heroY = 0.0;
    heroZ = lerp(-2.46, -2.48, u);
  }

  // ---- BARBER MOTION ----
  let barberX = -0.78;
  let barberY = 0.0;
  let barberZ = -2.48;
  const barberRotZ = 0;
  let barberInChair = false;
  const barberHasApron = f < BEATS.putApron + 6;
  let barberShavePct = 0;
  let barberVisible = true;

  if (f < BEATS.pointChair) {
    barberX = -0.78;
    barberY = 0.0;
    barberZ = -2.48;
  } else if (f < BEATS.sitsDown) {
    // Walks cleanly into seat cushion!
    const u = smootherstep(BEATS.pointChair, BEATS.sitsDown, f);
    barberX = lerp(-0.78, 0.0, u);
    barberY = 0.0;
    barberZ = lerp(-2.48, -2.26, u) - Math.sin(u * Math.PI) * 0.14;
  } else if (f < BEATS.nowTwins) {
    barberInChair = true;
    barberX = 0.0;
    barberY = 0.0;
    barberZ = -2.26;
    barberShavePct = smootherstep(BEATS.shaveDisaster, BEATS.stareMirror + 16, f);
  } else if (f < BEATS.tossWindow) {
    const isTwins = f < BEATS.step3Start;
    barberInChair = isTwins;
    const standU = smootherstep(BEATS.step3Start, BEATS.putApron + 10, f);
    barberX = isTwins ? 0.0 : lerp(0.0, 0.16, standU);
    barberY = 0.0;
    barberZ = isTwins ? -2.26 : lerp(-2.26, -2.32, standU);
    barberShavePct = 1.0;
  } else if (f < BEATS.runShop) {
    // Two-phase exact physics: Phase A inside shop -> strikes plate glass RIGHT AT BEATS.windowCrash!
    // Phase B bursts through shattered glass (Z = 5.20, Y = 1.48) -> sunny sidewalk (Z = 7.15, Y = 0.0)!
    barberShavePct = 1.0;
    if (f < BEATS.windowCrash) {
      const uA = smootherstep(BEATS.tossWindow, BEATS.windowCrash, f);
      barberX = lerp(0.16, -0.08, uA);
      barberZ = lerp(-2.32, 5.20, uA);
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
    victimX = lerp(2.85, seatFrontX, Math.pow(u, 1.25)) + Math.sin(u * Math.PI) * 0.14;
    victimZ = lerp(5.40, seatFrontZ, Math.pow(u, 1.85));
    victimY = 0.0;
    victimWalkCycle = u * 4.5;
    victimInChair = u > 0.85;
    victimHasCape = u > 0.90;
  } else if (f >= BEATS.ruinHairline) {
    victimX = seatFrontX;
    victimY = 0.0;
    victimZ = seatFrontZ;
    victimInChair = true;
    victimHasCape = true;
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

  let mirrorHeldBy: "barber" | "hero" | "none" = "none";
  if (f < BEATS.mostPeopleSmile + 12) mirrorHeldBy = "barber";
  else if (f >= BEATS.leanClose) mirrorHeldBy = "hero";

  const wallApronVisible = f < BEATS.putApron + 8 || f >= BEATS.leanClose + 12;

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
  const awningBounce = winDt > 0 && f < BEATS.leanClose + 12 ? Math.exp(-winDt * 0.15) * Math.sin(winDt * 0.65) * 0.16 : 0;
  const windowBroken = f >= BEATS.windowCrash && f < BEATS.leanClose + 12;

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

function cubicBezierCam(p0: CamPose, c1: CamPose, c2: CamPose, p2: CamPose, t: number): CamPose {
  const u = clamp01(t);
  const iu = 1 - u;
  const w0 = iu * iu * iu;
  const w1 = 3 * iu * iu * u;
  const w2 = 3 * iu * u * u;
  const w3 = u * u * u;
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

  // Shared exact loop endpoint pose (Frame 0 === Frame TOTAL_FRAMES - 1, cleanly clear of slimmed vanity!)
  const LOOP_POSE = makeCam(2.18, 1.42, -3.22, -0.36, 1.08, -2.35, 46, -0.02);
  const punchBase = makeCam(1.86, 1.32, -3.18, -0.26, 1.08, -2.35, 48, -0.04);

  // 1. HOOK (0..155): Opens on full-body chair + barber -> medium fake smile "I love it"
  if (f < BEATS.mistakeHit) {
    const cAsk = makeCam(2.10, 1.42, -3.12, -0.34, 1.10, -2.35, 46, 0.015);
    const cAsk2 = makeCam(1.96, 1.40, -2.96, -0.30, 1.10, -2.35, 45, 0.01);
    const cSmile = makeCam(1.92, 1.38, -3.20, -0.32, 1.12, -2.35, 46, -0.015);
    const cTight = makeCam(1.84, 1.34, -3.14, -0.30, 1.14, -2.35, 46, 0.02);
    if (f < BEATS.asksHowLooks) {
      cam = lerpCam(LOOP_POSE, cAsk, glide(0, BEATS.asksHowLooks, f));
    } else if (f < BEATS.mostPeopleSmile) {
      cam = lerpCam(cAsk, cAsk2, glide(BEATS.asksHowLooks, BEATS.mostPeopleSmile, f));
    } else if (f < BEATS.iLoveIt) {
      cam = lerpCam(cAsk2, cSmile, glide(BEATS.mostPeopleSmile, BEATS.iLoveIt, f));
    } else {
      cam = lerpCam(cSmile, cTight, glide(BEATS.iLoveIt, BEATS.mistakeHit, f));
    }
  }
  // 2. HARD CUT PUNCHLINE #1 (155..173): "That's a MISTAKE!" doom push-in
  else if (f < BEATS.youSee) {
    cam = pushHold(punchBase, f - BEATS.mistakeHit, 0.008);
    cam.roll += (f - BEATS.mistakeHit) * 0.0014;
  }
  // 3. PAYING PROVES WEAK -> THINKS HE'S A GOD -> THREE STEPS (173..334) - continuous glide from punchEnd!
  else if (f < BEATS.standUp) {
    const punchEnd = pushHold(punchBase, BEATS.youSee - BEATS.mistakeHit, 0.008);
    punchEnd.roll += (BEATS.youSee - BEATS.mistakeHit) * 0.0014;
    const cPay = makeCam(2.05, 1.38, -3.15, -0.34, 1.10, -2.35, 46, 0.015);
    const cPayPull = makeCam(2.15, 1.36, -2.98, -0.38, 1.12, -2.35, 46, -0.01);
    const cGodLow = makeCam(1.80, 1.24, -2.80, -0.42, 1.14, -2.38, 47, -0.025);
    const cGodPeak = makeCam(1.74, 1.20, -2.68, -0.44, 1.16, -2.38, 46, 0.02);
    const cThree = makeCam(2.15, 1.48, -0.25, 0.16, 1.18, -2.35, 47, 0.015);
    const cStep1 = makeCam(2.28, 1.44, -0.82, 0.42, 1.24, -2.55, 47, -0.01);

    if (f < BEATS.youSee + 18) {
      cam = lerpCam(punchEnd, cPay, glide(BEATS.youSee, BEATS.youSee + 18, f));
    } else if (f < BEATS.weakHit) {
      cam = lerpCam(cPay, cPayPull, glide(BEATS.youSee + 18, BEATS.weakHit, f));
    } else if (f < BEATS.godReveal) {
      cam = lerpCam(cPayPull, cGodLow, glide(BEATS.weakHit, BEATS.godReveal, f));
    } else if (f < BEATS.threeSteps) {
      cam = lerpCam(cGodLow, cGodPeak, glide(BEATS.godReveal, BEATS.threeSteps, f));
    } else if (f < BEATS.step1Start) {
      cam = lerpCam(cGodPeak, cThree, glide(BEATS.threeSteps, BEATS.step1Start, f));
    } else {
      cam = lerpCam(cThree, cStep1, glide(BEATS.step1Start, BEATS.standUp, f));
    }
  }
  // 4. STEP ONE: STAND UP, GRAB CLIPPERS, POINT AT CHAIR, DO NOT BLINK UNTIL HE SITS (334..458)
  else if (f < BEATS.step2Start) {
    const cStep1 = makeCam(2.28, 1.44, -0.82, 0.42, 1.24, -2.55, 47, -0.01);
    const cGrab = makeCam(2.45, 1.44, -1.45, 0.48, 1.22, -2.85, 47, 0.02);
    const cPoint = makeCam(2.62, 1.46, -3.06, -0.06, 1.18, -2.24, 48, -0.02);
    const cBlink = makeCam(2.56, 1.44, -3.16, -0.04, 1.16, -2.24, 48, 0.015);
    const cSit = makeCam(2.35, 1.40, -2.92, -0.02, 1.14, -2.28, 48, -0.015);

    if (f < BEATS.grabClippers) {
      cam = lerpCam(cStep1, cGrab, glide(BEATS.standUp, BEATS.grabClippers, f));
    } else if (f < BEATS.pointChair) {
      cam = lerpCam(cGrab, cPoint, glide(BEATS.grabClippers, BEATS.pointChair, f));
    } else if (f < BEATS.doNotBlink) {
      cam = lerpCam(cPoint, cBlink, glide(BEATS.pointChair, BEATS.doNotBlink, f));
    } else {
      cam = lerpCam(cBlink, cSit, glide(BEATS.doNotBlink, BEATS.step2Start, f));
    }
  }
  // 5. STEP TWO: SHAVE DISASTER & STARE INTO HIS SOUL THROUGH THE MIRROR (458..613)
  else if (f < BEATS.nowTwins) {
    const cFrom = makeCam(2.35, 1.40, -2.92, -0.02, 1.14, -2.28, 48, -0.015);
    const cStep2Arc = makeCam(1.92, 1.44, -1.35, -0.22, 1.22, -2.20, 46, 0.01);
    const cBehind = makeCam(1.05, 1.48, -1.08, -0.14, 1.34, -5.55, 38, 0.02);
    const cShave = makeCam(0.68, 1.44, -1.85, -0.18, 1.32, -5.68, 32, -0.015);
    const cMirrorPush = makeCam(0.52, 1.44, -2.14, -0.22, 1.38, -5.68, 31, 0.01);

    if (f < BEATS.shaveDisaster + 14) {
      const u = glide(BEATS.step2Start, BEATS.shaveDisaster + 14, f);
      cam = u < 0.50 ? lerpCam(cFrom, cStep2Arc, u / 0.50) : lerpCam(cStep2Arc, cBehind, (u - 0.50) / 0.50);
    } else if (f < BEATS.stareMirror) {
      cam = lerpCam(cBehind, cShave, glide(BEATS.shaveDisaster + 14, BEATS.stareMirror, f));
    } else {
      cam = lerpCam(cShave, cMirrorPush, glide(BEATS.stareMirror, BEATS.nowTwins, f));
    }
  }
  // 6. HARD CUT PUNCHLINE #2 (613..679): "Now, you're twins, and he's crying too."
  else if (f < BEATS.step3Start) {
    const cTwinsA = makeCam(2.14, 1.38, -3.28, -0.32, 1.14, -2.32, 48, 0.016);
    const cTwinsB = makeCam(2.20, 1.40, -3.08, -0.34, 1.14, -2.32, 47, -0.014);
    cam = lerpCam(cTwinsA, cTwinsB, glide(BEATS.nowTwins, BEATS.step3Start, f));
  }
  // 7. STEP THREE: PUT ON APRON -> TOSS OUT WINDOW -> RUN SHOP -> VICTIM -> SPIN -> WALLET -> LOOP (679..977)
  else {
    const cTwinsB = makeCam(2.20, 1.40, -3.08, -0.34, 1.14, -2.32, 47, -0.014);
    const cApron = makeCam(1.96, 1.42, -3.32, -0.24, 1.12, -2.38, 48, -0.02);
    const cTossLaunch = makeCam(0.72, 1.46, -0.95, -0.04, 1.44, 5.20, 62, 0.02);
    const cPassWindow = makeCam(2.25, 1.52, 3.70, -0.08, 1.50, 5.20, 58, -0.02);
    const cOutCrash = makeCam(1.98, 1.54, 9.65, -0.18, 1.48, 6.00, 51, -0.02);
    const cSidewalk = makeCam(0.65, 1.44, 9.85, -0.45, 1.38, 5.80, 52, 0.02);
    const cRunBack = makeCam(-1.22, 1.22, -2.85, 0.34, 1.44, 2.80, 60, -0.015);
    const cWaitDoor = makeCam(-1.22, 1.22, -2.95, 0.38, 1.44, 2.80, 60, 0.015);
    const cRuinCtrlA = makeCam(-1.45, 1.44, 3.60, -0.46, 1.24, -2.20, 57, 0.008);
    const cRuinCtrlB = makeCam(2.15, 1.44, 3.50, -0.42, 1.22, -2.22, 55, -0.008);
    const cRuinCut = makeCam(2.05, 1.42, -3.08, -0.30, 1.12, -2.35, 46, -0.02);
    const cSpinChair = makeCam(2.12, 1.40, -3.14, -0.32, 1.14, -2.35, 46, 0.018);
    const cWallet = makeCam(2.08, 1.36, -3.18, -0.34, 1.10, -2.35, 46, -0.018);

    if (f < BEATS.tossWindow) {
      cam = lerpCam(cTwinsB, cApron, glide(BEATS.step3Start, BEATS.tossWindow, f));
    } else if (f < BEATS.windowCrash) {
      const u = glide(BEATS.tossWindow, BEATS.windowCrash, f);
      cam = u < 0.50 ? lerpCam(cApron, cTossLaunch, u / 0.50) : lerpCam(cTossLaunch, cPassWindow, (u - 0.50) / 0.50);
    } else if (f < BEATS.runShop) {
      const u = glide(BEATS.windowCrash, BEATS.runShop, f);
      cam = u < 0.34 ? lerpCam(cPassWindow, cOutCrash, u / 0.34) : lerpCam(cOutCrash, cSidewalk, (u - 0.34) / 0.66);
    } else if (f < BEATS.waitVictim) {
      cam = lerpCam(cSidewalk, cRunBack, glide(BEATS.runShop, BEATS.waitVictim, f));
    } else if (f < BEATS.ruinHairline) {
      cam = lerpCam(cRunBack, cWaitDoor, glide(BEATS.waitVictim, BEATS.ruinHairline, f));
    } else if (f < BEATS.spinMirror) {
      // Smooth C1 cubic Bezier +Z arc around chair/Hero so both Hero & Victim stay framed and clear of mirror/counter!
      cam = cubicBezierCam(cWaitDoor, cRuinCtrlA, cRuinCtrlB, cRuinCut, glide(BEATS.ruinHairline, BEATS.spinMirror, f));
    } else if (f < BEATS.reachesWallet) {
      cam = lerpCam(cRuinCut, cSpinChair, glide(BEATS.spinMirror, BEATS.reachesWallet, f));
    } else if (f < BEATS.leanClose) {
      cam = lerpCam(cSpinChair, cWallet, glide(BEATS.reachesWallet, BEATS.leanClose, f));
    } else {
      // Exact seamless loop back to Frame 0!
      cam = lerpCam(cWallet, LOOP_POSE, glide(BEATS.leanClose, TOTAL_FRAMES - 1, f));
    }
  }

  // Smooth bell-blended look-target tracking (zero instantaneous look-at snaps!)
  if (f >= BEATS.tossWindow && f < BEATS.runShop) {
    const wIn = smootherstep(BEATS.tossWindow, BEATS.tossWindow + 4, f);
    const wOut = 1 - smootherstep(BEATS.runShop - 7, BEATS.runShop, f);
    const wFly = wIn * wOut;
    const trackLook = new THREE.Vector3(sim.barberX, Math.max(1.10, sim.barberY + 0.72), sim.barberZ);
    cam.look.lerp(trackLook, wFly);
  } else if (f >= BEATS.waitVictim && f < BEATS.ruinHairline) {
    const wIn = smootherstep(BEATS.waitVictim, BEATS.waitVictim + 10, f);
    const wOut = 1 - smootherstep(BEATS.ruinHairline - 10, BEATS.ruinHairline, f);
    const wVic = 0.24 * wIn * wOut;
    const vLook = new THREE.Vector3(lerp(sim.heroX, sim.victimX, 0.45), 1.44, lerp(sim.heroZ, sim.victimZ, 0.45));
    cam.look.lerp(vLook, wVic);
  }

  return addKick(cam, f);
}

export const camAt = cameraAt;

/** Thin-lens depth-of-field table (tracks active subject & optical mirror reflection depth!) */
export function dofAt(f: number, cam: CamPose): { focusM: number; cInf: number } {
  const sim = simAt(f);
  const sh = shotAt(f);
  const target = new THREE.Vector3(...sh.subjectPos);

  if (f >= BEATS.godReveal && f < BEATS.threeSteps) {
    target.set(sim.barberX, 1.46, sim.barberZ);
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 5.5 };
  }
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
    target.set(lerp(sim.heroX, sim.victimX, 0.45), 1.34, lerp(sim.heroZ, sim.victimZ, 0.45));
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 4.2 };
  }
  if (f >= BEATS.ruinHairline && f < BEATS.spinMirror) {
    target.set(-0.35, 1.28, -2.05);
    return { focusM: Math.max(1.2, cam.pos.distanceTo(target)), cInf: 5.5 };
  }
  const focusM = Math.max(1.2, cam.pos.distanceTo(target));
  if (sh.id === "punch_mistake") return { focusM, cInf: 14 };
  if (f >= BEATS.mostPeopleSmile && f < BEATS.mistakeHit) return { focusM, cInf: 12 };
  if (f >= BEATS.doNotBlink && f < BEATS.step2Start) return { focusM, cInf: 9.0 };
  if (sh.id === "punch_twins") return { focusM, cInf: 8.5 };
  if (f >= BEATS.reachesWallet && f < BEATS.leanClose) return { focusM, cInf: 12 };
  return { focusM, cInf: 6.5 };
}
