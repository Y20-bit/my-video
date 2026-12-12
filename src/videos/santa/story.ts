import { F, FPS, HARD_CUT_FRAMES, TOTAL_FRAMES } from "./timing";
import { LOOP_X } from "./build";

export { TOTAL_FRAMES, FPS, HARD_CUT_FRAMES };

export interface CamPose {
  pos: [number, number, number];
  target: [number, number, number];
  look: [number, number, number];
  fov: number;
  focusDist: number;
  cInf: number;
}

export interface CharacterPose {
  visible: boolean;
  pos: [number, number, number];
  rotY: number;
  scale: number;
  squashY: number;
  tiltZ: number;
  expression: "neutral" | "caught" | "panic" | "cry" | "scheme" | "sweat" | "smirk" | "weary" | "boss" | "freeze";
  pose: "stand" | "kneel" | "sit" | "sneak" | "walk" | "run" | "reach" | "hold3";
  prop: "none" | "milkCookie" | "carrot" | "lantern" | "scepter";
  tears: number;
  sweat: number;
  isSantaSuit?: boolean;
  winterGear?: boolean;
  noseGlow?: number;
}

export interface StoryFrame {
  frame: number;
  time: number;
  cam: CamPose;
  origSanta: CharacterPose;
  heroKid: CharacterPose;
  rudolph: CharacterPose;
  loopSanta: CharacterPose;
  tinyKid: CharacterPose;
  sleighPos: [number, number, number];
  sleighRot: [number, number, number];
  carrotPos: [number, number, number];
  carrotVisible: boolean;
  doorOpen: number;
  windowOpen: number;
  switchUp: number;
  padlockShut: number;
  milkOnTable: boolean;
  milkSlosh: number;
  birthdayCakeVisible: boolean;
  shockEffect: "none" | "mistake" | "lightsOn" | "padlock" | "betray";
  shockWorldPos: [number, number, number];
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoother(x: number): number {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function seg(f: number, a: number, b: number): number {
  return smoother((f - a) / Math.max(1e-5, b - a));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function spring(f: number, fStart: number, zeta = 0.42, freq = 18): number {
  const dt = Math.max(0, (f - fStart) / FPS);
  if (dt <= 0) return 0;
  const w0 = freq;
  const wd = w0 * Math.sqrt(Math.max(0.05, 1 - zeta * zeta));
  return 1 - Math.exp(-zeta * w0 * dt) * (Math.cos(wd * dt) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * dt));
}

interface CamKeyframe {
  f: number;
  cut?: boolean;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  cInf: number;
}

// Wide establishing portrait framing: keeps fireplace, tree, sofa, table, Santa AND Hero Kid 100% cleanly in frame!
const CAM_START_POS: [number, number, number] = [0.02, 1.54, 4.96];
const CAM_START_TGT: [number, number, number] = [0.02, 1.04, -0.22];

const CAM_KEYS: CamKeyframe[] = [
  // Act 1: Caught Santa eating cookies & milk (wide two-shot, both characters + hearth + tree cleanly visible)
  { f: 0, pos: CAM_START_POS, target: CAM_START_TGT, fov: 51, cInf: 6 },
  { f: 56, pos: [-0.46, 1.48, 4.22], target: [-0.52, 1.02, -0.10], fov: 49, cInf: 6 },
  { f: 97, pos: [-1.10, 1.42, 3.88], target: [-1.20, 1.02, -0.22], fov: 47, cInf: 7 },

  // HARD CUT #1: "That's a mistake." — Punch-in clean medium portrait on guilty Santa (0 clipping of cookie/milk!)
  { f: F.mistakeCut, cut: true, pos: [0.22, 1.38, 2.75], target: [0.36, 1.12, -0.05], fov: 44, cInf: 12 },
  { f: 142, pos: [0.30, 1.36, 2.52], target: [0.36, 1.12, -0.04], fov: 43, cInf: 13 },
  { f: 190, pos: [0.46, 1.40, 2.65], target: [0.34, 1.08, -0.05], fov: 44, cInf: 12 },

  // Smooth glide back to Hero Kid holding 3 fingers, then track Kid beside unblocked fireplace & light switch!
  { f: 215, pos: [-0.45, 1.28, 3.10], target: [-0.55, 0.96, 0.45], fov: 46, cInf: 9 },
  { f: 245, pos: [-0.74, 1.24, 0.42], target: [-0.82, 1.02, -2.18], fov: 48, cInf: 1 },
  { f: 274, pos: [-0.70, 1.26, 0.46], target: [-0.80, 1.03, -2.15], fov: 48, cInf: 1 },

  // Sweep back to center rug as Hero Kid drops to knees & cries "Dad!" -> Santa panics & sits cleanly ON Sofa_02!
  { f: 305, pos: [-0.28, 1.24, 3.55], target: [-0.08, 0.96, -0.10], fov: 47, cInf: 7 },
  { f: 348, pos: [-0.42, 1.02, 2.85], target: [-0.36, 0.85, 0.05], fov: 45, cInf: 10 },
  { f: 396, pos: [0.02, 1.38, 3.45], target: [-0.04, 1.04, 0.05], fov: 48, cInf: 9 },
  { f: 454, pos: [0.02, 1.44, 3.85], target: [0.04, 1.02, -0.30], fov: 48, cInf: 7 },
  { f: 505, pos: [-0.04, 1.38, 3.55], target: [0.06, 0.98, -0.35], fov: 47, cInf: 7 },
  { f: 562, pos: [0.22, 1.36, 2.65], target: [0.16, 1.06, -0.82], fov: 45, cInf: 9 },

  // SINGLE-TAKE 3D TRAVEL: Fly cleanly straight through open French Window (z=-2.55) before turning around back of house!
  { f: 582, pos: [0.48, 2.00, -0.35], target: [0.48, 2.00, -5.0], fov: 50, cInf: 0 },
  { f: 598, pos: [0.48, 2.25, -3.55], target: [2.2, 2.8, -7.2], fov: 50, cInf: 0 },
  { f: 612, pos: [5.5, 4.4, -5.2], target: [13.5, 5.8, -2.5], fov: 50, cInf: 0 },
  { f: 626, pos: [12.5, 6.2, -0.8], target: [15.1, 6.0, -1.2], fov: 50, cInf: 2 },
  { f: 638, pos: [15.42, 6.58, 3.85], target: [15.32, 6.08, -1.05], fov: 50, cInf: 5 },
  { f: 685, pos: [15.48, 6.50, 3.65], target: [15.38, 6.08, -1.05], fov: 49, cInf: 6 },

  // Orbit Rudolph ("unpaid overtime for 200 years" -> "betray Santa in two seconds")
  { f: 740, pos: [15.62, 6.52, 3.55], target: [15.46, 6.08, -1.02], fov: 48, cInf: 7 },
  { f: 792, pos: [15.45, 6.48, 3.72], target: [15.38, 6.08, -1.02], fov: 49, cInf: 7 },
  { f: 836, pos: [14.70, 6.72, 3.80], target: [15.05, 6.08, -1.25], fov: 50, cInf: 6 },

  // Flight across starry sky & emerald Aurora Borealis directly tracking FULL Sleigh + Kid + Rudolph -> North Pole Door!
  { f: 868, pos: [16.8, 7.4, 4.8], target: [15.8, 6.8, -1.2], fov: 50, cInf: 0 },
  { f: 882, pos: [34.0, 9.2, 7.8], target: [33.9, 9.8, -0.7], fov: 52, cInf: 0 },
  { f: 905, pos: [55.8, 4.35, 11.2], target: [57.0, 1.85, 3.35], fov: 50, cInf: 0 },
  { f: 924, pos: [57.0, 1.72, 8.55], target: [57.0, 1.50, 3.30], fov: 52, cInf: 4 },
  { f: 939, pos: [57.04, 1.62, 7.65], target: [57.0, 1.44, 3.30], fov: 50, cInf: 5 },

  // HARD CUT #2: "You run Christmas now." — Camera cleanly INSIDE North Pole Workshop (z=2.65 < 3.2 wall!)
  { f: F.runChristmas, cut: true, pos: [58.0, 1.52, 2.65], target: [58.0, 1.08, -1.72], fov: 52, cInf: 5 },
  { f: 980, pos: [57.92, 1.54, 2.05], target: [58.0, 1.08, -1.72], fov: 50, cInf: 6 },

  // Travel through open +X courtyard into moonlit pine forest -> Clean front bay entry into Loop Room B (x = 96)
  { f: 1004, pos: [68.0, 2.25, 5.45], target: [84.0, 1.45, 2.6], fov: 50, cInf: 0 },
  { f: 1026, pos: [94.2, 1.66, 4.95], target: [96.1, 1.08, -0.05], fov: 49, cInf: 3 },
  { f: 1052, pos: [96.45, 1.52, 3.85], target: [96.32, 1.10, -0.05], fov: 48, cInf: 5 },
  { f: 1074, pos: [LOOP_X + 0.52, 1.48, 3.35], target: [LOOP_X + 0.30, 1.10, -0.05], fov: 46, cInf: 8 },
  { f: 1118, pos: [LOOP_X + 0.02, 1.52, 4.15], target: [LOOP_X - 0.12, 1.04, -0.10], fov: 48, cInf: 6 },
  {
    f: TOTAL_FRAMES,
    pos: [CAM_START_POS[0] + LOOP_X, CAM_START_POS[1], CAM_START_POS[2]],
    target: [CAM_START_TGT[0] + LOOP_X, CAM_START_TGT[1], CAM_START_TGT[2]],
    fov: 51,
    cInf: 6,
  },
];

export function camAt(frame: number): CamPose {
  const f = Math.max(0, Math.min(TOTAL_FRAMES, frame));
  let idx = 0;
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    if (f >= CAM_KEYS[i].f) idx = i;
  }
  const k0 = CAM_KEYS[idx];
  const k1 = CAM_KEYS[Math.min(CAM_KEYS.length - 1, idx + 1)];

  const t = k1.cut ? 0 : seg(f, k0.f, k1.f);
  const pos = lerp3(k0.pos, k1.pos, t);
  const target = lerp3(k0.target, k1.target, t);

  const breath = Math.sin((f / TOTAL_FRAMES) * Math.PI * 2 * 14);
  const breathY = Math.cos((f / TOTAL_FRAMES) * Math.PI * 2 * 9);
  pos[0] += breath * 0.008;
  pos[1] += breathY * 0.006;

  const focusDist = Math.max(
    1.0,
    Math.hypot(target[0] - pos[0], target[1] - pos[1], target[2] - pos[2])
  );

  return {
    pos,
    target,
    look: target,
    fov: lerp(k0.fov, k1.fov, t),
    focusDist,
    cInf: lerp(k0.cInf, k1.cInf, t),
  };
}

export function storyAt(frame: number): StoryFrame {
  const f = ((frame % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
  const time = f / FPS;
  const cam = camAt(f);

  const switchUp = seg(f, F.flipLights + 1, F.lightsOnSnap);
  const windowOpen = seg(f, F.sneakRoof - 16, F.sneakRoof - 2);
  const milkOnTable = f >= F.breakHeart + 14;
  const birthdayCakeVisible = f >= F.sitCouch - 2 && f < F.sneakRoof + 12;

  const sloshAmp =
    f < F.breakHeart + 14
      ? 0.25 + (f >= F.watchPanic - 2 ? 0.35 : 0)
      : Math.max(0, 1 - (f - (F.breakHeart + 14)) / 24) * 0.3;
  const milkSlosh = Math.sin(f * 0.72) * sloshAmp;

  // Original Santa (Room A)
  const santaVisible = f < F.sneakRoof + 16;
  const tWalkSofa = seg(f, F.breakHeart + 15, F.sitCouch + 4);
  const sitBounce = spring(f, F.couchLand, 0.36, 22);

  let santaPos: [number, number, number] = [0.40, 0, -0.08];
  let santaPose: CharacterPose["pose"] = "stand";
  let santaSquash = 1.0;
  let santaTilt = 0;
  let santaExpr: CharacterPose["expression"] = "caught";
  const santaProp: CharacterPose["prop"] = milkOnTable ? "none" : "milkCookie";
  let santaSweat = 0;

  if (f < F.watchPanic - 2) {
    santaExpr = "caught";
    santaTilt = Math.sin(f * 0.16) * 0.025;
  } else if (f < F.sitCouch) {
    santaExpr = "panic";
    santaSweat = 1.0;
    santaPos = lerp3([0.40, 0, -0.08], [0.16, 0, -0.78], tWalkSofa);
    santaPose = tWalkSofa > 0.1 ? "walk" : "stand";
    santaSquash = 1 + 0.04 * Math.sin(f * 0.8);
  } else {
    santaExpr = "sweat";
    santaSweat = 1.4;
    // Sit naturally ONTOP of Sofa_02 cushions (y = 0.22 + bounce) with bent knees over front edge!
    santaPos = [0.18, 0.22 + 0.04 * (1 - sitBounce), -0.78];
    santaPose = "sit";
    santaSquash = 1 - 0.12 * (1 - sitBounce);
    santaTilt = 0.05 * Math.sin(f * 0.45);
  }

  // Hero Kid
  const kidRoomAShow = f < F.runChristmas;
  let kidPos: [number, number, number] = [-0.64, 0, 0.80];
  const kidRotY = 0.25;
  let kidSquash = 1.0;
  let kidExpr: CharacterPose["expression"] = "caught";
  let kidPose: CharacterPose["pose"] = "stand";
  let kidProp: CharacterPose["prop"] = "none";
  let kidTears = 0;
  const winterGear = f >= F.sneakRoof - 6;
  let isSantaSuit = f >= F.lockDoor;

  if (f < F.runBack) {
    kidPos = [-0.64, 0, 0.80];
    kidExpr = "caught";
  } else if (f < F.mistakeCut) {
    // Runs toward left hallway cleanly inside wider frame!
    const tr = seg(f, F.runBack, F.mistakeCut - 2);
    kidPos = lerp3([-0.64, 0, 0.80], [-1.35, 0, -0.15], tr);
    kidPose = "run";
    kidExpr = "panic";
  } else if (f < F.threeSteps) {
    kidPos = [-0.72, 0, 0.72];
    kidExpr = "scheme";
  } else if (f < F.flipLights) {
    kidPos = [-0.68, 0, 0.70];
    kidPose = "hold3";
    kidExpr = "scheme";
  } else if (f < F.dropKnees - 4) {
    // Stand neatly left of wall switch (-0.68, 0.92, -2.38) reaching right fist directly onto switch!
    const tTo = seg(f, F.flipLights - 2, F.flipLights + 5);
    kidPos = lerp3([-0.68, 0, 0.70], [-0.88, 0, -2.02], tTo);
    kidPose = tTo < 0.8 ? "run" : "reach";
    kidExpr = "scheme";
  } else if (f < F.sitCouch) {
    const tBack = seg(f, F.dropKnees - 4, F.dropKnees + 6);
    const kneeBounce = spring(f, F.dropKnees + 6, 0.38, 20);
    kidPos = lerp3([-0.88, 0, -1.75], [-0.56, 0, 0.28], tBack);
    kidPose = tBack > 0.7 ? "kneel" : "run";
    kidSquash = 1 - 0.10 * (1 - kneeBounce);
    kidExpr = "cry";
    kidTears = clamp01((f - F.dropKnees) / 10) * 1.4;
  } else if (f < F.sneakRoof - 12) {
    const tSneak = seg(f, F.sweating + 6, F.sneakRoof - 12);
    if (f < F.sweating + 6) {
      kidPos = [-0.56, 0, 0.48];
      kidPose = "reach"; // Confidently points at Santa & missing-birthdays cake!
      kidExpr = "smirk";
    } else {
      kidPos = lerp3([-0.56, 0, 0.48], [0.48, 0, -2.05], tSneak);
      kidPose = tSneak > 0.15 ? "sneak" : "stand";
      kidExpr = "smirk";
    }
  } else if (f < F.stealSleigh) {
    // Snowy roof! Parked Sleigh (13.65, 5.25, -2.25), Kid (14.66, 5.25, -0.82), Carrot -> Rudolph facing LEFT at (15.96, 5.25, -0.88)!
    const tRoof = seg(f, F.sneakRoof - 6, F.handRudolph + 10);
    kidPos = lerp3([12.6, 5.25, -0.82], [14.66, 5.25, -0.82], tRoof);
    kidPose = tRoof < 0.85 ? "sneak" : "reach";
    kidExpr = "smirk";
    kidProp = f < F.betraySanta ? "carrot" : "none";
  } else if (f < F.lockDoor - 8) {
    const tHop = seg(f, F.stealSleigh, F.stealSleigh + 10);
    const flyT = seg(f, F.flyNorthPole - 8, F.lockDoor - 12);
    const sx = lerp(13.65, 53.8, flyT);
    const sy = lerp(5.25, 0.15, flyT) + Math.sin(flyT * Math.PI) * 7.2;
    const sz = lerp(-2.25, 5.2, flyT) - Math.sin(flyT * Math.PI) * 2.2;
    kidPos = lerp3([14.66, 5.25, -0.82], [sx + 0.08, sy + 0.56, sz], tHop);
    kidPose = "sit";
    kidExpr = "smirk";
  } else if (f < F.runChristmas) {
    // Lands on left of padlock [56.45] reaching RIGHT arm squarely onto brass padlock [57.0]!
    const tDoor = seg(f, F.lockDoor - 8, F.lockDoor + 8);
    kidPos = lerp3([54.2, 0.15, 5.0], [56.42, 0.12, 3.92], tDoor);
    kidPose = "reach";
    kidExpr = "boss";
  } else {
    // Hard cut #2 Throne Room: seated squarely ON crimson Sofa_03 cushions!
    kidPos = [58.0, 0.28, -1.62];
    kidPose = "sit";
    kidExpr = "boss";
    kidProp = "scepter";
    isSantaSuit = true;
  }

  // Rudolph standing cleanly at (15.96, 5.25, -0.88) FACING LEFT toward Kid!
  const rudolphVisible = f >= F.sneakRoof - 20 && f < F.runChristmas;
  const chompTime = seg(f, F.betraySanta - 1, F.betraySanta + 12);
  let rPos: [number, number, number] = [15.96, 5.25, -0.88];
  let rRotY = -1.35;
  let rExpr: CharacterPose["expression"] = "weary";
  let rNose = 0.24;

  if (f >= F.stealSleigh) {
    const flyT = seg(f, F.flyNorthPole - 8, F.lockDoor - 12);
    const sx = lerp(13.65, 53.8, flyT);
    const sy = lerp(5.25, 0.15, flyT) + Math.sin(flyT * Math.PI) * 7.2;
    const sz = lerp(-2.25, 5.2, flyT) - Math.sin(flyT * Math.PI) * 2.2;
    rPos = [sx + 1.85, sy + 0.15 * Math.sin(f * 0.65), sz + 0.05];
    rRotY = 1.45;
  }
  if (f >= F.betraySanta) {
    rExpr = "smirk";
    rNose = 1.0;
  } else if (f >= F.unpaidReindeer) {
    rExpr = "weary";
  }

  let sleighPos: [number, number, number] = [13.65, 5.25, -2.25];
  let sleighRot: [number, number, number] = [0, 0, 0];
  if (f >= F.stealSleigh) {
    const flyT = seg(f, F.flyNorthPole - 8, F.lockDoor - 12);
    sleighPos = [
      lerp(13.65, 53.8, flyT),
      lerp(5.25, 0.15, flyT) + Math.sin(flyT * Math.PI) * 7.2,
      lerp(-2.25, 5.2, flyT) - Math.sin(flyT * Math.PI) * 2.2,
    ];
    const pitch = Math.cos(flyT * Math.PI) * 0.24 * (flyT > 0 && flyT < 1 ? 1 : 0);
    sleighRot = [0, lerp(0, -0.35, flyT), pitch];
  }

  const carrotVisible = f >= F.sneakRoof - 10 && f < F.betraySanta + 2;
  const tGiveCarrot = seg(f, F.oneCarrot - 4, F.betraySanta);
  const carrotPos = lerp3([15.22, 5.90, -0.80], [15.58, 6.02, -0.84], tGiveCarrot);

  const doorOpen = 1 - seg(f, F.lockDoor + 2, F.lockDoor + 12);
  const padlockShut = seg(f, F.padlockSnap - 2, F.padlockSnap + 3);

  // Room B exact loop parity at f=1149 -> f=0!
  const loopShow = f >= F.nextDec - 5;
  const grabT = seg(f, F.grabMilk, F.grabMilk + 16);
  const freezeShift = seg(f, F.tinyDad - 1, TOTAL_FRAMES);
  const loopSantaPos = lerp3(
    [LOOP_X + 0.72, 0, 0.12],
    [LOOP_X + 0.40, 0, -0.08],
    Math.max(grabT * 0.65, freezeShift)
  );
  const loopSantaExpr: CharacterPose["expression"] =
    f >= F.tinyDad - 2 ? "caught" : "smirk";

  const tinyEnter = seg(f, F.tinyVoice, F.tinyDad);
  const tinyKidPos = lerp3(
    [LOOP_X - 1.35, 0, 0.85],
    [LOOP_X - 0.64, 0, 0.80],
    tinyEnter
  );

  let shockEffect: StoryFrame["shockEffect"] = "none";
  let shockWorldPos: [number, number, number] = [0, 0, 0];
  if (f >= F.mistakeCut && f <= F.mistakeCut + 14) {
    shockEffect = "mistake";
    shockWorldPos = [0.40, 1.48, -0.08];
  } else if (f >= F.flipLights + 1 && f <= F.flipLights + 14) {
    shockEffect = "lightsOn";
    shockWorldPos = [-0.68, 0.92, -2.38];
  } else if (f >= F.betraySanta && f <= F.betraySanta + 14) {
    shockEffect = "betray";
    shockWorldPos = [15.96, 6.22, -0.88];
  } else if (f >= F.padlockSnap - 1 && f <= F.padlockSnap + 14) {
    shockEffect = "padlock";
    shockWorldPos = [57.0, 1.38, 3.44];
  }

  return {
    frame: f,
    time,
    cam,
    origSanta: {
      visible: santaVisible,
      pos: santaPos,
      rotY: 0.25,
      scale: 1,
      squashY: santaSquash,
      tiltZ: santaTilt,
      expression: santaExpr,
      pose: santaPose,
      prop: santaProp,
      tears: 0,
      sweat: santaSweat,
      isSantaSuit: true,
    },
    heroKid: {
      visible: kidRoomAShow || f >= F.runChristmas,
      pos: kidPos,
      rotY: kidRotY,
      scale: 1,
      squashY: kidSquash,
      tiltZ: 0,
      expression: kidExpr,
      pose: kidPose,
      prop: kidProp,
      tears: kidTears,
      sweat: 0,
      isSantaSuit,
      winterGear,
    },
    rudolph: {
      visible: rudolphVisible,
      pos: rPos,
      rotY: rRotY,
      scale: 1,
      squashY: 1 + 0.08 * Math.sin(chompTime * Math.PI),
      tiltZ: f < F.betraySanta ? -0.14 : 0.08,
      expression: rExpr,
      pose: f >= F.stealSleigh ? "run" : "stand",
      prop: "none",
      tears: 0,
      sweat: 0,
      noseGlow: rNose,
    },
    loopSanta: {
      visible: loopShow,
      pos: loopSantaPos,
      rotY: 0.25,
      scale: 1,
      squashY: 1,
      tiltZ: f >= F.tinyDad ? 0.025 : 0,
      expression: loopSantaExpr,
      pose: "stand",
      prop: "milkCookie",
      tears: 0,
      sweat: 0,
      isSantaSuit: true,
    },
    tinyKid: {
      visible: loopShow && f >= F.tinyVoice - 6,
      pos: tinyKidPos,
      rotY: 0.25,
      scale: 1,
      squashY: 1,
      tiltZ: 0,
      expression: "caught",
      pose: "stand",
      prop: "none",
      tears: 0,
      sweat: 0,
    },
    sleighPos,
    sleighRot,
    carrotPos,
    carrotVisible,
    doorOpen,
    windowOpen,
    switchUp,
    padlockShut,
    milkOnTable,
    milkSlosh,
    birthdayCakeVisible,
    shockEffect,
    shockWorldPos,
  };
}
