import React, { useEffect, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { setCardPixelScale } from "./cast";
import { GradeEffect } from "./grade";
import { InkPass } from "./ink";
import { LensBlur } from "./lensblur";
import { dofAt, cameraAt, flashAt, FPS, TOTAL_FRAMES, xfadeAt } from "./story";
import { ParachuteWorld } from "./world";

export const PARACHUTE_FPS = FPS;
export const PARACHUTE_FRAMES = TOTAL_FRAMES;

interface GpuRig {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  cam: THREE.PerspectiveCamera;
  world: ParachuteWorld;
  ink: InkPass;
  lens: LensBlur;
  bloom: BloomEffect;
  grade: GradeEffect;
  bufCanvas: HTMLCanvasElement;
  bufCtx: CanvasRenderingContext2D;
  w: number;
  h: number;
}

export const ParachuteShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const outRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<GpuRig | null>(null);

  useEffect(() => {
    return () => {
      const rig = rigRef.current;
      if (!rig) return;
      rig.lens.dispose();
      rig.ink.dispose();
      rig.composer.dispose();
      rig.renderer.dispose();
      rigRef.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const out = outRef.current;
    if (!out) return;
    if (out.width !== width || out.height !== height) {
      out.width = width;
      out.height = height;
    }

    let rig = rigRef.current;
    if (!rig || rig.w !== width || rig.h !== height) {
      if (rig) {
        rig.lens.dispose();
        rig.ink.dispose();
        rig.composer.dispose();
        rig.renderer.dispose();
      }

      THREE.ColorManagement.enabled = true;
      const renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const cam = new THREE.PerspectiveCamera(39, width / height, 0.25, 360);
      const world = new ParachuteWorld();
      const ink = new InkPass(world.scene, cam, {
        widthNear: 3.1,
        widthFar: 1.7,
        angleLo: 44,
        angleHi: 62,
        creaseScale: 0.66,
      });
      const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
      const bloom = new BloomEffect({
        luminanceThreshold: 1.42,
        luminanceSmoothing: 0.25,
        intensity: 0.42,
        mipmapBlur: true,
      });
      const toneMap = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
      const grade = new GradeEffect("day");

      const composer = new EffectComposer(renderer, {
        frameBufferType: THREE.HalfFloatType,
        multisampling: 0,
      });
      composer.setSize(width, height);
      composer.addPass(new RenderPass(world.scene, cam));
      composer.addPass(ink);
      composer.addPass(new EffectPass(cam, lens.pre));
      composer.addPass(new EffectPass(cam, lens.main));
      composer.addPass(new EffectPass(cam, bloom, toneMap, grade));

      const bufCanvas = document.createElement("canvas");
      bufCanvas.width = width;
      bufCanvas.height = height;
      const bufCtx = bufCanvas.getContext("2d")!;

      rig = {
        renderer,
        composer,
        cam,
        world,
        ink,
        lens,
        bloom,
        grade,
        bufCanvas,
        bufCtx,
        w: width,
        h: height,
      };
      rigRef.current = rig;
    }

    setCardPixelScale(height);

    const renderSingle = (fIdx: number) => {
      const activeRig = rig!;
      const cp = cameraAt(fIdx);
      activeRig.cam.fov = cp.fov;
      activeRig.cam.aspect = width / height;
      activeRig.cam.position.copy(cp.pos);
      activeRig.cam.lookAt(cp.look);
      if (cp.roll !== 0) activeRig.cam.rotateZ(cp.roll);
      activeRig.cam.updateProjectionMatrix();
      activeRig.cam.updateMatrixWorld();

      const lightMode = activeRig.world.update(fIdx, cp, activeRig.ink);
      activeRig.grade.setMode(lightMode);

      const { focusM, cInf } = dofAt(fIdx, cp);
      activeRig.lens.focus = focusM;
      activeRig.lens.cInf = cInf;

      activeRig.composer.render();
    };

    const outCtx = out.getContext("2d")!;
    const xf = xfadeAt(frame);
    if (!xf) {
      renderSingle(frame);
      outCtx.globalAlpha = 1;
      outCtx.drawImage(rig.renderer.domElement, 0, 0, width, height);
    } else {
      renderSingle(xf.fromF);
      rig.bufCtx.clearRect(0, 0, width, height);
      rig.bufCtx.drawImage(rig.renderer.domElement, 0, 0, width, height);

      renderSingle(xf.toF);
      outCtx.globalAlpha = 1;
      outCtx.drawImage(rig.bufCanvas, 0, 0, width, height);
      outCtx.globalAlpha = xf.mix;
      outCtx.drawImage(rig.renderer.domElement, 0, 0, width, height);
      outCtx.globalAlpha = 1;
    }

    const fl = flashAt(frame);
    if (fl > 0.005) {
      outCtx.fillStyle = `rgba(255,255,255,${fl.toFixed(3)})`;
      outCtx.fillRect(0, 0, width, height);
    }
  }, [frame, width, height]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#141824" }}>
      <canvas
        ref={outRef}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
      {withAudio && <Audio src={staticFile("audio/mix.wav")} />}
    </AbsoluteFill>
  );
};
