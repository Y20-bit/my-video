import { FaceExpr } from "../../lib/actor3d";
import { F, FPS, TOTAL_FRAMES } from "./timing";

export { FPS, TOTAL_FRAMES };

export type V3 = [number, number, number];
export type Zone = "living" | "street" | "crater";
export type Mood = "midnight" | "gold" | "cyan" | "crater";

export interface CamState {
  pos: V3;
  look: V3;
  fov: number;
  roll: number;
}

export interface StoryState {
  t: number;
  zone: Zone;
  mood: Mood;
  cam: CamState;
  dofFocus: number;
  dofCInf: number;
  // Anime VFX controls
  auraIntensity: number;
  auraColor: "gold" | "cyan";
  debrisLift: number;
  gogglesDown: number;
  gogglesFlare: number;
  gogglesColor: "gold" | "cyan";
  glintScale: number;
  barrageAmt: number;
  swordCharge: number;
  speedLines: number;
  impactMode: "off" | "black_on_white" | "white_on_black";
  afterimageAmt: number;
  houseSliced: boolean;
  houseSplitAmt: number;
  windowBlastAmt: number;
  smokeAmt: number;
  mugPlacement: "hand" | "sideTable" | "craterPedestal";
  toeStarAmt: number;
  // Yogi pose (frozen during 4-frame hitstop!)
  yogiPos: V3;
  yogiRotY: number;
  yogiExpr: FaceExpr;
  yogiLeanX: number;
  yogiLeanZ: number;
  yogiHeadPitch: number;
  yogiHeadYaw: number;
  yogiWalkAmp: number;
  yogiWalkPhase: number;
  yogiLArm: [number, number, number];
  yogiRArm: [number, number, number];
  yogiLLeg: [number, number, number];
  yogiRLeg: [number, number, number];
  yogiSquashY: number;
  yogiSweat: number;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const mixV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const push = (pos: V3, look: V3, f: number, f0: number, rate = 0.0026): V3 => {
  const k = Math.pow(1 - rate, Math.max(0, f - f0));
  return [
    look[0] + (pos[0] - look[0]) * k,
    look[1] + (pos[1] - look[1]) * k,
    look[2] + (pos[2] - look[2]) * k,
  ];
};

type CamKey = {
  f: number;
  dur?: number;
  cut?: boolean;
  s: (f: number) => CamState;
};

/** Frame-accurate camera keys — ZERO unintentional frozen spans >= 6 frames! */
const CAM_KEYS: CamKey[] = [
  // Shot 1 (0..118): Hook! Midnight living room framing Yogi vs Wooden Coffee Table (matches closing loop!)
  {
    f: 0,
    cut: true,
    s: (f) => {
      const look: V3 = [0.05, 1.05, -0.1];
      return { pos: push([-0.35, 1.52, 3.65], look, f, 0, 0.0024), look, fov: 44, roll: 0 };
    },
  },
  // Shot 2 (119..180): Clipped pinky toe — FULL Yogi + hurt lifted foot + wooden table corner centered safely!
  {
    f: F.clippedToe,
    cut: true,
    s: (f) => {
      const look: V3 = [-0.52, 0.92, 0.35];
      return { pos: push([1.15, 1.18, 4.25], look, f, F.clippedToe, 0.0028), look, fov: 46, roll: -0.03 };
    },
  },
  // Shot 2b (152..188): Quick glide tilt up to luminous red 2:00 wall clock
  {
    f: F.at2am - 4,
    dur: 20,
    s: (f) => {
      const look: V3 = [1.5, 2.25, -3.9];
      return { pos: push([-0.2, 1.75, 2.6], look, f, F.at2am - 4, 0.0025), look, fov: 42, roll: 0 };
    },
  },
  // Shot 3 (189..250): "Normal people hop around and whisper a bad word."
  {
    f: 189,
    cut: true,
    s: (f) => {
      const look: V3 = [-0.25, 1.05, -0.35];
      return { pos: push([0.95, 1.38, 3.35], look, f, 189, 0.0024), look, fov: 42, roll: 0.025 };
    },
  },
  // Shot 4 (251..322): "I set my coffee down gently." — calm MS with foreground plant bokeh
  {
    f: F.setCoffee,
    cut: true,
    s: (f) => {
      const look: V3 = [-1.45, 0.92, -1.25];
      return { pos: push([-2.65, 1.28, 1.65], look, f, F.setCoffee, 0.0028), look, fov: 38, roll: 0 };
    },
  },
  // Shot 5 (323..403): Deadpan standoff — table sitting there, mocking Yogi!
  {
    f: F.noApology,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 0.34, 0.35];
      return { pos: push([-1.15, 0.68, 2.35], look, f, F.noApology, 0.0036), look, fov: 36, roll: -0.02 };
    },
  },
  // Shot 6 (404..422): Brass goggle drop & blinding HDR gleam CU!
  {
    f: F.goggleGleam - 4,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.48, -0.58];
      return { pos: push([0.35, 1.52, 1.08], look, f, F.goggleGleam - 4, 0.0042), look, fov: 34, roll: -0.06 };
    },
  },
  // Shot 7 (423..552): "So I powered up to 300%! My goggles flared gold..." — Dutch tilt heroic low angle!
  {
    f: F.poweredUp,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.22, -0.55];
      return { pos: push([1.15, 0.98, 2.85], look, f, F.poweredUp, 0.0030), look, fov: 44, roll: 0.082 };
    },
  },
  // Shot 8 (553..652): Floor shatters & Instant Transmission vanish!
  {
    f: F.floorShattered,
    dur: 18,
    s: (f) => {
      const look: V3 = [0.0, 1.05, -0.2];
      return { pos: push([-1.45, 1.42, 3.25], look, f, F.floorShattered, 0.0028), look, fov: 46, roll: -0.075 };
    },
  },
  // Shot 9 (653..730): "50 punches in one second!" — rapid orbiting action framing around coffee table!
  {
    f: F.fiftyPunches,
    cut: true,
    s: (f) => {
      const ang = (f - F.fiftyPunches) * 0.032;
      const look: V3 = [0.0, 0.65, 0.35];
      return {
        pos: [Math.sin(ang) * 2.55, 1.18, 0.35 + Math.cos(ang) * 2.55],
        look,
        fov: 44,
        roll: Math.sin(ang * 2) * 0.07,
      };
    },
  },
  // Shot 10 (731..792): Exterior block — "Every window on the block exploded!"
  {
    f: F.windowsExplode,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 3.2, -1.8];
      return { pos: push([2.8, 2.6, 13.5], look, f, F.windowsExplode, 0.0024), look, fov: 48, roll: -0.03 };
    },
  },
  // Shot 11 (793..887): Back inside — smoke clears, table has ZERO scratch (deadpan reveal!)
  {
    f: F.smokeCleared,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 0.38, 0.35];
      return { pos: push([0.55, 0.85, 2.45], look, f, F.smokeCleared, 0.0032), look, fov: 38, roll: 0 };
    },
  },
  // Shot 12 (888..932): "Now it was personal." — chilling tight CU push-in
  {
    f: F.nowPersonal,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.48, -0.58];
      return { pos: push([-0.38, 1.50, 1.15], look, f, F.nowPersonal, 0.0045), look, fov: 34, roll: 0.065 };
    },
  },
  // Shot 13 (933..1089): Exterior heroic sky leap above roof + colossal glowing energy sword charge!
  {
    f: F.jumpedRoof,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 5.8, -1.6];
      return { pos: push([-2.2, 5.6, 13.5], look, f, F.jumpedRoof, 0.0020), look, fov: 50, roll: -0.055 };
    },
  },
  // Shot 13b (1048..1089): Dramatic clear street-side wide showing full house + sky-piercing sword!
  {
    f: F.slicedHouse - 4,
    dur: 22,
    s: (f) => {
      const look: V3 = [0.0, 5.2, -1.8];
      return { pos: push([1.9, 5.2, 15.8], look, f, F.slicedHouse - 4, -0.0016), look, fov: 52, roll: 0.045 };
    },
  },
  // Shot 14 (1090..1118): CLIMAX! Sliced house cleanly splits apart with BOTH pitched roofs & Yogi overhead!
  {
    f: F.slashImpact,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 4.4, -1.8];
      return { pos: push([0.8, 4.9, 16.8], look, f, F.slashImpact, 0.0026), look, fov: 52, roll: -0.04 };
    },
  },
  // Shot 15 (1119..1147): "The house is gone." — wide smoking crater reveal
  {
    f: F.houseGone,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 0.85, -0.2];
      return { pos: push([-4.2, 3.8, 10.5], look, f, F.houseGone, 0.0026), look, fov: 46, roll: 0 };
    },
  },
  // Shot 16 (1148..1199): "My coffee didn't spill a drop." — loving CU on gleaming yellow mug!
  {
    f: F.coffeeSafe,
    cut: true,
    s: (f) => {
      const look: V3 = [-1.12, 0.72, 0.92];
      return { pos: push([-0.38, 0.92, 2.02], look, f, F.coffeeSafe, 0.0034), look, fov: 36, roll: 0 };
    },
  },
  // Shot 17 (1200..1304): "And right in the crater sits the table, completely untouched." (ALL 3 safely inside frame!)
  {
    f: F.craterTable,
    cut: true,
    s: (f) => {
      const look: V3 = [0.02, 0.80, 0.35];
      return { pos: push([0.20, 1.98, 5.85], look, f, F.craterTable, 0.0028), look, fov: 50, roll: 0 };
    },
  },
  // Shot 18 (1305..1392): "I stepped forward, clipped my other toe." — shock freeze!
  {
    f: F.steppedForward,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 0.88, 0.25];
      return { pos: push([-1.95, 1.18, 2.95], look, f, F.steppedForward, 0.0030), look, fov: 40, roll: 0.02 };
    },
  },
  // Shot 19 (1393..1438): "So tell me, am I crazy..." — deadpan direct-to-camera CU in crater!
  {
    f: F.soTellMe,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.38, -0.45];
      return { pos: push([0.28, 1.48, 1.45], look, f, F.soTellMe, 0.0032), look, fov: 36, roll: 0 };
    },
  },
  // Shot 20 (1439..1487): Seamless loop return back to midnight living room matching Frame 0!
  {
    f: F.makesSense - 2,
    cut: true,
    s: (f) => {
      const look: V3 = [0.05, 1.05, -0.1];
      return { pos: push([-0.35, 1.52, 3.65], look, f, F.makesSense - 2, 0.0024), look, fov: 44, roll: 0 };
    },
  },
];

// 7-frame alternating-sign camera impact kicks (matching motion.md!)
const KICKS: [number, number][] = [
  [F.clippedToe, 0.85],
  [F.auraBurst, 1.25],
  [F.floorShattered, 1.1],
  [F.barragePeak, 1.5],
  [F.explodedWord, 1.35],
  [F.slashImpact, 1.85],
  [F.toeThwack, 1.0],
];

export function camAt(frame: number): CamState {
  return evalCam(frame);
}

function evalCam(frame: number): CamState {
  let cur = CAM_KEYS[0].s(frame);
  for (let i = 1; i < CAM_KEYS.length; i++) {
    const k = CAM_KEYS[i];
    if (frame < k.f) break;
    const target = k.s(frame);
    if (k.cut) {
      cur = target;
    } else {
      const u = glide((frame - k.f) / (k.dur ?? 22));
      cur = {
        pos: mixV3(cur.pos, target.pos, u),
        look: mixV3(cur.look, target.look, u),
        fov: lerp(cur.fov, target.fov, u),
        roll: lerp(cur.roll, target.roll, u),
      };
    }
  }
  // Apply 7-frame sign-flipping impact shake
  let amp = 0;
  for (const [f0, g] of KICKS) {
    const n = frame - f0;
    if (n >= 0 && n < 7) {
      amp += g * (n % 2 === 0 ? 1 : -1) * Math.pow(1 - n / 7, 1.5);
    }
  }
  if (Math.abs(amp) > 1e-4) {
    const dist = Math.hypot(
      cur.look[0] - cur.pos[0],
      cur.look[1] - cur.pos[1],
      cur.look[2] - cur.pos[2]
    );
    const m = (4.5 / 640) * Math.tan((cur.fov * Math.PI) / 360) * dist * amp;
    return {
      ...cur,
      look: [cur.look[0] + m, cur.look[1] + 0.65 * m, cur.look[2]],
      roll: cur.roll + amp * 0.008,
    };
  }
  return cur;
}

export function storyAt(rawFrame: number): StoryState {
  // 4-frame combat hitstop pose freezes on barragePeak & slashImpact!
  let poseFrame = rawFrame;
  if (rawFrame >= F.barragePeak && rawFrame < F.barragePeak + 4) {
    poseFrame = F.barragePeak;
  } else if (rawFrame >= F.slashImpact && rawFrame < F.slashImpact + 4) {
    poseFrame = F.slashImpact;
  }
  const t = poseFrame / FPS;

  // 2-frame inverted pure B&W Dragon Ball impact frames!
  let impactMode: StoryState["impactMode"] = "off";
  if (rawFrame === F.barragePeak) impactMode = "black_on_white";
  else if (rawFrame === F.barragePeak + 1) impactMode = "white_on_black";
  else if (rawFrame === F.slashImpact) impactMode = "black_on_white";
  else if (rawFrame === F.slashImpact + 1) impactMode = "white_on_black";

  // Active zone
  let zone: Zone = "living";
  if (rawFrame >= F.windowsExplode && rawFrame < F.smokeCleared) zone = "street";
  else if (rawFrame >= F.jumpedRoof && rawFrame < F.houseGone) zone = "street";
  else if (rawFrame >= F.houseGone && rawFrame < F.makesSense - 2) zone = "crater";

  // Camera
  const cam = evalCam(rawFrame);

  // Mood & dynamic room lighting shift!
  let mood: Mood = "midnight";
  if (zone === "street" && rawFrame >= F.jumpedRoof) mood = "cyan";
  else if (zone === "crater") mood = "crater";
  else if (rawFrame >= F.auraBurst && rawFrame < F.teleportZwoop) mood = "gold";
  else if (rawFrame >= F.teleportZwoop && rawFrame < F.windowsExplode) mood = "cyan";
  else if (rawFrame >= F.nowPersonal && rawFrame < F.jumpedRoof) mood = "gold";

  // Thin-lens bokeh per beat (crisp wide establishing shots, creamy bokeh on CU/MS!)
  let dofCInf = 0;
  let dofFocus = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
  if (
    (rawFrame >= F.clippedToe && rawFrame < F.at2am - 4) ||
    (rawFrame >= F.setCoffee && rawFrame < F.goggleGleam - 4) ||
    (rawFrame >= F.smokeCleared && rawFrame < F.nowPersonal) ||
    (rawFrame >= F.coffeeSafe && rawFrame < F.craterTable)
  ) {
    dofCInf = 11.5;
  } else if (
    (rawFrame >= F.goggleGleam - 4 && rawFrame < F.poweredUp) ||
    (rawFrame >= F.nowPersonal && rawFrame < F.jumpedRoof) ||
    (rawFrame >= F.soTellMe && rawFrame < F.makesSense - 2)
  ) {
    dofCInf = 14.5;
  }

  // VFX levels
  const auraActive =
    (rawFrame >= F.auraBurst && rawFrame < F.windowsExplode) ||
    (rawFrame >= F.nowPersonal && rawFrame < F.houseGone);
  const auraIntensity = auraActive
    ? rawFrame >= F.auraBurst && rawFrame < F.auraBurst + 12
      ? clamp01((rawFrame - F.auraBurst) / 10) * 1.35
      : 1.05
    : 0;
  const auraColor: "gold" | "cyan" =
    rawFrame >= F.teleportZwoop && rawFrame < F.smokeCleared
      ? "cyan"
      : rawFrame >= F.swordWord && rawFrame < F.houseGone
        ? "cyan"
        : "gold";

  const debrisLift =
    rawFrame >= F.floorShattered && rawFrame < F.windowsExplode
      ? clamp01((rawFrame - F.floorShattered) / 18)
      : rawFrame >= F.auraBurst && rawFrame < F.floorShattered
        ? clamp01((rawFrame - F.auraBurst) / 30) * 0.25
        : 0;

  // Signature brass goggles drop & flare!
  const gogglesDown =
    rawFrame >= F.goggleGleam - 4 && rawFrame < F.smokeCleared
      ? clamp01((rawFrame - (F.goggleGleam - 4)) / 6)
      : rawFrame >= F.nowPersonal && rawFrame < F.houseGone
        ? 1
        : 0;
  const gogglesFlare =
    rawFrame >= F.goggleGleam && rawFrame < F.smokeCleared
      ? rawFrame >= F.flaredGold
        ? 1.0
        : 0.72
      : rawFrame >= F.nowPersonal && rawFrame < F.houseGone
        ? 0.95
        : 0;
  const gogglesColor: "gold" | "cyan" =
    rawFrame >= F.swordWord && rawFrame < F.houseGone ? "cyan" : "gold";

  const glintScale =
    rawFrame >= F.goggleGleam && rawFrame < F.goggleGleam + 18
      ? Math.sin(((rawFrame - F.goggleGleam) / 18) * Math.PI) * 1.25
      : rawFrame >= F.flaredGold && rawFrame < F.flaredGold + 14
        ? Math.sin(((rawFrame - F.flaredGold) / 14) * Math.PI) * 1.0
        : 0;

  const barrageAmt =
    rawFrame >= F.fiftyPunches && rawFrame < F.windowsExplode
      ? clamp01((rawFrame - F.fiftyPunches) / 6)
      : 0;

  const swordCharge =
    rawFrame >= F.swordWord - 6 && rawFrame < F.houseGone
      ? clamp01((rawFrame - (F.swordWord - 6)) / 24)
      : 0;

  const speedLines =
    (rawFrame >= F.auraBurst && rawFrame < F.auraBurst + 24) ||
    (rawFrame >= F.fiftyPunches && rawFrame < F.windowsExplode) ||
    (rawFrame >= F.slicedHouse && rawFrame < F.houseGone)
      ? 0.85
      : 0;

  const afterimageAmt =
    rawFrame >= F.teleportZwoop - 2 && rawFrame < F.windowsExplode ? 1 : 0;

  const houseSliced = rawFrame >= F.slashImpact && zone === "street";
  const houseSplitAmt = houseSliced
    ? glide((rawFrame - F.slashImpact) / 22)
    : 0;

  const windowBlastAmt =
    rawFrame >= F.explodedWord - 4 && rawFrame < F.smokeCleared
      ? clamp01((rawFrame - (F.explodedWord - 4)) / 42)
      : 0;

  const smokeAmt =
    rawFrame >= F.smokeCleared && rawFrame < F.deadpanSilence + 28
      ? 1.0 - clamp01((rawFrame - F.smokeCleared) / 72) * 0.88
      : 0;

  // Indestructible yellow coffee mug location (hand -> sideTable -> craterPedestal -> hand loop!)
  let mugPlacement: StoryState["mugPlacement"] = "hand";
  if (rawFrame >= F.coffeeDown + 4 && rawFrame < F.houseGone) mugPlacement = "sideTable";
  else if (rawFrame >= F.houseGone && rawFrame < F.makesSense - 2) mugPlacement = "craterPedestal";
  else mugPlacement = "hand";

  const toeStarAmt =
    rawFrame >= F.clippedToe && rawFrame < F.clippedToe + 12
      ? 1.0 - (rawFrame - F.clippedToe) / 12
      : rawFrame >= F.toeThwack && rawFrame < F.toeThwack + 14
        ? 1.0 - (rawFrame - F.toeThwack) / 14
        : 0;

  // =========================================================================
  // YOGI CHOREOGRAPHY (2f early reactions, martial-arts power stances!)
  // =========================================================================
  let yogiPos: V3 = [0, 0, -0.62];
  let yogiRotY = 0;
  let yogiExpr: FaceExpr = "neutral";
  let yogiLeanX = 0;
  let yogiLeanZ = 0;
  let yogiHeadPitch = 0;
  let yogiHeadYaw = 0;
  let yogiWalkAmp = 0;
  let yogiWalkPhase = 0;
  let yogiLArm: [number, number, number] = [-0.15, -0.18, -0.25];
  let yogiRArm: [number, number, number] = [-0.65, 0.16, -0.85]; // holds yellow mug!
  let yogiLLeg: [number, number, number] = [0, 0.04, 0];
  let yogiRLeg: [number, number, number] = [0, -0.04, 0];
  let yogiSquashY = 1.0;
  let yogiSweat = -1;

  if (rawFrame < F.clippedToe - 2) {
    // Frame 0 / Hook: Deadpan Yogi standing behind coffee table holding steaming yellow mug!
    yogiPos = [-0.15, 0, -0.58];
    yogiExpr = "squint";
    yogiHeadPitch = 0.08;
  } else if (rawFrame < 189) {
    // Clipped pinky toe! Standing clearly ON the burgundy rug to the LEFT of the coffee table (never on top!)
    const u = clamp01((poseFrame - F.clippedToe) / 14);
    yogiPos = [-0.94, Math.sin(u * Math.PI) * 0.08, 0.55];
    yogiRotY = 0.72;
    yogiExpr = "shock";
    yogiLeanZ = -0.10;
    yogiRLeg = [-0.62, -0.12, 1.15]; // lifted hurt pinky-toe foot right next to table corner!
    yogiLArm = [-0.85, -0.5, -0.5];
    yogiRArm = [-0.75, 0.25, -0.85]; // mug stays upright!
  } else if (rawFrame < F.setCoffee) {
    // "Normal people hop around and whisper a bad word."
    yogiPos = [-0.15, Math.abs(Math.sin(t * 7.5)) * 0.28, -0.52];
    yogiExpr = "panic";
    yogiRLeg = [-0.72, -0.15, 1.25];
    yogiLeanZ = Math.sin(t * 7.5) * 0.12;
    yogiSweat = t;
  } else if (rawFrame < F.noApology) {
    // Calmly walking to side table & setting yellow mug down gently
    const u = clamp01((poseFrame - F.setCoffee) / 28);
    yogiPos = [lerp(-0.15, -1.35, u), 0, lerp(-0.52, -1.15, u)];
    yogiRotY = lerp(0, -0.75, u);
    yogiWalkAmp = u < 0.85 ? 0.75 : 0;
    yogiWalkPhase = (t * 1.8) % 1;
    yogiExpr = "neutral";
    yogiRArm = [-0.95, 0.15, -0.45];
  } else if (rawFrame < F.goggleGleam - 4) {
    // Deadpan icy stare at wooden coffee table
    yogiPos = [0, 0, -0.62];
    yogiExpr = "squint";
    yogiHeadPitch = 0.16;
    yogiLArm = [-0.12, -0.22, -0.35];
    yogiRArm = [-0.12, 0.22, -0.35];
  } else if (rawFrame < F.auraBurst) {
    // Brass goggle drop + clenching fists to power up!
    yogiPos = [0, 0, -0.62];
    yogiExpr = "grit";
    yogiSquashY = 0.94;
    yogiLeanX = 0.12;
    yogiLArm = [-1.1, -0.35, -1.35];
    yogiRArm = [-1.1, 0.35, -1.35];
    yogiLLeg = [-0.24, 0.22, 0.42];
    yogiRLeg = [-0.24, -0.22, 0.42];
  } else if (rawFrame < F.teleportZwoop) {
    // SUPER SAIYAN 300% POWER STANCE!
    yogiPos = [0, 0, -0.62];
    yogiExpr = "goggleRage";
    yogiLeanX = -0.06;
    yogiSquashY = 1.04;
    yogiLArm = [-0.45, -0.65, -1.2];
    yogiRArm = [-0.45, 0.65, -1.2];
    yogiLLeg = [-0.30, 0.28, 0.50];
    yogiRLeg = [-0.30, -0.28, 0.50];
  } else if (rawFrame < F.windowsExplode) {
    // Instant Transmission rapid snapping around coffee table during 50-punch barrage!
    const snapIdx = Math.floor(poseFrame / 3) % 4;
    const spots: V3[] = [
      [-0.85, 0, 0.35],
      [0.85, 0, 0.35],
      [0, 0, -0.58],
      [0.45, 0.18, -0.35],
    ];
    yogiPos = spots[snapIdx];
    yogiRotY = Math.atan2(0 - yogiPos[0], 0.35 - yogiPos[2]);
    yogiExpr = "goggleRage";
    yogiLeanX = 0.25;
    yogiLArm = [-1.35, -0.15, -0.25];
    yogiRArm = [-1.55, 0.12, -0.15];
  } else if (rawFrame < F.nowPersonal) {
    // Back inside after smoke clears, hands on hips deadpan shock
    yogiPos = [0, 0, -0.62];
    yogiExpr = rawFrame >= F.tableUnscratched - 2 ? "shock" : "neutral";
    yogiHeadPitch = 0.14;
  } else if (rawFrame < F.jumpedRoof) {
    // "Now it was personal." — chilling goggle rage CU
    yogiPos = [0, 0, -0.62];
    yogiExpr = "goggleRage";
    yogiHeadPitch = 0.08;
    yogiLArm = [-0.25, -0.25, -0.4];
    yogiRArm = [-0.25, 0.25, -0.4];
  } else if (rawFrame < F.houseGone) {
    // Floating heroically high above the house roof ridge so full Yogi silhouette + Energy Sword pop against sky!
    const u = glide((poseFrame - F.jumpedRoof) / 28);
    const slashU = clamp01((poseFrame - (F.slashImpact - 6)) / 8);
    yogiPos = [0.0, lerp(2.2, 7.65, u) + Math.sin(t * 2.4) * 0.14, -0.4];
    yogiExpr = "goggleRage";
    yogiLeanX = lerp(-0.08, 0.35, slashU);
    yogiRotY = lerp(0.18, -0.32, slashU);
    // Right arm swings overhead straight DOWN slicing house in half!
    yogiRArm = [lerp(-2.65, -0.45, slashU), 0.18, -0.15];
    yogiLArm = [-0.55, -0.45, -0.85];
    yogiLLeg = [0.18, 0.16, 0.35];
    yogiRLeg = [-0.15, -0.16, 0.48];
  } else if (rawFrame < F.steppedForward) {
    // Standing clearly to the right of crater coffee table, staring deadpan!
    yogiPos = [1.05, 0.03, 0.65];
    yogiRotY = -0.62;
    yogiExpr = "smirk";
    if (rawFrame >= F.craterTable - 2) {
      yogiPos = [1.05, 0.03, 0.45];
      yogiRotY = -0.58;
      yogiExpr = "squint";
    }
  } else if (rawFrame < F.toeThwack - 2) {
    // Taking one confident step forward toward the table...
    const u = clamp01((poseFrame - F.steppedForward) / (F.toeThwack - F.steppedForward));
    yogiPos = [0.0, 0.02, lerp(1.85, 0.96, u)];
    yogiRotY = Math.PI;
    yogiWalkAmp = 0.85;
    yogiWalkPhase = (t * 2.0) % 1;
    yogiExpr = "neutral";
  } else if (rawFrame < F.soTellMe) {
    // SECOND TOE CLIP! Giant silent shock freeze!
    yogiPos = [0.0, 0.08, 0.96];
    yogiRotY = Math.PI * 0.85;
    yogiExpr = "shock";
    yogiLLeg = [-0.72, 0.12, 1.25];
    yogiLeanZ = 0.14;
    yogiLArm = [-0.95, -0.65, -0.4];
    yogiRArm = [-0.95, 0.65, -0.4];
    yogiSweat = t;
  } else if (rawFrame < F.makesSense - 2) {
    // "So tell me, am I crazy..." deadpan direct-to-camera shrug!
    yogiPos = [0.0, 0.02, -0.52];
    yogiRotY = 0;
    yogiExpr = "squint";
    yogiLArm = [-0.35, -0.82, -1.15];
    yogiRArm = [-0.35, 0.82, -1.15];
    yogiHeadYaw = 0.05;
  } else {
    // Closing loop frame matching Frame 0!
    yogiPos = [-0.15, 0, -0.58];
    yogiExpr = "squint";
    yogiHeadPitch = 0.08;
    yogiRArm = [-0.65, 0.16, -0.85];
  }

  return {
    t,
    zone,
    mood,
    cam,
    dofFocus,
    dofCInf,
    auraIntensity,
    auraColor,
    debrisLift,
    gogglesDown,
    gogglesFlare,
    gogglesColor,
    glintScale,
    barrageAmt,
    swordCharge,
    speedLines,
    impactMode,
    afterimageAmt,
    houseSliced,
    houseSplitAmt,
    windowBlastAmt,
    smokeAmt,
    mugPlacement,
    toeStarAmt,
    yogiPos,
    yogiRotY,
    yogiExpr,
    yogiLeanX,
    yogiLeanZ,
    yogiHeadPitch,
    yogiHeadYaw,
    yogiWalkAmp,
    yogiWalkPhase,
    yogiLArm,
    yogiRArm,
    yogiLLeg,
    yogiRLeg,
    yogiSquashY,
    yogiSweat,
  };
}
