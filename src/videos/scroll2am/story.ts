import * as THREE from "three";
import { LightMode } from "./lights";
import { BEATS, FPS, TOTAL_FRAMES, VOICE_ENV } from "./timing";

export { BEATS, FPS, TOTAL_FRAMES, VOICE_ENV };

export const NEW_X = 40.0;

export interface ShotDef {
  id: string;
  s: number;
  e: number;
  light: LightMode;
  subjectPos: [number, number, number];
}

export const SHOTS: ShotDef[] = [
  { id: "hook_door", s: 0, e: BEATS.mistakeHit, light: "night", subjectPos: [0.15, 1.18, -2.15] },
  { id: "punch_mistake", s: BEATS.mistakeHit, e: BEATS.youSee, light: "doom", subjectPos: [-0.68, 1.24, -2.75] },
  { id: "loud_reactor", s: BEATS.youSee, e: BEATS.threeSteps, light: "night", subjectPos: [-0.68, 1.05, -2.42] },
  { id: "step1_point", s: BEATS.threeSteps, e: BEATS.whisperBehind, light: "night", subjectPos: [0.25, 1.24, -2.55] },
  { id: "whisper_behind", s: BEATS.whisperBehind, e: BEATS.momSprint, light: "doom", subjectPos: [1.25, 1.32, -2.15] },
  { id: "hallway_sprint", s: BEATS.momSprint, e: BEATS.step2Start, light: "night", subjectPos: [6.0, 1.28, -0.95] },
  { id: "step2_ceiling", s: BEATS.step2Start, e: BEATS.sweatSplat, light: "night", subjectPos: [1.10, 1.95, -0.95] },
  { id: "sweat_hit", s: BEATS.sweatSplat, e: BEATS.sellingHouse, light: "night", subjectPos: [1.05, 1.56, -0.95] },
  { id: "punch_selling", s: BEATS.sellingHouse, e: BEATS.step3Start, light: "day", subjectPos: [19.2, 1.35, 2.2] },
  { id: "step3_truck", s: BEATS.step3Start, e: BEATS.setupBed, light: "day", subjectPos: [25.6, 1.38, 2.4] },
  { id: "setup_peace", s: BEATS.setupBed, e: BEATS.handleTurn, light: "day", subjectPos: [NEW_X - 0.68, 1.20, -2.45] },
  { id: "loop_door", s: BEATS.handleTurn, e: TOTAL_FRAMES, light: "night", subjectPos: [NEW_X + 0.55, 1.15, -1.55] },
];

/** Hard cuts ONLY on the 2 punchlines! Every other transition travels inside 3D space. */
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
  { f: BEATS.setupBed + 14, ampY: 0.06, ampRot: 0.014, dur: 5 },
  { f: BEATS.handleClick, ampY: 0.09, ampRot: 0.020, dur: 6 },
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

/** Symmetric ease with 22% linear velocity floor so endpoints never plateau or freeze */
export function glide(a: number, b: number, x: number): number {
  const tLin = clamp01((x - a) / Math.max(1e-5, b - a));
  return 0.22 * tLin + 0.78 * smootherstep(a, b, x);
}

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
  // Old Bedroom door + handle
  doorYaw: number;
  handleAngle: number;
  // Hero
  heroX: number;
  heroY: number;
  heroZ: number;
  heroRoll: number;
  heroVisible: boolean;
  // Mom
  momX: number;
  momY: number;
  momZ: number;
  momPhase: number;
  momVisible: boolean;
  // Dad
  dadX: number;
  dadY: number;
  dadZ: number;
  dadPhase: number;
  dadVisible: boolean;
  // Physics props
  pillowLift: number;
  pillowSquish: number;
  blanketGlow: number;
  blanketBreath: number;
  phoneVisible: boolean;
  sweatY: number;
  sweatVisible: boolean;
  sweatSplatT: number;
  fanAngle: number;
  // New house setup spring scales (0 -> 1 bouncy pop-in!)
  newBedPop: number;
  newStandPop: number;
  newNightBlend: number; // 0 = day, 1 = 2 AM night
  newDoorYaw: number;
  newHandleAngle: number;
}

export function simAt(f: number): SimState {
  // ---- OLD BEDROOM DOOR (swings +Y cleanly into hallway against north wall!) ----
  let doorYaw = 0.10; // matches end of loop!
  if (f < BEATS.doorCrack) {
    doorYaw = 0.10;
  } else if (f < BEATS.momPeek2am + 10) {
    doorYaw = lerp(0.10, 1.32, smootherstep(BEATS.doorCrack, BEATS.momPeek2am + 8, f));
  } else if (f < BEATS.momSprint) {
    doorYaw = 1.32;
  } else {
    doorYaw = 1.50; // Swung wide flat against north hallway wall, 100% clear doorway!
  }

  let handleAngle = 0;
  if (f < BEATS.doorCrack + 12) {
    handleAngle = -0.45 * (1 - smootherstep(BEATS.doorCrack, BEATS.doorCrack + 12, f));
  }

  // ---- PILLOW & BLANKET PHYSICS ----
  let pillowLift = 0;
  let pillowSquish = 0;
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

  let blanketGlow = 0;
  if (f >= BEATS.shovePhone && f < BEATS.nuclearReactor) {
    blanketGlow = 0.25 + 0.15 * Math.sin(f * 0.22);
  }
  if (f >= BEATS.blanketGlow && f < BEATS.threeSteps) {
    const u = smootherstep(BEATS.blanketGlow, BEATS.nuclearReactor + 6, f);
    blanketGlow = lerp(0.35, 1.0, u) + 0.18 * Math.sin(f * 0.55) * u;
  } else if (f >= BEATS.threeSteps && f < BEATS.sitStraightUp) {
    blanketGlow = (1 - smootherstep(BEATS.threeSteps, BEATS.sitStraightUp, f)) * 0.7;
  } else if (f >= BEATS.scrollPeace) {
    blanketGlow = 0.18 * smootherstep(BEATS.scrollPeace + 20, BEATS.handleTurn, f);
  }

  // ---- HERO MOTION ----
  let heroX = -0.68;
  let heroY = 0.26;
  let heroZ = -2.84;
  let heroRoll = 0;
  let heroVisible = true;

  if (f < BEATS.crawlCeiling) {
    if (f >= BEATS.underPillow && f < BEATS.sitStraightUp) {
      // Cozy tucked onto the pillow with full expressive face visible above blanket!
      const down = smootherstep(BEATS.underPillow, BEATS.fakeSleep, f);
      heroY = lerp(0.26, 0.36, down);
    } else if (f >= BEATS.sitStraightUp && f < BEATS.step2Start) {
      const pop = dampedSpring(f - BEATS.sitStraightUp, 0.38, 0.42);
      heroY = 0.26 + pop * 0.14;
      heroZ = -2.84 + pop * 0.14;
    }
  } else if (f < BEATS.sellingHouse) {
    // Hero spider-crawls upside-down with splayed hands/feet gripping ceiling underside (2.86m) cleanly!
    const u = smootherstep(BEATS.crawlCeiling, BEATS.crawlCeiling + 22, f);
    heroX = lerp(0.15, 1.12, u);
    heroY = lerp(1.18, 1.36, u);
    heroZ = lerp(-2.10, -0.95, u);
    heroRoll = Math.sin(f * 0.35) * 0.03;
  } else if (f < BEATS.setupBed) {
    // Peeking cleanly above open cardboard box flaps in Moving Truck!
    heroX = 25.65;
    heroY = 0.78;
    heroZ = 2.40;
    heroVisible = f >= BEATS.step3Start;
  } else {
    // In New Bedroom bed matching Frame 0 pose by TOTAL_FRAMES - 1!
    const pop = dampedSpring(f - BEATS.setupBed, 0.30, 0.40);
    heroX = NEW_X - 0.68;
    heroY = lerp(1.10, 0.26, pop);
    heroZ = -2.84;
  }

  // ---- MOM MOTION ----
  let momX = 2.02;
  let momY = 0.06;
  let momZ = -0.95;
  let momPhase = 0;
  let momVisible = true;

  if (f < BEATS.momPeek2am) {
    const u = smootherstep(BEATS.doorCrack, BEATS.momPeek2am, f);
    momX = lerp(2.02, 1.38, u);
    momZ = -0.95;
  } else if (f < BEATS.momSprint) {
    momX = 1.38;
    momZ = -1.18;
  } else if (f < BEATS.step2Start) {
    // Sprinting down the hallway!
    const u = smootherstep(BEATS.momSprint, BEATS.step2Start - 2, f);
    momX = lerp(1.68, 9.6, u);
    momZ = -0.95;
    momPhase = u * 5.2;
  } else if (f < BEATS.bringsDad) {
    momX = 2.65;
    momZ = -0.85;
    momVisible = false;
  } else if (f < BEATS.sellingHouse) {
    const u = smootherstep(BEATS.bringsDad, BEATS.bringsDad + 24, f);
    momX = lerp(2.25, 1.52, u);
    momZ = -1.36;
    momPhase = u * 1.8;
    if (f >= BEATS.sweatSplat && f < BEATS.sweatSplat + 14) {
      momY = 0.06 + Math.sin(((f - BEATS.sweatSplat) / 14) * Math.PI) * 0.14;
    }
  } else if (f < BEATS.step3Start + 20) {
    // Outside selling house carrying box toward moving truck (clear of yard sign at x=20.85!)
    const u = clamp01((f - BEATS.sellingHouse) / 55);
    momX = lerp(17.5, 20.6, u);
    momY = 0.0;
    momZ = lerp(2.1, 2.5, u);
    momPhase = u * 2.5;
  } else if (f >= BEATS.handleClick) {
    // Ready just outside New Bedroom door so Frame TOTAL_FRAMES - 1 loops seamlessly into Frame 0!
    momX = NEW_X + 2.02;
    momY = 0.06;
    momZ = -0.95;
  } else {
    momVisible = false;
  }

  // ---- DAD MOTION ----
  let dadX = 2.45;
  let dadY = 0.06;
  let dadZ = -0.95;
  let dadPhase = 0;
  let dadVisible = false;

  if (f >= BEATS.bringsDad && f < BEATS.sellingHouse) {
    dadVisible = true;
    const u = smootherstep(BEATS.bringsDad, BEATS.bringsDad + 24, f);
    dadX = lerp(2.20, 0.98, u);
    dadZ = -0.86;
    dadPhase = u * 1.6;
    if (f >= BEATS.sweatSplat && f < BEATS.sweatSplat + 14) {
      dadY = 0.06 + Math.sin(((f - BEATS.sweatSplat) / 14) * Math.PI) * 0.18;
    }
  } else if (f >= BEATS.sellingHouse && f < BEATS.step3Start + 20) {
    dadVisible = true;
    const u = clamp01((f - BEATS.sellingHouse) / 55);
    dadX = lerp(18.75, 21.8, u);
    dadY = 0.0;
    dadZ = lerp(2.2, 2.5, u);
    dadPhase = u * 2.2;
  }

  // ---- SWEAT DROP GRAVITY BALLISTICS (f635..f671) ----
  let sweatY = 2.04;
  let sweatVisible = false;
  let sweatSplatT = 0;
  const dropStart = BEATS.sweatForm + 14;
  const dropEnd = BEATS.sweatSplat;
  if (f >= BEATS.sweatForm && f < dropStart) {
    sweatVisible = true;
    const u = clamp01((f - BEATS.sweatForm) / 14);
    sweatY = 2.06 - u * 0.08; // beading directly under Hero's chin at y ~ 2.08m!
  } else if (f >= dropStart && f < dropEnd) {
    sweatVisible = true;
    const u = (f - dropStart) / Math.max(1, dropEnd - dropStart);
    sweatY = lerp(1.98, 1.72, u * u); // gravity fall straight onto Dad's shiny bald dome!
  } else if (f >= dropEnd && f < dropEnd + 18) {
    sweatSplatT = clamp01((f - dropEnd) / 16);
  }

  // ---- NEW HOUSE SETUP PHYSICS & DAY -> 2AM TRANSITION ----
  const newBedPop = f >= BEATS.setupBed ? dampedSpring(f - BEATS.setupBed, 0.34, 0.38) : 0;
  const newStandPop = f >= BEATS.setupBed + 8 ? dampedSpring(f - (BEATS.setupBed + 8), 0.34, 0.38) : 0;
  const newNightBlend = smootherstep(BEATS.scrollPeace + 14, BEATS.handleTurn + 6, f);

  let newHandleAngle = 0;
  let newDoorYaw = 0;
  if (f >= BEATS.handleTurn && f < BEATS.handleClick) {
    newHandleAngle = -0.45 * smootherstep(BEATS.handleTurn + 8, BEATS.handleClick, f);
  } else if (f >= BEATS.handleClick) {
    newHandleAngle = -0.45;
    newDoorYaw = lerp(0, 0.10, smootherstep(BEATS.handleClick, TOTAL_FRAMES - 1, f));
  }

  const phoneVisible = f < BEATS.underPillow || (f >= BEATS.step3Start && f < BEATS.setupBed) || f >= BEATS.scrollPeace;

  return {
    doorYaw,
    handleAngle,
    heroX,
    heroY,
    heroZ,
    heroRoll,
    heroVisible,
    momX,
    momY,
    momZ,
    momPhase,
    momVisible,
    dadX,
    dadY,
    dadZ,
    dadPhase,
    dadVisible,
    pillowLift,
    pillowSquish,
    blanketGlow,
    blanketBreath,
    phoneVisible,
    sweatY,
    sweatVisible,
    sweatSplatT,
    fanAngle: f * 0.045,
    newBedPop,
    newStandPop,
    newNightBlend,
    newDoorYaw,
    newHandleAngle,
  };
}

export interface CamPose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
}

function makeCam(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 44, roll = 0): CamPose {
  return { pos: new THREE.Vector3(px, py, pz), look: new THREE.Vector3(lx, ly, lz), fov, roll };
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
  return {
    pos: base.pos.clone().addScaledVector(dir, localF * ratePerFrame),
    look: base.look.clone(),
    fov: base.fov,
    roll: base.roll,
  };
}

function addKick(cam: CamPose, f: number): CamPose {
  let offY = 0, roll = 0;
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
 * Single-take continuous 3D camera choreography:
 * - Never freezes on any frame (zero static holds)
 * - Travels physically inside 3D space (Bedroom -> Doorway -> Hallway -> Ceiling -> Yard -> Truck -> New Bedroom)
 * - Hard cuts ONLY at BEATS.mistakeHit & BEATS.sellingHouse
 * - Exact Frame 0 === Frame TOTAL_FRAMES - 1 seamless loop!
 */
export function cameraAt(f: number): CamPose {
  const sim = simAt(f);
  let cam: CamPose;

  // Shared exact loop endpoint pose (frames BOTH Hero in bed left AND cracking bedroom door right!)
  const LOOP_POSE = makeCam(0.20, 1.50, 1.72, 0.22, 1.24, -2.05, 60, 0.0);
  const punchMistakeBase = makeCam(0.18, 1.32, -0.25, -0.68, 1.14, -2.85, 42, -0.045);

  // 1. HOOK (0..153): Bed + Nightstand + Doorway -> Mom peeks in -> Shove phone under pillow
  if (f < BEATS.mistakeHit) {
    const cDoor = makeCam(0.32, 1.48, 1.72, 0.52, 1.24, -1.75, 60, 0.015);
    const cPeek = makeCam(0.40, 1.44, 1.62, 0.76, 1.26, -1.60, 60, -0.018);
    const cPeekHold = makeCam(0.42, 1.42, 1.54, 0.78, 1.26, -1.55, 59, -0.012);
    const cShove = makeCam(0.18, 1.34, 0.18, -0.62, 1.14, -2.75, 44, 0.025);
    const cFake = makeCam(0.14, 1.26, -0.12, -0.68, 1.06, -2.85, 42, -0.02);
    if (f < BEATS.doorCrack) {
      cam = lerpCam(LOOP_POSE, cDoor, glide(0, BEATS.doorCrack, f));
    } else if (f < BEATS.momPeek2am) {
      cam = lerpCam(cDoor, cPeek, glide(BEATS.doorCrack, BEATS.momPeek2am, f));
    } else if (f < BEATS.momPeek2am + 14) {
      cam = lerpCam(cPeek, cPeekHold, glide(BEATS.momPeek2am, BEATS.momPeek2am + 14, f));
    } else if (f < BEATS.shovePhone) {
      cam = lerpCam(cPeekHold, cShove, glide(BEATS.momPeek2am + 14, BEATS.shovePhone, f));
    } else if (f < BEATS.underPillow) {
      cam = lerpCam(cShove, cFake, glide(BEATS.shovePhone, BEATS.underPillow, f));
    } else {
      cam = pushHold(cFake, f - BEATS.underPillow, 0.008);
    }
  }
  // 2. HARD CUT PUNCHLINE #1 (153..187): "That's a mistake."
  else if (f < BEATS.youSee) {
    cam = pushHold(punchMistakeBase, f - BEATS.mistakeHit, 0.011);
    cam.roll += (f - BEATS.mistakeHit) * 0.0016;
  }
  // 3. BREATHING LOUD & NUCLEAR REACTOR BLANKET -> STEP ONE POINT (187..462)
  else if (f < BEATS.momSprint) {
    const punchEnd = pushHold(punchMistakeBase, BEATS.youSee - BEATS.mistakeHit, 0.011);
    punchEnd.roll += (BEATS.youSee - BEATS.mistakeHit) * 0.0016;
    const cBreath = makeCam(0.28, 1.30, -0.08, -0.68, 1.06, -2.72, 43, 0.015);
    const cReactor = makeCam(0.48, 1.40, 0.52, -0.68, 0.96, -2.35, 47, -0.025);
    const cThree = makeCam(0.55, 1.44, 0.78, -0.35, 1.18, -2.55, 48, 0.015);
    const cSitUp = makeCam(0.32, 1.38, 0.42, -0.15, 1.22, -2.68, 48, -0.02);
    const cPoint = makeCam(-0.62, 1.42, 0.65, 0.65, 1.32, -3.15, 54, 0.02);
    const cBehind = makeCam(-0.48, 1.38, 0.72, 1.15, 1.32, -2.15, 52, -0.04);

    if (f < BEATS.breathingLoud + 14) {
      cam = lerpCam(punchEnd, cBreath, glide(BEATS.youSee, BEATS.breathingLoud + 14, f));
    } else if (f < BEATS.blanketGlow) {
      cam = lerpCam(cBreath, cReactor, glide(BEATS.breathingLoud + 14, BEATS.blanketGlow, f));
    } else if (f < BEATS.threeSteps) {
      cam = lerpCam(cReactor, cThree, glide(BEATS.blanketGlow, BEATS.threeSteps, f));
    } else if (f < BEATS.sitStraightUp) {
      cam = lerpCam(cThree, cSitUp, glide(BEATS.threeSteps, BEATS.sitStraightUp, f));
    } else if (f < BEATS.whisperBehind) {
      cam = lerpCam(cSitUp, cPoint, glide(BEATS.sitStraightUp, BEATS.whisperBehind, f));
    } else {
      cam = lerpCam(cPoint, cBehind, glide(BEATS.whisperBehind, BEATS.momSprint, f));
    }
  }
  // 4. CONTINUOUS 3D HALLWAY CHASE -> BACK THROUGH DOOR -> CEILING & SWEAT DROP (462..703)
  else if (f < BEATS.sellingHouse) {
    const cBehind = makeCam(-0.48, 1.38, 0.72, 1.15, 1.32, -2.15, 52, -0.04);
    const cDoorGate = makeCam(0.90, 1.40, -0.95, 3.60, 1.24, -0.95, 50, 0.015);
    const cHallFollow = makeCam(5.60, 1.40, -0.95, 9.40, 1.24, -0.95, 52, -0.025);
    const cReturnDoor = makeCam(-0.45, 1.35, -1.65, 0.78, 2.25, -1.35, 52, 0.01);
    const cCeilingLook = makeCam(-1.05, 1.32, -2.10, 1.05, 2.38, -0.95, 54, -0.025);
    const cDadEnter = makeCam(-1.42, 1.44, -2.25, 1.05, 1.56, -0.95, 56, 0.015);
    const cSweatDrop = makeCam(-1.35, 1.50, -2.20, 1.05, 1.58, -0.95, 56, -0.02);
    const cSplatEnd = makeCam(-1.20, 1.50, -2.12, 1.08, 1.52, -0.95, 54, 0.025);

    if (f < BEATS.momSprint + 14) {
      cam = lerpCam(cBehind, cDoorGate, glide(BEATS.momSprint, BEATS.momSprint + 14, f));
    } else if (f < BEATS.step2Start) {
      cam = lerpCam(cDoorGate, cHallFollow, glide(BEATS.momSprint + 14, BEATS.step2Start, f));
    } else if (f < BEATS.crawlCeiling + 8) {
      cam = lerpCam(cHallFollow, cReturnDoor, glide(BEATS.step2Start, BEATS.crawlCeiling + 8, f));
    } else if (f < BEATS.bringsDad) {
      cam = lerpCam(cReturnDoor, cCeilingLook, glide(BEATS.crawlCeiling + 8, BEATS.bringsDad, f));
    } else if (f < BEATS.sweatForm) {
      cam = lerpCam(cCeilingLook, cDadEnter, glide(BEATS.bringsDad, BEATS.sweatForm, f));
    } else if (f < BEATS.sweatSplat) {
      cam = lerpCam(cDadEnter, cSweatDrop, glide(BEATS.sweatForm, BEATS.sweatSplat, f));
    } else {
      cam = lerpCam(cSweatDrop, cSplatEnd, glide(BEATS.sweatSplat, BEATS.sellingHouse, f));
    }

    if (f >= BEATS.sweatForm && f < BEATS.sweatSplat + 8) {
      const w = smootherstep(BEATS.sweatForm, BEATS.sweatForm + 6, f) * (1 - smootherstep(BEATS.sweatSplat + 2, BEATS.sweatSplat + 8, f));
      cam.look.lerp(new THREE.Vector3(1.12, sim.sweatY, -0.95), w * 0.25);
    }
  }
  // 5. HARD CUT PUNCHLINE #2 (703..741): "Now, they're selling the house." (Old House + Red Yard Sign + Parents)
  else if (f < BEATS.step3Start) {
    const cYardA = makeCam(18.6, 1.68, 9.8, 19.1, 1.38, 1.8, 52, -0.025);
    const cYardB = makeCam(21.4, 1.66, 9.2, 19.8, 1.36, 1.8, 52, 0.015);
    cam = lerpCam(cYardA, cYardB, glide(BEATS.sellingHouse, BEATS.step3Start, f));
  }
  // 6. STEP THREE: FLY WIDE AROUND RAMP INTO TRUCK -> NEW HOUSE ARCH -> NEW BEDROOM -> MACRO HANDLE -> LOOP! (741..996)
  else {
    const cYardB = makeCam(21.4, 1.66, 9.2, 19.8, 1.36, 1.8, 52, 0.015);
    const cRampEntry = makeCam(33.4, 1.68, 2.4, 26.2, 1.38, 2.4, 48, -0.015);
    const cInTruck = makeCam(27.8, 1.56, 2.4, 25.5, 1.25, 2.4, 44, 0.02);
    const cTruckExit = makeCam(32.8, 1.66, 4.4, 38.6, 1.35, 1.8, 52, -0.015);
    const cNewFoyer = makeCam(NEW_X + 0.35, 1.52, 3.4, NEW_X - 0.30, 1.18, -2.25, 54, 0.015);
    const cNewBed = makeCam(NEW_X + 0.20, 1.40, 0.72, NEW_X - 0.55, 1.15, -2.55, 48, -0.015);
    const cScrollPeace = makeCam(NEW_X + 0.14, 1.34, 0.15, NEW_X - 0.68, 1.14, -2.75, 44, 0.012);
    const cHandleClick = makeCam(NEW_X + 0.42, 1.16, 0.12, NEW_X + 1.65, 1.08, -0.50, 38, -0.025);
    const loopEnd = makeCam(NEW_X + LOOP_POSE.pos.x, LOOP_POSE.pos.y, LOOP_POSE.pos.z,
      NEW_X + LOOP_POSE.look.x, LOOP_POSE.look.y, LOOP_POSE.look.z, LOOP_POSE.fov, LOOP_POSE.roll);

    if (f < BEATS.hideTruck + 8) {
      cam = cubicBezierCam(
        cYardB,
        makeCam(27.8, 1.85, 10.6, 25.8, 1.4, 2.4, 52, 0),
        makeCam(34.6, 1.72, 4.8, 28.0, 1.4, 2.4, 48, -0.01),
        cRampEntry,
        glide(BEATS.step3Start, BEATS.hideTruck + 8, f)
      );
    } else if (f < BEATS.setupBed) {
      cam = lerpCam(cRampEntry, cInTruck, glide(BEATS.hideTruck + 8, BEATS.setupBed, f));
    } else if (f < BEATS.setupBed + 22) {
      cam = cubicBezierCam(
        cInTruck,
        makeCam(31.2, 1.66, 2.4, 29.0, 1.4, 2.4, 48, 0),
        cTruckExit,
        cNewFoyer,
        glide(BEATS.setupBed, BEATS.setupBed + 22, f)
      );
    } else if (f < BEATS.scrollPeace) {
      cam = lerpCam(cNewFoyer, cNewBed, glide(BEATS.setupBed + 22, BEATS.scrollPeace, f));
    } else if (f < BEATS.handleTurn) {
      cam = lerpCam(cNewBed, cScrollPeace, glide(BEATS.scrollPeace, BEATS.handleTurn, f));
    } else if (f < BEATS.handleClick) {
      cam = lerpCam(cScrollPeace, cHandleClick, glide(BEATS.handleTurn, BEATS.handleClick, f));
    } else {
      // Exact seamless loop back to Frame 0 (offset by +NEW_X)!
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

  if (sh.id === "punch_mistake" || sh.id === "whisper_behind") return { focusM, cInf: 12 };
  if (sh.id === "sweat_hit" || f >= BEATS.sweatForm && f < BEATS.sellingHouse) return { focusM, cInf: 10 };
  if (f >= BEATS.underPillow && f < BEATS.mistakeHit) return { focusM, cInf: 8.5 };
  if (sh.id === "hallway_sprint" || sh.id === "punch_selling" || sh.id === "step3_truck") return { focusM, cInf: 0 };
  if (f >= BEATS.handleTurn) return { focusM, cInf: 7.5 };
  return { focusM, cInf: 4.5 };
}
