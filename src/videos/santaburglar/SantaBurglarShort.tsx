import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { GlbLibrary, loadSantaBurglarAssets } from "./assets";
import {
  GRADE_ALARM,
  GRADE_EXT_NIGHT,
  GRADE_HONEYMOON,
  GRADE_INT_COZY,
  GradeEffect,
} from "./grade";
import { InkPass, NOINK, tagNoInk } from "./ink";
import { LensBlurEffect } from "./lensblur";
import { TONE } from "./shade";
import { storyAt } from "./story";
import { F, FPS, TOTAL_FRAMES } from "./timing";
import { buildSantaBurglarWorld, WorldHandles } from "./world";
import { blinkAt, poseActor } from "../../lib/actor3d";

export { FPS as SANTABURGLAR_FPS, TOTAL_FRAMES as SANTABURGLAR_FRAMES };

interface Rig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  cam: THREE.PerspectiveCamera;
  composer: EffectComposer;
  ink: InkPass;
  lens: LensBlurEffect;
  bloom: BloomEffect;
  grade: GradeEffect;
  world: WorldHandles;
  crowbarParent: "burglar" | "kid";
}

function makeBloom() {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.50,
    luminanceThreshold: 1.0, // Only real emissive light sources bloom — NEVER white faces!
    luminanceSmoothing: 0.18,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) =>
    setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function updateDynamicScene(rig: Rig, frame: number): void {
  const st = storyAt(frame);
  const w = rig.world;
  const { scene, cam, lens, bloom, grade } = rig;

  // Toggle isolated zones cleanly so distant geometry never clips!
  w.zoneExterior.visible = st.zone === "exterior";
  w.zoneLiving.visible = st.zone === "living";
  w.zoneFlight.visible = st.zone === "flight";
  w.actors.burglar.root.visible = st.zone !== "flight";
  w.actors.santa.root.visible = st.zone === "living";
  w.actors.kid.root.visible = st.zone === "living" && frame >= F.kidWalks - 6;
  w.actors.mom.root.visible = st.zone === "living" && frame >= F.parentsIn - 4;
  w.actors.dad.root.visible = st.zone === "living" && frame >= F.parentsIn - 4;

  // Camera
  cam.position.set(...st.cam.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...st.cam.look);
  if (Math.abs(st.cam.roll) > 1e-4) cam.rotateZ(st.cam.roll);
  if (Math.abs(cam.fov - st.cam.fov) > 0.01) {
    cam.fov = st.cam.fov;
    cam.updateProjectionMatrix();
  }
  cam.updateMatrixWorld();

  // Dynamic Ricks Clips lighting & sky per zone
  if (st.zone === "exterior") {
    scene.fog = new THREE.Fog("#1d2e5c", 18, 62);
    w.skyMat.uniforms.cTop.value.set("#0b1840");
    w.skyMat.uniforms.cMid.value.set("#1f3772");
    w.skyMat.uniforms.cHor.value.set("#3d5a9a");
    w.keyLight.color.set("#b6ceff");
    w.keyLight.intensity = 2.0;
    w.keyLight.position.set(-10, 16, 12);
    w.hemiLight.color.set("#6e94dc");
    w.hemiLight.groundColor.set("#283058");
    w.hemiLight.intensity = 0.85;
    w.warmLampLight.intensity = 10;
    w.warmLampLight.position.set(0, 2.2, 2.4);
    w.fireLight.intensity = 0;
    w.alarmLightExt.intensity = 4 + st.alarmIntensity * 28;
    w.alarmLightInt.intensity = 0;
    w.moonGlow.intensity = 0;
    TONE.uLitCol.value.set(1.22, 1.30, 1.50);
    TONE.uShadeCol.value.set(0.28, 0.34, 0.62);
    TONE.uShadeLift.value.set(0.04, 0.06, 0.14);
    bloom.intensity = 0.56;
    grade.setGrade(st.mood === "alarm" ? GRADE_ALARM : GRADE_EXT_NIGHT, 1.0);
  } else if (st.zone === "living") {
    scene.fog = new THREE.Fog("#2c2444", 12, 34);
    w.skyMat.uniforms.cTop.value.set("#181632");
    w.skyMat.uniforms.cMid.value.set("#2a2650");
    w.skyMat.uniforms.cHor.value.set("#40345e");
    w.keyLight.color.set("#ffdca8");
    w.keyLight.intensity = 2.2;
    w.keyLight.position.set(-4.2, 6.2, 5.5);
    w.hemiLight.color.set("#94b2ee");
    w.hemiLight.groundColor.set("#4e3450");
    w.hemiLight.intensity = 0.92;
    w.warmLampLight.intensity = 22;
    w.warmLampLight.position.set(-2.2, 2.35, -1.6);
    const flicker = 0.88 + 0.18 * Math.sin(st.t * 17) + 0.1 * Math.cos(st.t * 29);
    w.fireLight.intensity = 24 * flicker;
    w.alarmLightExt.intensity = 0;
    w.alarmLightInt.intensity = st.alarmIntensity * (frame >= F.burglarPanic ? 22 : 10);
    w.moonGlow.intensity = 0;
    TONE.uLitCol.value.set(1.48, 1.36, 1.18);
    TONE.uShadeCol.value.set(0.42, 0.40, 0.68); // rich violet-blue shadows!
    TONE.uShadeLift.value.set(0.06, 0.05, 0.11);
    bloom.intensity = 0.48;
    grade.setGrade(st.mood === "alarm" ? GRADE_ALARM : GRADE_INT_COZY, 1.0);
  } else {
    // Honeymoon Flight
    scene.fog = new THREE.Fog("#26356d", 18, 72);
    w.skyMat.uniforms.cTop.value.set("#0d153b");
    w.skyMat.uniforms.cMid.value.set("#2a3572");
    w.skyMat.uniforms.cHor.value.set("#8b669a");
    w.keyLight.color.set("#d8e6ff");
    w.keyLight.intensity = 2.4;
    w.keyLight.position.set(6, 10, 8);
    w.hemiLight.color.set("#98b4f0");
    w.hemiLight.groundColor.set("#523a6c");
    w.hemiLight.intensity = 1.0;
    w.warmLampLight.intensity = 0;
    w.fireLight.intensity = 0;
    w.alarmLightExt.intensity = 0;
    w.alarmLightInt.intensity = 0;
    w.moonGlow.intensity = 32;
    TONE.uLitCol.value.set(1.38, 1.38, 1.56);
    TONE.uShadeCol.value.set(0.32, 0.30, 0.66);
    TONE.uShadeLift.value.set(0.06, 0.05, 0.14);
    bloom.intensity = 0.58;
    grade.setGrade(GRADE_HONEYMOON, 1.0);
  }

  // Animated fire flames
  w.fireFlames.children.forEach((c, idx) => {
    const sy = 0.85 + 0.32 * Math.sin(st.t * 14 + idx * 1.9);
    c.scale.set(1, sy, 1);
  });

  // Twinkling Christmas tree lights
  w.treeOrnaments.children.forEach((c, idx) => {
    const pulse = 0.9 + 0.22 * Math.sin(st.t * 5.0 + idx * 0.9);
    c.scale.setScalar(pulse);
  });

  // Flashing alarm boxes + concentric soundwave rings!
  const updateAlarm = (al: WorldHandles["alarmExt"], isExt: boolean) => {
    const bright = isExt ? 0.6 + st.alarmIntensity * 5.2 : 0.4 + st.alarmIntensity * 4.4;
    al.domeMat.color.setRGB(bright, 0.22, 0.22);
    const showRings = isExt ? frame >= F.houseAlarm || frame < 30 : frame >= F.burglarPanic;
    al.ringGroup.visible = showRings;
    al.ringGroup.children.forEach((r, idx) => {
      const ph = (st.alarmWavePhase + idx / 3) % 1;
      const sc = 0.6 + ph * 4.2;
      r.scale.setScalar(sc);
      ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - ph) * (isExt ? 0.85 : 0.55);
    });
  };
  updateAlarm(w.alarmExt, true);
  updateAlarm(w.alarmInt, false);

  // Drifting snow particles
  const driftSnow = (pts: THREE.Points, speedY: number, speedX: number, h: number) => {
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      let y = arr[i + 1] - speedY / FPS;
      if (y < 0) y += h;
      arr[i + 1] = y;
      arr[i] += Math.sin(st.t * 1.4 + i) * 0.008 + speedX / FPS;
      if (arr[i] > 13) arr[i] -= 26;
      if (arr[i] < -13) arr[i] += 26;
    }
    attr.needsUpdate = true;
  };
  if (st.zone === "exterior") driftSnow(w.snowExt, 1.4, -0.3, 14);
  if (st.zone === "flight") driftSnow(w.snowFlight, 1.0, -7.5, 16);

  // TV screen & carried transform & animated cord + electric sparks
  w.tvScreenMat.color.setRGB(
    st.tvOn ? 0.55 + 0.12 * Math.sin(st.t * 12) : 0.05,
    st.tvOn ? 1.05 + 0.15 * Math.cos(st.t * 9) : 0.06,
    st.tvOn ? 1.65 : 0.10
  );

  // Move plug & dynamically rebuild curved power cord connecting TV back to plug!
  const pPlug = w.outletPos.clone();
  pPlug.z += st.plugOut * 0.55;
  pPlug.y -= st.plugOut * 0.16;
  pPlug.x += st.plugOut * 0.12;
  w.plug.position.copy(pPlug);
  if (w.tvCableMesh) {
    w.tvCableMesh.visible = frame < F.burglarPanic;
    if (w.tvCableMesh.visible) {
      const tvBack = w.tvHero.position.clone().add(new THREE.Vector3(0.0, 0.24, -0.14));
      const mid = tvBack.clone().lerp(pPlug, 0.5);
      mid.y = Math.max(0.08, mid.y - 0.32);
      const nextGeo = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([tvBack, mid, pPlug]),
        12,
        0.015,
        6,
        false
      );
      w.tvCableMesh.geometry.dispose();
      w.tvCableMesh.geometry = nextGeo;
    }
  }

  w.sparks.visible = st.sparksActive > 0.02;
  if (w.sparks.visible) {
    const p = 1 - st.sparksActive;
    w.sparks.children.forEach((s, idx) => {
      const a = (idx / w.sparks.children.length) * Math.PI * 2;
      s.position.set(
        Math.cos(a) * p * 0.55,
        Math.sin(a) * p * 0.45 + 0.06,
        0.18 + p * 0.35
      );
      s.scale.setScalar((1 - p) * 1.35);
      s.rotation.set(st.t * 10 + idx, st.t * 8, 0);
    });
  }

  // Re-parent crowbar cleanly between Burglar's rightHand and Kid's rightHand!
  if (rig.crowbarParent !== st.crowbarHolder) {
    rig.crowbarParent = st.crowbarHolder;
    w.crowbar.parent?.remove(w.crowbar);
    if (st.crowbarHolder === "burglar") {
      w.crowbar.position.set(0, -0.02, 0.08);
      w.crowbar.rotation.set(0.35, 0, -0.2);
      w.actors.burglar.rightHand.add(w.crowbar);
    } else {
      w.crowbar.position.set(0, 0.05, 0.06);
      w.crowbar.rotation.set(-0.25, 0, 0.35);
      w.actors.kid.rightHand.add(w.crowbar);
    }
  }

  // Toggle stolen red sneakers into Santa's hands!
  if (st.santaHoldingShoes) {
    if (!w.sneakerL.parent) w.actors.santa.leftHand.add(w.sneakerL);
    if (!w.sneakerR.parent) w.actors.santa.rightHand.add(w.sneakerR);
    w.sneakerL.visible = true;
    w.sneakerR.visible = true;
    w.sneakerL.position.set(0, -0.06, 0.08);
    w.sneakerR.position.set(0, -0.06, 0.08);
  } else {
    w.sneakerL.visible = false;
    w.sneakerR.visible = false;
  }

  // =========================================================================
  // ACTOR CHOREOGRAPHY (True 3D Bones, 2f early expressions, 4f blinks!)
  // =========================================================================
  const bSwaps = [F.lockedEyes - 2, F.unplugTV, F.burglarPanic - 2, F.hoHoHo - 2, F.wereEngaged - 2];
  const sSwaps = [F.lockedEyes - 2, F.santaHelp - 2, F.santaJealous - 2, F.skiMask, F.grabbedHand - 2];
  const kSwaps = [F.kidSanta - 2, F.crowbarWord - 2, F.shoesWord - 2];

  if (st.zone === "exterior") {
    // Hook: Burglar tiptoes up driveway clutching crowbar! Ending: empty house, alarm ringing!
    const walkU = clamp01(frame / 29);
    poseActor(w.actors.burglar, {
      visible: frame < 30,
      pos: [lerp(-2.2, -1.1, walkU), 0, lerp(3.8, 1.4, walkU)],
      rotY: 0.42,
      expr: "smirk",
      blink: blinkAt(frame, 1),
      walkPhase: (st.t * 1.4) % 1,
      walkAmp: 0.85,
      rArm: [-0.85, 0.15, -0.75],
    });
  } else if (st.zone === "living") {
    // --- BURGLAR ---
    let bPos: [number, number, number] = [-1.05, 0, -0.65];
    let bRotY = 0.35;
    let bExpr: Parameters<typeof poseActor>[1]["expr"] = "smirk";
    let bWalk = 0;
    let bLArm: [number, number, number] = [-0.2, -0.2, -0.3];
    let bRArm: [number, number, number] = [-0.45, 0.2, -0.55];
    let bLeanX = 0;
    let bSweat = -1;

    if (frame < F.lockedEyes - 2) {
      const u = clamp01((frame - 30) / 42);
      bPos = [lerp(-1.55, -0.78, u), 0, lerp(0.15, -0.72, u)];
      bRotY = 0.88;
      bWalk = u < 0.9 ? 0.8 : 0;
      bExpr = "smirk";
    } else if (frame < F.unplugTV) {
      // Locked eyes standoff! ("Neither ran.")
      bPos = [-0.78, 0, -0.72];
      bRotY = Math.PI * 0.46; // looking right at Santa!
      bExpr = frame < F.neitherRan ? "shock" : "neutral";
      bLArm = [-0.1, -0.3, -0.2];
      bRArm = [-0.25, 0.25, -0.35];
    } else if (frame < F.santaHelp) {
      // Unplugging the TV!
      const u = clamp01((frame - F.unplugTV) / 18);
      bPos = [lerp(-1.05, -2.05, u), 0, lerp(-0.65, -1.35, u)];
      bRotY = -0.55;
      bWalk = u < 0.8 ? 0.8 : 0;
      bLeanX = 0.28 * Math.sin(clamp01((frame - F.unplugTV) / 28) * Math.PI);
      bLArm = [-1.15, -0.1, -0.45];
      bRArm = [-1.05, 0.15, -0.45];
      bExpr = frame >= F.tvWord - 4 ? "smirk" : "neutral";
    } else if (frame < F.kidWalks) {
      // Carrying TV together with Santa!
      const u = clamp01((frame - F.santaHelp) / 30);
      bPos = [lerp(-1.9, -1.25, u), 0, lerp(-1.25, -0.55, u)];
      bRotY = 0.25;
      bWalk = 0.7;
      bLArm = [-0.95, -0.15, -0.95];
      bRArm = [-1.15, 0.05, -0.85];
      bExpr = "happy";
    } else if (frame < F.burglarPanic - 2) {
      bPos = [-1.05, 0, -0.55];
      bRotY = 0.55;
      bExpr = "shock";
      bLArm = [-0.9, -0.1, -0.8];
      bRArm = [-0.9, 0.1, -0.8];
    } else if (frame < F.crowbarHand) {
      // Panicked! Yelled "Ho ho ho!"
      bPos = [-0.75, 0, -0.52];
      bRotY = 0.5;
      bExpr = frame >= F.hoHoHo - 2 ? "yell" : "panic";
      bSweat = st.t;
      bLArm = [-2.1, -0.55, -0.35];
      bRArm = [-2.1, 0.55, -0.35];
      bLeanX = -0.12;
    } else if (frame < F.parentsIn) {
      // Hands crowbar to kid, watches Santa go jealous!
      const u = clamp01((frame - F.crowbarHand) / 22);
      bPos = [lerp(-0.75, -0.45, u), 0, -0.52];
      bRotY = 0.65;
      bExpr = "panic";
      bRArm = [-1.35, 0.1, -0.25];
      bSweat = st.t;
    } else if (frame < F.grabbedHand) {
      bPos = [-0.62, 0, -0.58];
      bRotY = 0.42;
      bExpr = "shock";
      bSweat = st.t;
    } else {
      // Santa grabbed burglar's hand! "We're engaged."
      bPos = [-0.62, 0, -0.58];
      bRotY = 0.95;
      bExpr = frame >= F.wereEngaged - 2 ? "shock" : "panic";
      bRArm = [-1.1, 0.35, -0.45]; // Reaching hand straight to Santa!
      bSweat = frame >= F.wereEngaged ? -1 : st.t;
    }

    poseActor(w.actors.burglar, {
      pos: bPos,
      rotY: bRotY,
      expr: bExpr,
      blink: blinkAt(frame, 1, bSwaps),
      walkPhase: (st.t * 1.5) % 1,
      walkAmp: bWalk,
      bodyLeanX: bLeanX,
      lArm: bLArm,
      rArm: bRArm,
      sweatPhase: bSweat,
    });

    // --- SANTA ---
    let sPos: [number, number, number] = [0.95, 0, -0.75];
    let sRotY = -Math.PI * 0.48;
    let sExpr: Parameters<typeof poseActor>[1]["expr"] = "neutral";
    let sWalk = 0;
    let sLArm: [number, number, number] = [-0.2, -0.2, -0.3];
    let sRArm: [number, number, number] = [-0.2, 0.2, -0.3];
    let sLeanX = 0;
    let sSweat = -1;

    if (frame < F.santaHelp) {
      sPos = [0.76, 0, -0.76];
      sRotY = -Math.PI * 0.46;
      sExpr = frame >= F.lockedEyes - 2 && frame < F.neitherRan ? "shock" : "neutral";
      sLArm = [-0.35, -0.25, -0.4];
    } else if (frame < F.kidWalks) {
      const u = clamp01((frame - F.santaHelp) / 30);
      sPos = [lerp(0.98, -0.05, u), 0, lerp(-0.78, -0.58, u)];
      sRotY = -0.35;
      sWalk = 0.7;
      sLArm = [-1.1, -0.1, -0.9];
      sRArm = [-1.05, 0.12, -0.9];
      sExpr = "happy";
    } else if (frame < F.santaJealous - 2) {
      sPos = [0.85, 0, -0.82];
      sRotY = -0.25;
      sExpr = "shock";
      sSweat = st.t;
    } else if (frame < F.stoleShoes) {
      // Santa gets jealous & pulls ski mask over his head!
      sPos = [0.85, 0, -0.82];
      sRotY = -0.12;
      sExpr = "jealous";
      const pull = clamp01((frame - F.skiMask) / 14);
      sLArm = [-1.8 * Math.sin(pull * Math.PI) - 0.3, -0.35, -0.9];
      sRArm = [-1.8 * Math.sin(pull * Math.PI) - 0.3, 0.35, -0.9];
    } else if (frame < F.parentsIn) {
      // Stealing the kid's shoes!
      const u = clamp01((frame - F.stoleShoes) / 22);
      sPos = [lerp(0.85, 1.02, u), 0, lerp(-0.82, 0.15, u)];
      sRotY = 0.35;
      sExpr = "smirk";
      sLeanX = 0.25 * Math.sin(u * Math.PI);
      sLArm = [-0.95, -0.18, -0.55];
      sRArm = [-0.95, 0.18, -0.55];
    } else if (frame < F.grabbedHand) {
      sPos = [0.22, 0, -0.62];
      sRotY = 0.45;
      sExpr = "shock";
    } else {
      // Romantic hand grab! "We're engaged."
      sPos = [0.16, 0, -0.60];
      sRotY = -0.95;
      sExpr = frame >= F.wereEngaged - 2 ? "love" : "whisper";
      sLArm = [-1.15, -0.32, -0.45];
      sRArm = [-0.35, 0.28, -0.65];
    }

    poseActor(w.actors.santa, {
      pos: sPos,
      rotY: sRotY,
      expr: sExpr,
      blink: blinkAt(frame, 2, sSwaps),
      walkPhase: (st.t * 1.45) % 1,
      walkAmp: sWalk,
      bodyLeanX: sLeanX,
      lArm: sLArm,
      rArm: sRArm,
      skiMaskOn: st.santaSkiMask,
      sweatPhase: sSweat,
    });

    // Update TV position (on stand OR lifted between Santa & Burglar!)
    if (st.tvCarried > 0.01 && frame < F.burglarPanic) {
      const carryTarget = new THREE.Vector3(
        (bPos[0] + sPos[0]) * 0.5,
        0.92 + 0.05 * Math.sin(st.t * 8),
        (bPos[2] + sPos[2]) * 0.5 + 0.25
      );
      w.tvHero.position.lerpVectors(w.tvStandPos, carryTarget, st.tvCarried);
      w.tvHero.rotation.set(0, lerp(0.52, 0.1, st.tvCarried), 0.04 * Math.sin(st.t * 7));
    } else if (frame >= F.burglarPanic) {
      // Set gently down off to the left on the rug while panic ensues!
      w.tvHero.position.set(-1.95, 0.0, -0.85);
      w.tvHero.rotation.set(0, 0.42, 0);
    } else {
      w.tvHero.position.copy(w.tvStandPos);
      w.tvHero.rotation.set(0, 0.52, 0);
    }

    // --- KID ---
    const kWalkU = clamp01((frame - F.kidWalks) / 30);
    poseActor(w.actors.kid, {
      pos: [lerp(3.25, 1.58, kWalkU), 0, lerp(1.15, 0.48, kWalkU)],
      rotY: frame >= F.shoesWord ? -0.45 : -0.95,
      expr:
        frame >= F.shoesWord - 2
          ? "shock"
          : frame >= F.crowbarWord - 2
            ? "happy"
            : "whisper",
      blink: blinkAt(frame, 3, kSwaps),
      walkPhase: (st.t * 1.6) % 1,
      walkAmp: kWalkU < 0.92 ? 0.85 : 0,
      rArm: frame >= F.crowbarWord - 2 ? [-1.35, 0.15, -0.55] : [-0.45, 0.1, -0.5],
      shoesOff: st.kidShoesOff,
    });

    // --- MOM & DAD ---
    const pWalkU = clamp01((frame - F.parentsIn) / 22);
    const crying = frame >= F.parentsCry + 4 ? st.t : -1;
    poseActor(w.actors.mom, {
      pos: [lerp(3.35, 1.55, pWalkU), 0, lerp(1.18, 0.35, pWalkU)],
      rotY: -1.1,
      expr: crying >= 0 ? "cry" : "shock",
      blink: blinkAt(frame, 4, [F.parentsCry]),
      walkPhase: (st.t * 1.7) % 1,
      walkAmp: pWalkU < 0.9 ? 0.8 : 0,
      lArm: crying >= 0 ? [-1.45, -0.3, -0.6] : [-0.8, -0.25, -0.4],
      rArm: crying >= 0 ? [-1.45, 0.3, -0.6] : [-0.8, 0.25, -0.4],
      cryPhase: crying,
    });
    poseActor(w.actors.dad, {
      pos: [lerp(3.55, 2.25, pWalkU), 0, lerp(1.55, 0.78, pWalkU)],
      rotY: -1.18,
      expr: crying >= 0 ? "cry" : "shock",
      blink: blinkAt(frame, 5, [F.parentsCry]),
      walkPhase: (st.t * 1.7 + 0.5) % 1,
      walkAmp: pWalkU < 0.9 ? 0.8 : 0,
      lArm: crying >= 0 ? [-1.55, -0.35, -0.55] : [-0.7, -0.2, -0.5],
      rArm: crying >= 0 ? [-1.55, 0.35, -0.55] : [-0.7, 0.2, -0.5],
      cryPhase: crying,
    });

    // Engagement ring sparkle hovering cleanly between Santa & Burglar clasped hands!
    w.ringSparkle.visible = st.ringActive > 0.05;
    if (w.ringSparkle.visible) {
      w.ringSparkle.position.set(-0.22, 1.12 + Math.sin(st.t * 6) * 0.02, -0.34);
      w.ringSparkle.scale.setScalar(0.28 + st.ringActive * 0.72);
      w.ringSparkle.rotation.y = Math.sin(st.t * 2.5) * 0.25;
    }
  } else {
    // --- HONEYMOON JET-SLEIGH FLIGHT ---
    const u = (frame - 690) / 44;
    w.sleighRig.group.position.set(-0.4 + u * 1.8, Math.sin(u * Math.PI * 2) * 0.28 + 0.4, 0);
    w.sleighRig.group.rotation.set(0.04 * Math.sin(st.t * 8), -0.32, 0.14);

    // Pulsing turbo afterburners
    w.sleighRig.flames.forEach((fl, idx) => {
      const s = 0.85 + 0.35 * Math.sin(st.t * 36 + idx * 1.4);
      fl.scale.set(1, s, 1);
    });
    // Trailing floating hearts
    w.sleighRig.hearts.children.forEach((h, idx) => {
      const ph = (st.t * 2.2 + idx / 6) % 1;
      h.position.set(-1.35 - ph * 3.8, 0.95 + Math.sin(ph * Math.PI * 2 + idx) * 0.45, (idx % 2 ? 1 : -1) * (0.35 + ph * 0.6));
      h.scale.setScalar(0.85 - ph * 0.35);
      h.rotation.y = st.t * 2 + idx;
    });
    // Drifting clouds zooming left
    w.clouds.forEach((sp, idx) => {
      sp.position.x -= 0.14 + (idx % 3) * 0.06;
      if (sp.position.x < -18) sp.position.x += 36;
    });

    poseActor(w.actorsFlight.santa, {
      pos: [-0.22, 0.42, -0.32],
      rotY: Math.PI * 0.5,
      expr: "love",
      blink: blinkAt(frame, 12),
      lLeg: [-1.25, 0, 1.0],
      rLeg: [-1.25, 0, 1.0],
      lArm: [-2.4, -0.35, -0.25], // joyful wave!
      rArm: [-1.1, 0.25, -0.45],
      skiMaskOn: true,
    });
    poseActor(w.actorsFlight.burglar, {
      pos: [-0.22, 0.42, 0.32],
      rotY: Math.PI * 0.5,
      expr: "happy",
      blink: blinkAt(frame, 11),
      lLeg: [-1.25, 0, 1.0],
      rLeg: [-1.25, 0, 1.0],
      rArm: [-2.4, 0.35, -0.25], // joyful wave!
      lArm: [-1.1, -0.25, -0.45],
    });
  }

  // True thin-lens bokeh depth of field!
  lens.focus = Math.max(0.4, st.cam.focusDist);
  lens.cInf = st.cam.cInf;
}

export const SantaBurglarShort: React.FC<{ withAudio?: boolean }> = ({
  withAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rigRef = useRef<Rig | null>(null);
  const [assets, setAssets] = useState<GlbLibrary | null>(null);
  const [assetHandle] = useState(() => delayRender("SantaBurglarShort GLB load"));
  const [renderHandle] = useState(() => delayRender("SantaBurglarShort first WebGL draw"));
  const firstDrawRef = useRef(false);

  useEffect(() => {
    let alive = true;
    loadSantaBurglarAssets()
      .then((loaded) => {
        if (!alive) return;
        setAssets(loaded);
        continueRender(assetHandle);
      })
      .catch((err) => {
        console.error("SantaBurglarShort asset load error:", err);
        continueRender(assetHandle);
      });
    return () => {
      alive = false;
    };
  }, [assetHandle]);

  useEffect(() => {
    if (!assets || !canvasRef.current || rigRef.current) return;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#1d2e5c", 18, 62);

    const cam = new THREE.PerspectiveCamera(48, width / height, 0.1, 220);
    cam.layers.enable(NOINK);

    const world = buildSantaBurglarWorld(assets);
    scene.add(world.root);
    tagNoInk(world.root);

    // Exact post-processing chain: InkPass -> LensBlurEffect -> BloomEffect -> ToneMapping (NEUTRAL) -> GradeEffect
    // MSAA 4, HalfFloat buffer, film grain OFF
    const composer = new EffectComposer(renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: 4,
    });
    composer.setSize(width, height);

    const renderPass = new RenderPass(scene, cam);
    const ink = new InkPass(scene, cam);
    const lens = new LensBlurEffect({ maxCoC: 22, nearScale: 1.25 });
    const bloom = makeBloom();
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const grade = new GradeEffect(GRADE_EXT_NIGHT, 1.0);

    composer.addPass(renderPass);
    composer.addPass(ink);
    composer.addPass(new EffectPass(cam, lens));
    composer.addPass(new EffectPass(cam, bloom, tone, grade));

    rigRef.current = {
      renderer,
      scene,
      cam,
      composer,
      ink,
      lens,
      bloom,
      grade,
      world,
      crowbarParent: "burglar",
    };

    return () => {
      ink.dispose();
      lens.dispose();
      composer.dispose();
      renderer.dispose();
      rigRef.current = null;
    };
  }, [assets, width, height]);

  useMemo(() => frame, [frame]);

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig || !assets) return;

    updateDynamicScene(rig, frame);
    rig.renderer.shadowMap.needsUpdate = true;
    rig.composer.render();

    if (!firstDrawRef.current) {
      firstDrawRef.current = true;
      continueRender(renderHandle);
    }
  }, [frame, assets, renderHandle]);

  return (
    <AbsoluteFill style={{ background: "#142048" }}>
      {withAudio && <Audio src={staticFile("santaburglar/mix.wav")} />}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </AbsoluteFill>
  );
};
