import * as THREE from "three";

/**
 * Fern-v2-Calibrated Curved 3D Camera Rig (`cameraRigV4.ts`).
 * Replaces uniform linear lerp + smoothstep dead-stops (0.32x braking) with:
 *   - True CatmullRomCurve3 / QuadraticBezierCurve3 arcs, orbits & cranes
 *   - 6 varied easing modes incl. `carry_momentum` (never brakes to 0!)
 *   - 3-octave deterministic noise handheld drift (zero Math.random())
 *   - Dynamic ±3–6° FOV breathing (calls `updateProjectionMatrix()`)
 *   - Exact camera speed estimator (px/s @ 1280) for motion blur gating
 */

export type EasingModeV4 =
  | "easeInCubic"
  | "easeOutCubic"
  | "easeInOut"
  | "carry_momentum"
  | "whip_settle"
  | "steady_doc";

export interface CurvedCamPreset {
  /** 3+ control points along a curved arc/orbit/crane */
  posPts: Array<[number, number, number]>;
  /** 2+ look-at target points (smoothed along its own curve) */
  lookPts: Array<[number, number, number]>;
  /** Base FOV & ending FOV (dynamic ±3–6° push/pull lens feel!) */
  fovStart?: number;
  fovEnd?: number;
  easing: EasingModeV4;
  /** Subtle deterministic Dutch roll (degrees, typically ±1.2°) */
  rollDeg?: number;
  /** 3-octave handheld drift amplitude (meters) */
  driftAmp?: number;
}

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return (s - Math.floor(s)) * 2 - 1;
}

function noise1D(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash1(i) * (1 - u) + hash1(i + 1) * u;
}

/** 3-octave deterministic organic drift (smooth continuous curve). */
function drift3Oct(tSec: number, seed: number): number {
  return (
    0.58 * noise1D(tSec * 0.55 + seed * 13.7) +
    0.29 * noise1D(tSec * 1.35 + seed * 7.3) +
    0.13 * noise1D(tSec * 2.85 + seed * 3.1)
  );
}

export function evalEasingV4(rawT: number, mode: EasingModeV4): number {
  const t = Math.max(0, Math.min(1, rawT));
  switch (mode) {
    case "easeInCubic":
      return t * t * t;
    case "easeOutCubic":
      return 1 - Math.pow(1 - t, 3);
    case "easeInOut":
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case "carry_momentum":
      // Cruises cleanly at 0.72-1.22x speed so motion carries right across the hard cut!
      return Math.min(1, Math.max(0, t * 0.88 + 0.12 * Math.sin(t * Math.PI * 0.5) + 0.04 * (t - t * t) * 4));
    case "whip_settle": {
      // Quick initial whip (first 30%) gliding smoothly into a living drift
      if (t < 0.32) {
        const u = t / 0.32;
        return 0.62 * (1 - Math.pow(1 - u, 3));
      }
      const u = (t - 0.32) / 0.68;
      return 0.62 + 0.38 * u;
    }
    case "steady_doc":
      // Linear-weighted documentary dolly (never dead-stops at endpoints!)
      return 0.76 * t + 0.24 * (t * t * (3 - 2 * t));
  }
}

function sampleCurve(pts: Array<[number, number, number]>, u: number, out: THREE.Vector3): THREE.Vector3 {
  const vectors = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  if (vectors.length === 2) {
    // Auto-lift mid-point gently so even 2-point cues have graceful curvature
    const mid = vectors[0].clone().add(vectors[1]).multiplyScalar(0.5);
    mid.y += 0.06;
    const qb = new THREE.QuadraticBezierCurve3(vectors[0], mid, vectors[1]);
    return qb.getPoint(u, out);
  }
  const cr = new THREE.CatmullRomCurve3(vectors, false, "centripetal", 0.5);
  return cr.getPoint(u, out);
}

/**
 * Evaluates a curved camera rig at `(localFrame, durationFrames, globalSec)`
 * and returns estimated projected flow velocity (`px/s @ 1280`) for motion-blur gating.
 */
export function applyCurvedCameraV4(
  camera: THREE.Camera,
  preset: CurvedCamPreset,
  localFrame: number,
  durationFrames: number,
  globalSec: number,
  seed: number,
): { velocityPxPerSec: number; pos: THREE.Vector3; fov: number } {
  const fps = 25;
  const dur = Math.max(1, durationFrames - 1);
  const rawT = Math.max(0, Math.min(1, localFrame / dur));
  const rawTPrev = Math.max(0, Math.min(1, (localFrame - 1) / dur));

  const u = evalEasingV4(rawT, preset.easing);
  const uPrev = evalEasingV4(rawTPrev, preset.easing);

  const pos = sampleCurve(preset.posPts, u, new THREE.Vector3());
  const posPrev = sampleCurve(preset.posPts, uPrev, new THREE.Vector3());
  const look = sampleCurve(preset.lookPts, u, new THREE.Vector3());

  const amp = preset.driftAmp ?? 0.022;
  const dx = drift3Oct(globalSec, seed + 1.1) * amp;
  const dy = drift3Oct(globalSec, seed + 4.7) * amp * 0.7;
  const dz = drift3Oct(globalSec, seed + 9.3) * amp * 0.55;

  pos.x += dx;
  pos.y += dy;
  pos.z += dz;

  // Gentle organic look drift (~35% of position drift)
  look.x += dx * 0.35;
  look.y += dy * 0.32;

  camera.position.copy(pos);
  camera.lookAt(look);

  if (preset.rollDeg) {
    const rWave = Math.sin(rawT * Math.PI) * preset.rollDeg + drift3Oct(globalSec * 0.8, seed + 2.5) * 0.35;
    camera.rotateZ(THREE.MathUtils.degToRad(rWave));
  }

  let fov = 38;
  if (camera instanceof THREE.PerspectiveCamera) {
    const f0 = preset.fovStart ?? 40;
    const f1 = preset.fovEnd ?? 35;
    fov = THREE.MathUtils.lerp(f0, f1, u);
    if (Math.abs(camera.fov - fov) > 0.005) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  // Approximate projected speed at 1280px wide for velocity-gated directional blur
  const distToLook = Math.max(0.6, pos.distanceTo(look));
  const stepMeters = pos.distanceTo(posPrev);
  const metersPerSec = stepMeters * fps;
  const fovRad = THREE.MathUtils.degToRad(fov);
  const pxPerMeter = 1280 / (2 * distToLook * Math.tan(fovRad * 0.5));
  const velocityPxPerSec = Math.min(480, metersPerSec * pxPerMeter);

  return { velocityPxPerSec, pos, fov };
}
