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
import { blinkAt, poseActor } from "../../lib/actor3d";
import { ImpactFrameOverlay, SpeedLinesOverlay } from "../../lib/animeVfx";
import { GlbLibrary, loadToeTableAssets } from "./assets";
import {
  GRADE_MIDNIGHT_EXT,
  GRADE_MIDNIGHT_INT,
  GRADE_POWER_CYAN,
  GRADE_POWER_GOLD,
  GradeEffect,
} from "./grade";
import { InkPass } from "./ink";
import { LensBlurEffect } from "./lensblur";
import { TONE } from "./shade";
import { storyAt } from "./story";
import { F, FPS, TOTAL_FRAMES } from "./timing";
import { buildToeTableWorld, WorldHandles } from "./world";

export { FPS as TOETABLE_FPS, TOTAL_FRAMES as TOETABLE_FRAMES };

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
  mugParent: "scene" | "hand";
}

function makeBloom() {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.56,
    luminanceThreshold: 1.0, // ONLY HDR anime energy, goggle flare, & lamps bloom — NEVER white faces!
    luminanceSmoothing: 0.16,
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

const SWAP_FRAMES = [
  F.clippedToe - 2,
  F.normalPeople,
  F.setCoffee,
  F.noApology,
  F.goggleGleam - 2,
  F.auraBurst,
  F.smokeCleared,
  F.tableUnscratched - 2,
  F.nowPersonal,
  F.jumpedRoof,
  F.houseGone,
  F.craterTable - 2,
  F.toeThwack - 2,
  F.soTellMe,
];

function updateSceneSync(rig: Rig, frame: number): void {
  const st = storyAt(frame);
  const w = rig.world;
  const { scene, cam, ink, lens, bloom, grade } = rig;

  // 1. Zone isolation (zero distant prop clipping!)
  w.zoneLiving.visible = st.zone === "living";
  w.zoneStreet.visible = st.zone === "street";
  w.zoneCrater.visible = st.zone === "crater";

  // 2. Bold crisp BLACK borders everywhere (0.50 indoors / 0.90 outdoors!)
  ink.setConcaveGain(st.zone === "living" ? 0.50 : 0.90);

  // 3. Camera (strictly synchronous matrix updates every frame!)
  cam.position.set(...st.cam.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...st.cam.look);
  if (Math.abs(st.cam.roll) > 1e-4) cam.rotateZ(st.cam.roll);
  if (Math.abs(cam.fov - st.cam.fov) > 0.01) {
    cam.fov = st.cam.fov;
  }
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);

  // 4. Signature lighting contrast: Cozy Midnight Diorama vs Blazing Anime Energy!
  if (st.zone === "living") {
    scene.fog = new THREE.Fog("#17203f", 12, 34);
    w.skyMat.uniforms.cTop.value.set("#07102c");
    w.skyMat.uniforms.cMid.value.set("#142556");
    w.skyMat.uniforms.cHor.value.set("#283d72");
    w.keyLight.color.set(st.mood === "gold" ? "#ffda82" : st.mood === "cyan" ? "#8be8ff" : "#8fb4ff");
    w.keyLight.intensity = st.mood === "midnight" ? 1.55 : 2.15;
    w.keyLight.position.set(-4.5, 6.2, 5.2);
    w.hemiLight.color.set(st.mood === "gold" ? "#ffd27a" : st.mood === "cyan" ? "#66d4ff" : "#4b6eb8");
    w.hemiLight.groundColor.set("#211a34");
    w.hemiLight.intensity = st.mood === "midnight" ? 0.62 : 0.85;
    w.lampWarmLight.intensity = 17;
    w.clockRedLight.intensity = 6.0;
    w.fireEmberLight.intensity = 10 + Math.sin(st.t * 14) * 2.5;
    w.streetLightL.intensity = 0;
    w.streetLightR.intensity = 0;
    w.craterSpotLight.intensity = 0;
    w.moonMesh.visible = false;

    if (st.mood === "gold") {
      TONE.uLitCol.value.set(1.52, 1.32, 0.86);
      TONE.uShadeCol.value.set(0.32, 0.25, 0.44);
      TONE.uShadeLift.value.set(0.06, 0.04, 0.07);
      grade.setGrade(GRADE_POWER_GOLD, 1.0);
    } else if (st.mood === "cyan") {
      // Moody Demon Slayer deep crimson-indigo fight contrast so cyan + crimson ribbons EXPLODE!
      TONE.uLitCol.value.set(1.22, 0.85, 1.38);
      TONE.uShadeCol.value.set(0.18, 0.14, 0.36);
      TONE.uShadeLift.value.set(0.05, 0.02, 0.08);
      grade.setGrade(GRADE_POWER_CYAN, 1.0);
    } else {
      TONE.uLitCol.value.set(1.12, 1.18, 1.44);
      TONE.uShadeCol.value.set(0.24, 0.27, 0.54);
      TONE.uShadeLift.value.set(0.04, 0.05, 0.11);
      grade.setGrade(GRADE_MIDNIGHT_INT, 1.0);
    }
    bloom.intensity = st.mood === "midnight" ? 0.44 : 0.36;
  } else if (st.zone === "street") {
    scene.fog = new THREE.Fog("#192a58", 22, 74);
    w.skyMat.uniforms.cTop.value.set("#060e2a");
    w.skyMat.uniforms.cMid.value.set("#11214e");
    w.skyMat.uniforms.cHor.value.set("#263d76");
    w.keyLight.color.set(st.mood === "cyan" ? "#88e6ff" : "#a8c6ff");
    w.keyLight.intensity = 2.0;
    w.keyLight.position.set(-9, 14, 11);
    w.hemiLight.color.set("#5c84d6");
    w.hemiLight.groundColor.set("#202442");
    w.hemiLight.intensity = 0.78;
    w.lampWarmLight.intensity = 0;
    w.clockRedLight.intensity = 0;
    w.fireEmberLight.intensity = 0;
    w.streetLightL.intensity = 22;
    w.streetLightR.intensity = 22;
    w.craterSpotLight.intensity = 0;
    w.moonMesh.visible = true;
    TONE.uLitCol.value.set(1.15, 1.28, 1.54);
    TONE.uShadeCol.value.set(0.24, 0.30, 0.58);
    TONE.uShadeLift.value.set(0.04, 0.06, 0.12);
    grade.setGrade(st.mood === "cyan" ? GRADE_POWER_CYAN : GRADE_MIDNIGHT_EXT, 1.0);
    bloom.intensity = 0.48;
  } else {
    // Crater aftermath — moody moonlit night spotlight on the untouched coffee table!
    scene.fog = new THREE.Fog("#192a58", 22, 74);
    w.skyMat.uniforms.cTop.value.set("#060e2a");
    w.skyMat.uniforms.cMid.value.set("#122352");
    w.skyMat.uniforms.cHor.value.set("#28407a");
    w.keyLight.color.set("#bfd8ff");
    w.keyLight.intensity = 1.9;
    w.keyLight.position.set(-8, 13, 9);
    w.hemiLight.color.set("#6286d2");
    w.hemiLight.groundColor.set("#242038");
    w.hemiLight.intensity = 0.72;
    w.lampWarmLight.intensity = 0;
    w.clockRedLight.intensity = 0;
    w.fireEmberLight.intensity = 0;
    w.streetLightL.intensity = 18;
    w.streetLightR.intensity = 18;
    w.craterSpotLight.intensity = 24;
    w.moonMesh.visible = true;
    TONE.uLitCol.value.set(1.22, 1.28, 1.48);
    TONE.uShadeCol.value.set(0.24, 0.28, 0.52);
    TONE.uShadeLift.value.set(0.04, 0.05, 0.11);
    grade.setGrade(GRADE_MIDNIGHT_EXT, 1.0);
    bloom.intensity = 0.42;
  }

  // 5. Thin-lens bokeh DOF
  lens.focus = st.dofFocus;
  lens.cInf = st.dofCInf;

  // 6. Pose Yogi + attached yellow mug + brass goggles!
  poseActor(w.yogi, {
    visible: true,
    pos: st.yogiPos,
    rotY: st.yogiRotY,
    expr: st.yogiExpr,
    blink: blinkAt(frame, 17, SWAP_FRAMES),
    walkAmp: st.yogiWalkAmp,
    walkPhase: st.yogiWalkPhase,
    bodyLeanX: st.yogiLeanX,
    bodyLeanZ: st.yogiLeanZ,
    squashY: st.yogiSquashY,
    headPitch: st.yogiHeadPitch,
    headYaw: st.yogiHeadYaw,
    lArm: st.yogiLArm,
    rArm: st.yogiRArm,
    lLeg: st.yogiLLeg,
    rLeg: st.yogiRLeg,
    gogglesDown: st.gogglesDown,
    gogglesFlare: st.gogglesFlare,
    gogglesColor: st.gogglesColor,
    sweatPhase: st.yogiSweat,
  });

  // Parent indestructible yellow coffee mug directly to Yogi's right hand bone OR flush on side table/pedestal!
  if (st.mugPlacement === "hand") {
    if (rig.mugParent !== "hand") {
      rig.mugParent = "hand";
      w.mug.group.parent?.remove(w.mug.group);
      w.yogi.rightHand.add(w.mug.group);
    }
    w.mug.group.position.set(0, -0.04, 0.09);
    // Keep mug upright countering arm pitch so ZERO coffee spills!
    w.mug.group.rotation.set(0.65, 0, 0);
  } else {
    if (rig.mugParent !== "scene") {
      rig.mugParent = "scene";
      w.mug.group.parent?.remove(w.mug.group);
      scene.add(w.mug.group);
    }
    const target = st.mugPlacement === "craterPedestal" ? w.mugCraterPedestal : w.mugSideTablePos;
    w.mug.group.position.copy(target);
    w.mug.group.rotation.set(0, 0.5, 0);
  }
  w.mug.updateSteam(frame / FPS);

  // 7. Anime VFX (synchronous from frame!)
  w.aura.group.position.set(st.yogiPos[0], st.yogiPos[1], st.yogiPos[2]);
  w.aura.update(frame / FPS, st.auraIntensity, st.auraColor);

  w.floorDebris.update(frame / FPS, st.debrisLift);

  // Levitate sofa throw pillows when Yogi powers up!
  w.throwPillows.forEach((pil, i) => {
    const bp = pil.userData.basePos as THREE.Vector3;
    const br = pil.userData.baseRot as THREE.Euler;
    const lev = st.debrisLift;
    pil.position.set(
      bp.x + Math.sin(frame * 0.08 + i) * 0.08 * lev,
      bp.y + (0.45 + 0.16 * Math.sin(frame * 0.12 + i * 2.1)) * lev,
      bp.z + Math.cos(frame * 0.09 + i) * 0.06 * lev
    );
    pil.rotation.set(br.x + lev * 0.35 * Math.sin(frame * 0.07 + i), br.y + lev * frame * 0.025, br.z);
  });

  w.goggleGlint.visible = st.glintScale > 0.02;
  if (w.goggleGlint.visible) {
    w.goggleGlint.scale.setScalar(st.glintScale * 0.42);
  }

  w.afterimages.forEach((cl, idx) => {
    cl.visible = st.afterimageAmt > 0.02;
    if (cl.visible) {
      const trailF = Math.max(0, frame - (idx + 1) * 4);
      const pts: [number, number, number][] = [
        [-1.05, 0, 0.25],
        [0.95, 0, 0.15],
        [-0.35, 0.15, -0.58],
      ];
      const p = pts[(idx + Math.floor(trailF / 3)) % pts.length];
      cl.position.set(p[0], p[1], p[2]);
      cl.rotation.y = Math.atan2(-p[0], 0.35 - p[2]);
    }
  });

  w.barrage.update(frame / FPS, st.barrageAmt);
  w.sword.update(frame / FPS, st.swordCharge);

  // Living room embers flicker
  w.fireEmbers.children.forEach((fl, i) => {
    fl.scale.set(1, 0.78 + 0.28 * Math.sin(st.t * 15 + i * 1.7), 1);
  });

  // Living room smoke cloud
  w.smokePuffs.visible = st.smokeAmt > 0.02;
  if (w.smokePuffs.visible) {
    w.smokePuffs.children.forEach((s, i) => {
      const m = s as THREE.Mesh;
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = st.smokeAmt * 0.74;
      const sc = 0.8 + (1 - st.smokeAmt) * 0.65;
      m.scale.setScalar(sc);
      m.position.y = 0.22 + (i % 3) * 0.28 + (1 - st.smokeAmt) * 0.45;
    });
  }

  // Hero house intact <-> sliced by JJK curved anime slash burst!
  w.houseIntact.visible = !st.houseSliced;
  w.houseSplitGroup.visible = st.houseSliced;
  if (st.houseSliced) {
    const sp = st.houseSplitAmt;
    w.houseHalfL.position.set(-sp * 1.45, 0, 0);
    w.houseHalfL.rotation.z = sp * 0.11;
    w.houseHalfR.position.set(sp * 1.45, 0, 0);
    w.houseHalfR.rotation.z = -sp * 0.11;
    w.slashBurst.update(frame / FPS, sp);
  } else {
    w.slashBurst.update(frame / FPS, 0);
  }

  // Exploding block windows!
  w.windowShards.visible = st.windowBlastAmt > 0.01;
  if (w.windowShards.visible) {
    const u = st.windowBlastAmt;
    w.windowShards.children.forEach((c, i) => {
      const orig = c.userData.origin as THREE.Vector3;
      const vel = c.userData.vel as THREE.Vector3;
      if (c.userData.isFlash) {
        c.position.set(orig.x, orig.y + vel.y * u, orig.z + vel.z * u);
        c.scale.setScalar(0.65 + (1 - u) * 0.75);
        ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.max(0.0, (1 - u) * 0.55);
      } else {
        c.position.set(
          orig.x + vel.x * u * 0.9,
          Math.max(0.05, orig.y + vel.y * u * 0.6 - 4.2 * u * u),
          orig.z + vel.z * u * 1.1
        );
        c.rotation.set(u * 8 + i, u * 6, i * 0.7);
      }
    });
  }

  // Subtle rising smoke wisps in crater
  w.craterSmoke.children.forEach((c, i) => {
    const u = ((frame / FPS) * 0.35 + i / w.craterSmoke.children.length) % 1;
    c.position.set(
      (c.userData.baseX as number) + Math.sin(u * Math.PI * 2 + i) * 0.25,
      0.15 + u * 2.4,
      (c.userData.baseZ as number)
    );
    c.scale.setScalar(0.6 + u * 1.15);
    ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(u * Math.PI) * 0.20;
  });

  // Toe clip comic star spark!
  w.toeImpactStars.visible = st.toeStarAmt > 0.02;
  if (w.toeImpactStars.visible) {
    w.toeImpactStars.position.set(st.zone === "crater" ? 0.0 : -0.62, 0.28, st.zone === "crater" ? 0.72 : 0.62);
    w.toeImpactStars.scale.setScalar(0.24 + st.toeStarAmt * 0.36);
  }
}

export const ToeTableShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rigRef = useRef<Rig | null>(null);
  const [assets, setAssets] = useState<GlbLibrary | null>(null);
  const [ready, setReady] = useState(false);

  const st = useMemo(() => storyAt(frame), [frame]);

  // 1. Load every GLB via Remotion staticFile + delayRender/continueRender
  useEffect(() => {
    let alive = true;
    const h = delayRender("Loading ToeTableShort GLB assets");
    loadToeTableAssets()
      .then((lib) => {
        if (alive) setAssets(lib);
        continueRender(h);
      })
      .catch((err) => {
        console.error("[ToeTableShort] Asset load failed:", err);
        continueRender(h);
      });
    return () => {
      alive = false;
    };
  }, []);

  // 2. Build Three.js renderer + world + exact composer order!
  useEffect(() => {
    if (!assets || !canvasRef.current) return;
    const canvas = canvasRef.current;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true, // Required for crisp Remotion screenshot readback!
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(44, width / height, 0.1, 180);

    const world = buildToeTableWorld(scene, assets);

    // Exact composer order:
    //   InkPass -> LensBlurEffect -> BloomEffect -> ToneMappingEffect (NEUTRAL) -> GradeEffect (grain OFF)
    const composer = new EffectComposer(renderer, {
      multisampling: 4,
      frameBufferType: THREE.HalfFloatType,
    });
    const ink = new InkPass(scene, cam, {
      color: "#040406",
      widthNear: 4.5,
      widthFar: 3.1,
      creaseScale: 0.88,
      angleLo: 36,
      angleHi: 52,
      concaveGain: 0.50,
    });
    const lens = new LensBlurEffect({ maxCoC: 22, nearScale: 1.25 });
    const bloom = makeBloom();
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const grade = new GradeEffect(GRADE_MIDNIGHT_INT, 1.0);

    composer.addPass(new RenderPass(scene, cam));
    composer.addPass(ink);
    composer.addPass(new EffectPass(cam, lens));
    composer.addPass(new EffectPass(cam, bloom, tone, grade));

    const rig: Rig = {
      renderer,
      scene,
      cam,
      composer,
      ink,
      lens,
      bloom,
      grade,
      world,
      mugParent: "scene",
    };
    rigRef.current = rig;
    updateSceneSync(rig, frame);
    composer.render();
    setReady(true);

    return () => {
      ink.dispose();
      composer.dispose();
      renderer.dispose();
      rigRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, width, height]);

  // 3. Synchronously update & render on EVERY frame change (zero useFrame delta drift!)
  useEffect(() => {
    const rig = rigRef.current;
    if (!rig || !ready) return;
    updateSceneSync(rig, frame);
    rig.composer.render();
  }, [frame, ready]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a1026" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
      <SpeedLinesOverlay
        active={st.speedLines}
        frame={frame}
        color={st.mood === "gold" ? "#ffe98c" : "#ffffff"}
      />
      <ImpactFrameOverlay mode={st.impactMode} frame={frame} />
      {withAudio && <Audio src={staticFile("toetable/mix.wav")} />}
    </AbsoluteFill>
  );
};
