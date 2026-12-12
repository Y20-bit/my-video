import * as THREE from "three";
import { CHAR, TONE } from "./shade";
import { F, TOTAL_FRAMES } from "./timing";
import { LOOP_X } from "./build";

export type LightMood = "night" | "warmRoom" | "winterRoof";

export interface LightState {
  mood: LightMood;
  roomAOn: number;
  tWarm: number;
  tOutdoor: number;
  fireplacePulse: number;
  rudolphNose: number;
  lockFlash: number;
  bgColor: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  bloomIntensity: number;
  sunVec: THREE.Vector3;
}

export interface SceneLights {
  key: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  roomAFire: THREE.PointLight;
  roomALamp: THREE.PointLight;
  roomATree: THREE.PointLight;
  roomASconceL: THREE.PointLight;
  roomASconceR: THREE.PointLight;
  roomBFire: THREE.PointLight;
  roomBTree: THREE.PointLight;
  roomBSconceL: THREE.PointLight;
  roomBSconceR: THREE.PointLight;
  roofLantern: THREE.PointLight;
  sleighLight: THREE.PointLight;
  noseLight: THREE.PointLight;
  workshopMain: THREE.PointLight;
  workshopWarm: THREE.PointLight;
  lockSpark: THREE.PointLight;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / Math.max(1e-5, b - a));
  return t * t * (3 - 2 * t);
}

export function loopWave(frame: number, cycles: number, phase = 0): number {
  const u = ((frame % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
  return Math.sin((u / TOTAL_FRAMES) * Math.PI * 2 * cycles + phase);
}

export function computeLightState(frame: number): LightState {
  const f = ((frame % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;

  const roomAOn = smoothstep(F.flipLights, F.lightsOnSnap + 3, f);
  const fp =
    0.88 +
    0.10 * loopWave(f, 38, 0.4) +
    0.06 * loopWave(f, 73, 1.9);

  const rudolphNose =
    0.24 +
    0.76 * smoothstep(F.betraySanta - 1, F.betraySanta + 5, f) *
      (0.90 + 0.10 * loopWave(f, 24, 0));

  const lockFlash =
    smoothstep(F.padlockSnap - 2, F.padlockSnap + 1, f) *
    (1 - smoothstep(F.padlockSnap + 1, F.padlockSnap + 14, f));

  const tOutdoor =
    smoothstep(F.sneakRoof - 8, F.sneakRoof + 10, f) *
    (1 - smoothstep(F.runChristmas - 2, F.runChristmas, f));
  const tWorkshop =
    smoothstep(F.runChristmas - 1, F.runChristmas + 1, f) *
    (1 - smoothstep(F.nextDec + 4, F.nextDec + 20, f));

  const tWarm = clamp01(
    Math.max(
      roomAOn * (1 - smoothstep(F.sneakRoof - 6, F.sneakRoof + 6, f)),
      tWorkshop
    )
  );

  const mood: LightMood =
    tOutdoor > 0.45 ? "winterRoof" : tWarm > 0.45 ? "warmRoom" : "night";

  const bgColor = new THREE.Color("#1d3264")
    .lerp(new THREE.Color("#452b29"), tWarm)
    .lerp(new THREE.Color("#173162"), tOutdoor);
  const fogColor = new THREE.Color("#253b73")
    .lerp(new THREE.Color("#56362b"), tWarm)
    .lerp(new THREE.Color("#1c3a70"), tOutdoor);

  const keyColor = new THREE.Color("#c6dbff")
    .lerp(new THREE.Color("#ffe9bf"), tWarm)
    .lerp(new THREE.Color("#dceaff"), tOutdoor);

  const hemiSky = new THREE.Color("#95b4ff")
    .lerp(new THREE.Color("#fff3dc"), tWarm)
    .lerp(new THREE.Color("#9ac4ff"), tOutdoor);

  const hemiGround = new THREE.Color("#6b4a56")
    .lerp(new THREE.Color("#8a614e"), tWarm)
    .lerp(new THREE.Color("#526aa0"), tOutdoor);

  // Calibrated two-tone world shader uniforms (keeps saturated wood/brick/wallpaper rich at all hours!)
  const litN = new THREE.Vector3(1.12, 1.08, 1.24);
  const litW = new THREE.Vector3(1.58, 1.40, 1.12);
  const litO = new THREE.Vector3(1.06, 1.15, 1.38);
  TONE.uLitCol.value.copy(litN).lerp(litW, tWarm).lerp(litO, tOutdoor);

  const shN = new THREE.Vector3(0.48, 0.50, 0.72);
  const shW = new THREE.Vector3(0.66, 0.56, 0.64);
  const shO = new THREE.Vector3(0.45, 0.52, 0.76);
  TONE.uShadeCol.value.copy(shN).lerp(shW, tWarm).lerp(shO, tOutdoor);

  TONE.uShadeLift.value
    .set(0.08, 0.08, 0.14)
    .lerp(new THREE.Vector3(0.11, 0.08, 0.10), tWarm)
    .lerp(new THREE.Vector3(0.07, 0.09, 0.15), tOutdoor);

  TONE.uBounce.value.set(0.08 + 0.06 * tWarm, 0.04 + 0.03 * tWarm, 0.01);
  TONE.uSat.value = 1.08;

  CHAR.uCharTint.value
    .set(0.95, 0.96, 1.02)
    .lerp(new THREE.Vector3(1.0, 0.91, 0.80), tWarm)
    .lerp(new THREE.Vector3(0.96, 0.98, 1.04), tOutdoor);
  CHAR.uCharShade.value = 0.88;
  CHAR.uGrad.value = 0.08 + 0.03 * tWarm;
  CHAR.uBodyGrad.value = 0.22;

  return {
    mood,
    roomAOn,
    tWarm,
    tOutdoor,
    fireplacePulse: fp,
    rudolphNose,
    lockFlash,
    bgColor,
    fogColor,
    fogNear: tOutdoor > 0.4 ? 22 : 18,
    fogFar: tOutdoor > 0.4 ? 105 : 65,
    keyColor,
    keyIntensity: 1.45 + 1.15 * tWarm + 0.65 * tOutdoor,
    hemiSky,
    hemiGround,
    hemiIntensity: 1.05 + 0.35 * tWarm + 0.3 * tOutdoor,
    bloomIntensity: 0.52 + 0.12 * tOutdoor + 0.24 * rudolphNose * tOutdoor,
    sunVec: new THREE.Vector3(-4.5, 8.5, 6.5).normalize(),
  };
}

export function createSceneLights(scene: THREE.Scene): SceneLights {
  const key = new THREE.DirectionalLight("#c8ddff", 1.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 42;
  const d = 10.5;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.00045;
  key.shadow.normalBias = 0.022;
  scene.add(key);
  scene.add(key.target);

  const hemi = new THREE.HemisphereLight("#8eb2ff", "#5c4252", 1.05);
  scene.add(hemi);

  const roomAFire = new THREE.PointLight("#ff9848", 9.0, 14, 1.2);
  roomAFire.position.set(-1.45, 0.88, -1.65);
  scene.add(roomAFire);

  const roomALamp = new THREE.PointLight("#ffe8bc", 0.0, 20, 1.1);
  roomALamp.position.set(0.0, 3.65, 0.2);
  roomALamp.castShadow = false; // Directional sun/key casts sharp scene shadow without 6-face cubemap overhead
  scene.add(roomALamp);

  const roomATree = new THREE.PointLight("#ffe082", 5.2, 11, 1.3);
  roomATree.position.set(1.65, 1.85, -1.4);
  scene.add(roomATree);

  // Warm ambient wall sconces illuminating paneling/brick cleanly at night too
  const roomASconceL = new THREE.PointLight("#ffcb80", 3.6, 8, 1.4);
  roomASconceL.position.set(-0.78, 2.25, -2.25);
  const roomASconceR = new THREE.PointLight("#ffcb80", 3.6, 8, 1.4);
  roomASconceR.position.set(1.38, 2.25, -2.25);
  scene.add(roomASconceL, roomASconceR);

  const roomBFire = new THREE.PointLight("#ff9848", 9.0, 14, 1.2);
  roomBFire.position.set(LOOP_X - 1.45, 0.88, -1.65);
  const roomBTree = new THREE.PointLight("#ffe082", 5.2, 11, 1.3);
  roomBTree.position.set(LOOP_X + 1.65, 1.85, -1.4);
  const roomBSconceL = new THREE.PointLight("#ffcb80", 3.6, 8, 1.4);
  roomBSconceL.position.set(LOOP_X - 0.78, 2.25, -2.25);
  const roomBSconceR = new THREE.PointLight("#ffcb80", 3.6, 8, 1.4);
  roomBSconceR.position.set(LOOP_X + 1.38, 2.25, -2.25);
  scene.add(roomBFire, roomBTree, roomBSconceL, roomBSconceR);

  const roofLantern = new THREE.PointLight("#ffaa4a", 7.8, 16, 1.25);
  roofLantern.position.set(13.25, 6.75, -1.0);
  const sleighLight = new THREE.PointLight("#ffe79a", 5.2, 16, 1.3);
  sleighLight.position.set(14.6, 6.8, 1.2);
  const noseLight = new THREE.PointLight("#ff2b3f", 2.0, 8.0, 1.5);
  noseLight.position.set(16.0, 6.6, 0.0);
  scene.add(roofLantern, sleighLight, noseLight);

  const workshopMain = new THREE.PointLight("#ffd68a", 13.5, 22, 1.15);
  workshopMain.position.set(58.0, 2.8, -0.8);
  const workshopWarm = new THREE.PointLight("#ff9b44", 7.2, 16, 1.2);
  workshopWarm.position.set(56.5, 1.9, -1.2);
  const lockSpark = new THREE.PointLight("#ffe98a", 0, 8, 1.4);
  lockSpark.position.set(57.0, 1.65, 4.35);
  const workshopPorch = new THREE.PointLight("#ffd69c", 11.5, 18, 1.2);
  workshopPorch.position.set(57.0, 1.85, 5.45);
  scene.add(workshopMain, workshopWarm, lockSpark, workshopPorch);

  return {
    key,
    hemi,
    roomAFire,
    roomALamp,
    roomATree,
    roomASconceL,
    roomASconceR,
    roomBFire,
    roomBTree,
    roomBSconceL,
    roomBSconceR,
    roofLantern,
    sleighLight,
    noseLight,
    workshopMain,
    workshopWarm,
    lockSpark,
  };
}

export function applyLights(
  lights: SceneLights,
  state: LightState,
  camTarget: THREE.Vector3,
  sleighPos: THREE.Vector3,
  nosePos: THREE.Vector3
): void {
  lights.key.color.copy(state.keyColor);
  lights.key.intensity = state.keyIntensity;
  lights.key.target.position.copy(camTarget);
  lights.key.position.copy(camTarget).addScaledVector(state.sunVec, 14);
  lights.key.target.updateMatrixWorld();

  lights.hemi.color.copy(state.hemiSky);
  lights.hemi.groundColor.copy(state.hemiGround);
  lights.hemi.intensity = state.hemiIntensity;

  lights.roomAFire.intensity = 9.0 * state.fireplacePulse;
  lights.roomALamp.intensity = 13.0 * state.roomAOn;
  lights.roomATree.intensity = 5.2 + 0.6 * Math.sin(state.fireplacePulse * 5);
  lights.roomASconceL.intensity = 3.6 + 2.8 * state.roomAOn;
  lights.roomASconceR.intensity = 3.6 + 2.8 * state.roomAOn;

  lights.roomBFire.intensity = 9.0 * state.fireplacePulse;
  lights.roomBTree.intensity = 5.2 + 0.6 * Math.sin(state.fireplacePulse * 5);

  lights.sleighLight.position.set(sleighPos.x, sleighPos.y + 1.3, sleighPos.z + 0.8);
  lights.noseLight.position.copy(nosePos);
  lights.noseLight.intensity = 1.8 + 8.0 * state.rudolphNose;
  lights.lockSpark.intensity = 3.2 * state.lockFlash + 1.8;
}
