import { Easing } from "remotion";
import { clamp01, lerp } from "./worldBible";

/**
 * Kinetic Motion Curves calibrated for 60 fps Remotion + Three.js (`--gl=swangle`).
 * Implements E:\documentry\_fern_research\05_fern_kinetic_motion_bible.md verbatim:
 *   - 80–90% Speed Graph handle influence (physical inertia, zero flat linear zooms!)
 *   - Non-zero continuous drift bed (never dead 0.000 velocity for > 12 f)
 *   - Deterministic cine-rig cameraBreath() + speed-matched entry/exit vectors
 */

export const EXPO_OUT_SETTLE = Easing.bezier(0.16, 1.0, 0.3, 1.0);
export const WHIP_IN_OUT = Easing.bezier(0.85, 0.0, 0.15, 1.0);
export const EXPO_IN_EXIT = Easing.bezier(0.7, 0.0, 0.84, 0.0);
export const HEAVY_CINEMA_DRIFT = Easing.bezier(0.65, 0.0, 0.35, 1.0);
export const SNAP_OVERSHOOT = Easing.bezier(0.175, 0.885, 0.32, 1.275);

export type CurveName =
  | "EXPO_OUT_SETTLE"
  | "WHIP_IN_OUT"
  | "EXPO_IN_EXIT"
  | "HEAVY_CINEMA_DRIFT"
  | "SNAP_OVERSHOOT";

export type CameraVerb =
  | "whip_push_dutch"
  | "whip_pan_rack_focus"
  | "dutch_creep_push"
  | "drop_pan_track"
  | "z_punch_bypass"
  | "crane_whip_console"
  | "rack_pan_archive"
  | "whip_descend_street";

export type TransitionVector =
  | "none"
  | "from_left"
  | "from_right"
  | "from_top"
  | "z_punch_in"
  | "to_right"
  | "to_left"
  | "to_bottom"
  | "tilt_up";

export interface BreathOffset {
  x: number;
  y: number;
  rollDeg: number;
}

/** Deterministic replacement for AE wiggle(0.5, amp) — subtle $40K cine-rig breathing */
export function cameraBreath(localFrame: number, seed: number): BreathOffset {
  const t = localFrame / 60;
  const x =
    Math.sin(t * 1.18 + seed * 1.73) * 3.1 + Math.sin(t * 2.67 + seed * 3.11) * 1.2;
  const y =
    Math.cos(t * 0.94 + seed * 2.29) * 2.4 + Math.sin(t * 2.13 + seed * 0.89) * 0.95;
  const rollDeg = Math.sin(t * 0.71 + seed * 4.17) * 0.24;
  return { x, y, rollDeg };
}

export interface CameraTransformState {
  scale: number;
  tx: number;
  ty: number;
  rotX: number;
  rotY: number;
  rollDeg: number;
  /** Initial optical arrival defocus (blur px) */
  opticalBlurPx: number;
  /** Edge/vignette surge during fast dolly/whip exit */
  vignetteSurge: number;
  /** Rack focus split value [0 = primary subject sharp, 1 = secondary subject sharp] */
  rackFocus: number;
}

export function evaluateCameraVerb(
  verb: CameraVerb,
  localFrame: number,
  durationFrames: number,
  seed: number,
  entryVec: TransitionVector = "none",
  exitVec: TransitionVector = "none",
): CameraTransformState {
  const dur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / dur);
  const breath = cameraBreath(localFrame, seed);

  // Non-zero base drift keeps velocity alive until the final frame before cut
  const baseDrift = t * 0.048;

  let scale = 1.14;
  let tx = 0;
  let ty = 0;
  let rotX = 0;
  let rotY = 0;
  let rollDeg = 0;
  let opticalBlurPx = 0;
  let vignetteSurge = 0;
  let rackFocus = 0;

  switch (verb) {
    case "whip_push_dutch": {
      // b001 (fern_01): Explosive arrival 1.32 -> 1.12 + continuous push & Dutch tension cant
      const arrive = EXPO_OUT_SETTLE(clamp01(localFrame / 28));
      const cant = HEAVY_CINEMA_DRIFT(t);
      scale = lerp(1.32, 1.14, arrive) + baseDrift * 1.1;
      tx = lerp(32, -16, arrive) + lerp(0, -18, t);
      ty = lerp(-18, 6, arrive) + lerp(0, 10, t);
      rotY = lerp(-2.4, 1.8, cant);
      rotX = lerp(1.6, -0.8, arrive);
      rollDeg = lerp(-0.4, 2.0, cant);
      opticalBlurPx = (1 - arrive) * 9.5;
      break;
    }

    case "whip_pan_rack_focus": {
      // b003 (fern_02): Lateral whip sweep from clock -> progress bar + rack-focus yank!
      const sweep = WHIP_IN_OUT(clamp01((localFrame - 18) / Math.max(40, dur - 46)));
      const arrive = EXPO_OUT_SETTLE(clamp01(localFrame / 22));
      scale = 1.16 + arrive * 0.03 + sweep * 0.1 + baseDrift * 0.7;
      tx = lerp(155, -135, sweep);
      ty = lerp(12, -26, sweep);
      rotY = lerp(-3.6, 3.2, sweep);
      rotX = lerp(1.2, -1.4, sweep);
      rollDeg = lerp(-1.2, 1.1, sweep);
      rackFocus = clamp01((localFrame - dur * 0.42) / 26);
      opticalBlurPx = (1 - arrive) * 5.0;
      break;
    }

    case "dutch_creep_push": {
      // b004 (fern_03): Ominous zoom into dark glass + pronounced Dutch cant (0 -> +2.9 deg)
      const creep = HEAVY_CINEMA_DRIFT(t);
      const snap = EXPO_OUT_SETTLE(clamp01(localFrame / 26));
      scale = lerp(1.09, 1.28, creep) + baseDrift * 0.8 + (1 - snap) * 0.05;
      tx = lerp(42, -56, creep);
      ty = lerp(-14, 28, creep);
      rotY = lerp(2.2, -2.5, creep);
      rotX = lerp(-0.6, 1.8, creep);
      rollDeg = lerp(0.0, 2.9, creep);
      opticalBlurPx = (1 - snap) * 6.0;
      break;
    }

    case "drop_pan_track": {
      // b006 (fern_07): Drops straight into underfloor cutaway & tracks fast left -> right!
      const drop = EXPO_OUT_SETTLE(clamp01(localFrame / 24));
      const track = WHIP_IN_OUT(clamp01(t));
      scale = lerp(1.24, 1.19, drop) + track * 0.09 + baseDrift * 0.75;
      tx = lerp(175, -175, track);
      ty = lerp(-96, 10, drop) + lerp(0, 14, track);
      rotY = lerp(-3.4, 3.4, track);
      rotX = lerp(2.6, -1.0, drop);
      rollDeg = lerp(-1.4, 0.9, track);
      opticalBlurPx = (1 - drop) * 8.0;
      break;
    }

    case "z_punch_bypass": {
      // b007 (fern_04): Aggressive Z-punch into bypass conduit & kill switch
      const punch = EXPO_OUT_SETTLE(clamp01(localFrame / 24));
      const creep = HEAVY_CINEMA_DRIFT(t);
      scale = lerp(1.09, 1.29, punch) + creep * 0.06 + baseDrift;
      tx = lerp(-44, 62, punch) + lerp(0, 22, creep);
      ty = lerp(24, -46, creep);
      rotY = lerp(2.4, -2.2, creep);
      rotX = lerp(0.8, 2.4, creep);
      rollDeg = lerp(0.8, -2.2, creep);
      opticalBlurPx = (1 - punch) * 6.5;
      vignetteSurge = punch * 0.14;
      break;
    }

    case "crane_whip_console": {
      // b013 (fern_05): High-energy crane dive onto spotlighted central brake wheel
      const dive = EXPO_OUT_SETTLE(clamp01(localFrame / 30));
      const glide = HEAVY_CINEMA_DRIFT(t);
      scale = lerp(1.08, 1.31, glide) + (1 - dive) * 0.06 + baseDrift * 0.7;
      tx = lerp(-64, 24, dive) + lerp(0, -18, glide);
      ty = lerp(-76, 38, dive) + lerp(0, 18, glide);
      rotX = lerp(3.4, -0.8, dive);
      rotY = lerp(-2.8, 2.4, glide);
      rollDeg = lerp(-1.8, 0.4, dive);
      opticalBlurPx = (1 - dive) * 7.5;
      vignetteSurge = glide * 0.12;
      break;
    }

    case "rack_pan_archive": {
      // b016 (fern_08): Smooth lateral archive sweep across phone -> evidence graph
      const arrive = EXPO_OUT_SETTLE(clamp01(localFrame / 24));
      const pan = WHIP_IN_OUT(clamp01((localFrame - 12) / Math.max(40, dur - 34)));
      scale = lerp(1.22, 1.15, arrive) + pan * 0.11 + baseDrift * 0.8;
      tx = lerp(160, -145, pan);
      ty = lerp(18, -22, pan);
      rotY = lerp(-3.5, 3.2, pan);
      rotX = lerp(1.6, -1.2, pan);
      rollDeg = lerp(-1.5, 1.2, pan);
      rackFocus = clamp01((localFrame - dur * 0.36) / 30);
      opticalBlurPx = (1 - arrive) * 6.0;
      break;
    }

    case "whip_descend_street": {
      // b017 (fern_06): Descend from archive into streetlamp -> Z-push onto scooter rider
      const arrive = EXPO_OUT_SETTLE(clamp01(localFrame / 26));
      const push = HEAVY_CINEMA_DRIFT(t);
      scale = lerp(1.28, 1.12, arrive) + push * 0.17 + baseDrift * 0.65;
      tx = lerp(-128, 48, arrive) + lerp(0, 44, push);
      ty = lerp(-62, 18, arrive) + lerp(0, -14, push);
      rotY = lerp(3.0, -2.2, push);
      rotX = lerp(2.2, -0.6, arrive);
      rollDeg = lerp(2.1, -0.5, arrive);
      opticalBlurPx = (1 - arrive) * 8.5;
      break;
    }
  }

  // Speed-matched Entry momentum (first 14 frames)
  if (entryVec !== "none" && localFrame < 16) {
    const u = EXPO_OUT_SETTLE(clamp01(localFrame / 16));
    const rem = 1 - u;
    if (entryVec === "from_left") tx -= rem * 185;
    if (entryVec === "from_right") tx += rem * 185;
    if (entryVec === "from_top") ty -= rem * 145;
    if (entryVec === "z_punch_in") {
      scale += rem * 0.18;
      vignetteSurge += rem * 0.22;
    }
    opticalBlurPx = Math.max(opticalBlurPx, rem * 8.0);
  }

  // Speed-matched Exit acceleration (last 14 frames)
  const exitFrames = 14;
  if (exitVec !== "none" && localFrame > dur - exitFrames) {
    const u = EXPO_IN_EXIT(clamp01((localFrame - (dur - exitFrames)) / exitFrames));
    if (exitVec === "to_right") tx += u * 185;
    if (exitVec === "to_left") tx -= u * 185;
    if (exitVec === "to_bottom") ty += u * 145;
    if (exitVec === "tilt_up") {
      ty -= u * 125;
      rotX += u * 4.5;
    }
    if (exitVec === "z_punch_in") {
      scale += u * 0.34;
      vignetteSurge += u * 0.28;
    }
    opticalBlurPx = Math.max(opticalBlurPx, u * 11.5);
  }

  // Clamp overscan slightly higher during big lateral sweeps so no frame edge leaks
  const neededScale =
    1 + Math.max(Math.abs(tx) / 960, Math.abs(ty) / 540) + Math.abs(rollDeg) * 0.022 + 0.03;
  scale = Math.max(scale, neededScale);

  return {
    scale,
    tx: tx + breath.x,
    ty: ty + breath.y,
    rotX,
    rotY,
    rollDeg: rollDeg + breath.rollDeg,
    opticalBlurPx,
    vignetteSurge: clamp01(vignetteSurge),
    rackFocus,
  };
}
