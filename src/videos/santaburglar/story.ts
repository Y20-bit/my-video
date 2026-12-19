import { F, FPS, TOTAL_FRAMES } from "./timing";

export { FPS, TOTAL_FRAMES };

export type V3 = [number, number, number];
export type ZoneId = "exterior" | "living" | "flight";
export type GradeMood = "extNight" | "intCozy" | "alarm" | "honeymoon";

export interface CamState {
  pos: V3;
  look: V3;
  fov: number;
  roll: number; // radians
  focusDist: number;
  cInf: number; // thin-lens blur disc px @ 1080p (0 = sharp)
}

export interface StoryState {
  frame: number;
  t: number;
  zone: ZoneId;
  mood: GradeMood;
  cam: CamState;
  alarmIntensity: number; // 0..1 strobe flash level
  alarmWavePhase: number; // 0..1 concentric ring phase
  tvOn: boolean;
  tvCarried: number; // 0 on stand .. 1 between Santa & Burglar hands
  plugOut: number; // 0 seated .. 1 yanked loose
  sparksActive: number; // 0 off .. 1 bright burst
  crowbarHolder: "burglar" | "kid";
  santaSkiMask: boolean;
  kidShoesOff: boolean;
  santaHoldingShoes: boolean;
  ringActive: number; // 0 hidden .. 1 sparkling between clasped hands
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smootherstep = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Continuous slow push-in so NO hold ever freezes >= 4 frames (reference: 0.20-0.35%/f). */
function push(pos: V3, look: V3, f: number, f0: number, rate = 0.0026): V3 {
  const k = Math.pow(1 - rate, Math.max(0, f - f0));
  return [
    look[0] + (pos[0] - look[0]) * k,
    look[1] + (pos[1] - look[1]) * k,
    look[2] + (pos[2] - look[2]) * k,
  ];
}

// Impact kicks (reference: 7-frame sign-flipping shake decaying rapidly, subtle roll kick)
const KICKS: [number, number][] = [
  [5, 0.7],             // Window pry hook impact
  [F.lockedEyes, 0.9],  // Locked eyes shock
  [F.tvWord - 2, 1.0],  // Plug yanked out of wall
  [F.crowbarWord - 2, 1.15], // Crowbar clang handed to kid
  [F.parentsIn, 1.1],   // Parents burst through door
  [F.wereEngaged, 0.75], // Engagement ring sparkle pop
  [F.flewHoneymoon + 2, 1.0], // Jet-sleigh blastoff
];

function kickAt(f: number): number {
  let a = 0;
  for (const [f0, g] of KICKS) {
    const n = f - f0;
    if (n >= 0 && n < 7) {
      a += g * (n % 2 ? -1 : 1) * Math.pow(1 - n / 7, 1.45);
    }
  }
  return a;
}

interface CamKey {
  f: number;
  dur?: number;
  cut?: boolean;
  s: (f: number) => CamState;
}

const CAMS: CamKey[] = [
  // 0..29: Exterior Hook — FULL snowy house, pines, wet street, alarm, AND complete burglar inside frame!
  {
    f: 0,
    cut: true,
    s: (f) => {
      const look: V3 = [-0.2, 2.35, -0.8];
      return {
        pos: push([-1.8, 2.45, 13.8], look, f, 0, 0.0030),
        look,
        fov: 50,
        roll: 0,
        focusDist: 13.8,
        cInf: 0,
      };
    },
  },
  // 30..73: Hard cut into Cozy Living Room — wide establishing two-shot (both actors FULLY inside!)
  {
    f: 30,
    cut: true,
    s: (f) => {
      const look: V3 = [-0.1, 1.32, -0.95];
      return {
        pos: push([-0.05, 1.72, 4.95], look, f, 30, 0.0026),
        look,
        fov: 56,
        roll: 0,
        focusDist: 5.9,
        cInf: 0,
      };
    },
  },
  // 74..111: Smooth glide to Wide Two-Shot — Burglar & Santa LOCK EYES!
  {
    f: 74,
    dur: 20,
    s: (f) => {
      const look: V3 = [0.0, 1.34, -0.78];
      return {
        pos: push([0.0, 1.66, 4.75], look, f, 74, 0.0026),
        look,
        fov: 56,
        roll: -0.02,
        focusDist: 5.5,
        cInf: 7,
      };
    },
  },
  // 112..138: Hard cut Punchline — "Neither ran." (4 deg Dutch tilt + thin-lens bokeh!)
  {
    f: 112,
    cut: true,
    s: (f) => {
      const look: V3 = [0.0, 1.44, -0.75];
      return {
        pos: push([0.08, 1.58, 4.05], look, f, 112, 0.0032),
        look,
        fov: 54,
        roll: 0.068, // ~3.9 deg Dutch tilt
        focusDist: 4.8,
        cInf: 11,
      };
    },
  },
  // 139..186: Smooth glide left — "The burglar unplugged the TV."
  {
    f: 139,
    dur: 20,
    s: (f) => {
      const look: V3 = [-1.95, 1.05, -1.65];
      return {
        pos: push([-0.35, 1.62, 2.75], look, f, 139, 0.0028),
        look,
        fov: 50,
        roll: 0,
        focusDist: 4.6,
        cInf: 9,
      };
    },
  },
  // 187..221: Smooth glide back to two-shot — "Santa helped him carry it."
  {
    f: 187,
    dur: 18,
    s: (f) => {
      const look: V3 = [-0.55, 1.25, -0.75];
      return {
        pos: push([0.05, 1.68, 4.65], look, f, 187, 0.0026),
        look,
        fov: 54,
        roll: -0.02,
        focusDist: 5.4,
        cInf: 6,
      };
    },
  },
  // 222..269: Smooth glide right toward stairs/doorway — "Then a kid walked out and whispered,"
  {
    f: 222,
    dur: 24,
    s: (f) => {
      const look: V3 = [1.85, 1.15, 0.35];
      return {
        pos: push([-1.15, 1.52, 3.85], look, f, 222, 0.0028),
        look,
        fov: 48,
        roll: 0,
        focusDist: 4.6,
        cInf: 9,
      };
    },
  },
  // 270..291: Hard cut CU — "'Santa?'" (innocent big-eyed kid close-up, heavy bokeh!)
  {
    f: 270,
    cut: true,
    s: (f) => {
      const look: V3 = [1.65, 1.05, 0.45];
      return {
        pos: push([0.35, 1.26, 2.75], look, f, 270, 0.0034),
        look,
        fov: 44,
        roll: 0.025,
        focusDist: 2.7,
        cInf: 14,
      };
    },
  },
  // 292..361: Smooth fast glide left — "The burglar panicked, yelled 'Ho ho ho!'"
  {
    f: 292,
    dur: 16,
    s: (f) => {
      const look: V3 = [-0.62, 1.44, -0.52];
      return {
        pos: push([0.25, 1.60, 3.25], look, f, 292, 0.0032),
        look,
        fov: 48,
        roll: -0.068, // dramatic panic Dutch tilt
        focusDist: 3.9,
        cInf: 12,
      };
    },
  },
  // 362..401: Smooth glide to Burglar + Santa — "and handed him a crowbar."
  {
    f: 362,
    dur: 18,
    s: (f) => {
      const look: V3 = [0.25, 1.25, -0.55];
      return {
        pos: push([-0.05, 1.62, 4.55], look, f, 362, 0.0028),
        look,
        fov: 54,
        roll: 0.015,
        focusDist: 5.1,
        cInf: 8,
      };
    },
  },
  // 402..470: Hard cut MS — "Santa got jealous, put on a ski mask,"
  {
    f: 402,
    cut: true,
    s: (f) => {
      const look: V3 = [0.85, 1.38, -0.82];
      return {
        pos: push([0.62, 1.56, 3.35], look, f, 402, 0.0030),
        look,
        fov: 48,
        roll: -0.035,
        focusDist: 4.1,
        cInf: 12,
      };
    },
  },
  // 471..510: Smooth crane down — "stole the kid's shoes." (Santa full head + stolen shoes + Kid!)
  {
    f: 471,
    dur: 18,
    s: (f) => {
      const look: V3 = [1.22, 0.98, 0.25];
      return {
        pos: push([-0.45, 1.35, 4.05], look, f, 471, 0.0026),
        look,
        fov: 52,
        roll: 0.025,
        focusDist: 4.2,
        cInf: 8,
      };
    },
  },
  // 511..541: Hard cut — "The parents walked in." (shocked mom & dad at doorway!)
  {
    f: 511,
    cut: true,
    s: (f) => {
      const look: V3 = [1.85, 1.35, 0.72];
      return {
        pos: push([-1.85, 1.66, 3.95], look, f, 511, 0.0030),
        look,
        fov: 52,
        roll: 0.04,
        focusDist: 4.9,
        cInf: 5,
      };
    },
  },
  // 542..602: Smooth glide to Santa + Burglar — "Santa grabbed the burglar's hand and whispered,"
  {
    f: 542,
    dur: 20,
    s: (f) => {
      const look: V3 = [-0.22, 1.38, -0.58];
      return {
        pos: push([0.0, 1.56, 3.45], look, f, 542, 0.0030),
        look,
        fov: 50,
        roll: -0.025,
        focusDist: 4.0,
        cInf: 11,
      };
    },
  },
  // 603..635: Hard cut Romantic CU — "'We're engaged.'" (sparkling diamond ring + 4 deg tilt!)
  {
    f: 603,
    cut: true,
    s: (f) => {
      const look: V3 = [-0.22, 1.44, -0.58];
      return {
        pos: push([-0.08, 1.52, 2.75], look, f, 603, 0.0032),
        look,
        fov: 46,
        roll: 0.068,
        focusDist: 3.3,
        cInf: 14,
      };
    },
  },
  // 636..689: Smooth pan right — "The parents cried happy tears."
  {
    f: 636,
    dur: 22,
    s: (f) => {
      const look: V3 = [1.85, 1.38, 0.55];
      return {
        pos: push([-0.95, 1.62, 3.65], look, f, 636, 0.0028),
        look,
        fov: 48,
        roll: -0.02,
        focusDist: 4.2,
        cInf: 12,
      };
    },
  },
  // 690..734: Zone Cut — HONEYMOON JET-SLEIGH FLIGHT (moon, layered clouds, blazing burners!)
  {
    f: 690,
    cut: true,
    s: (f) => {
      const p = (f - 690) / 44;
      const look: V3 = [-0.3 + p * 0.4, 0.88, -0.4];
      return {
        pos: push([2.1, 1.25, 8.6 - p * 1.1], look, f, 690, 0.0030),
        look,
        fov: 54,
        roll: -0.05 + p * 0.03,
        focusDist: 8.6,
        cInf: 2,
      };
    },
  },
  // 735..783: Zone Cut back to Exterior House — Alarm still ringing (SEAMLESS LOOP TO f=0!)
  {
    f: 735,
    cut: true,
    s: (f) => {
      const p = smootherstep((f - 735) / 48);
      const look: V3 = lerp3([1.2, 2.55, 0.15], [-0.2, 2.35, -0.8], p);
      const pos: V3 = lerp3([2.2, 2.35, 11.4], [-1.8, 2.45, 13.8], p);
      return {
        pos,
        look,
        fov: 50,
        roll: 0,
        focusDist: 13.8,
        cInf: 0,
      };
    },
  },
];

export function camAt(f: number): CamState {
  let cur = CAMS[0].s(f);
  for (let i = 1; i < CAMS.length; i++) {
    const k = CAMS[i];
    if (f < k.f) break;
    const target = k.s(f);
    if (k.cut) {
      cur = target;
    } else {
      const u = smootherstep((f - k.f) / (k.dur ?? 20));
      cur = {
        pos: lerp3(cur.pos, target.pos, u),
        look: lerp3(cur.look, target.look, u),
        fov: lerp(cur.fov, target.fov, u),
        roll: lerp(cur.roll, target.roll, u),
        focusDist: lerp(cur.focusDist, target.focusDist, u),
        cInf: lerp(cur.cInf, target.cInf, u),
      };
    }
  }

  // Apply 7-frame sign-flipping impact kick
  const a = kickAt(f);
  if (a !== 0) {
    const dx = cur.look[0] - cur.pos[0];
    const dy = cur.look[1] - cur.pos[1];
    const dz = cur.look[2] - cur.pos[2];
    const L = Math.hypot(dx, dy, dz);
    const h = Math.hypot(dx, dz) || 1;
    const m = (3.4 / 640) * Math.tan((cur.fov * Math.PI) / 360) * L * a;
    cur = {
      ...cur,
      look: [cur.look[0] - (dz / h) * m, cur.look[1] + 0.65 * m, cur.look[2] + (dx / h) * m],
      roll: cur.roll + a * 0.005,
    };
  }
  return cur;
}

export function storyAt(rawFrame: number): StoryState {
  const frame = ((Math.round(rawFrame) % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
  const t = frame / FPS;

  const zone: ZoneId =
    frame < 30 || frame >= 735
      ? "exterior"
      : frame >= 690 && frame < 735
        ? "flight"
        : "living";

  const alarmStrong = frame >= F.houseAlarm || frame < 30;
  const mood: GradeMood =
    zone === "flight"
      ? "honeymoon"
      : zone === "exterior"
        ? alarmStrong && frame >= F.houseAlarm
          ? "alarm"
          : "extNight"
        : frame >= F.burglarPanic && frame < F.grabbedHand
          ? "alarm"
          : "intCozy";

  const alarmPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 8.4);
  const alarmIntensity = alarmStrong ? alarmPulse : 0.22 * alarmPulse;
  const alarmWavePhase = (t * 2.2) % 1;

  const plugOut = smootherstep((frame - (F.tvWord - 6)) / 10);
  const tvOn = frame < F.tvWord - 3;
  const tvCarried = smootherstep((frame - (F.santaHelp + 8)) / 16);
  const sparksActive = frame >= F.tvWord - 4 && frame < F.tvWord + 14 ? 1 - (frame - (F.tvWord - 4)) / 18 : 0;

  const crowbarHolder: "burglar" | "kid" = frame >= F.crowbarWord - 2 ? "kid" : "burglar";
  const santaSkiMask = frame >= F.skiMask + 10 && frame < 735;
  const kidShoesOff = frame >= F.shoesWord - 4;
  const santaHoldingShoes = frame >= F.shoesWord - 4 && frame < F.grabbedHand;
  const ringActive =
    frame >= F.wereEngaged - 2 && frame < F.flewHoneymoon
      ? Math.min(1, smootherstep((frame - (F.wereEngaged - 2)) / 8))
      : 0;

  return {
    frame,
    t,
    zone,
    mood,
    cam: camAt(frame),
    alarmIntensity,
    alarmWavePhase,
    tvOn,
    tvCarried,
    plugOut,
    sparksActive,
    crowbarHolder,
    santaSkiMask,
    kidShoesOff,
    santaHoldingShoes,
    ringActive,
  };
}
