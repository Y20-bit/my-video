import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./ink";
import { LensBlurEffect } from "./lensblur";
import { GradeEffect, GRADE_DAY2 as GRADE_DAY, GRADE_GOLDEN2 as GRADE_GOLDEN } from "./grade";
import { FLASH_AT, XFADE, dofAt, shotAt } from "./story";
import { WindowWorld } from "./world";

const fwd = new THREE.Vector3();
const fpt = new THREE.Vector3();

type Pipeline = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  cam: THREE.PerspectiveCamera;
  world: WindowWorld;
  composer: EffectComposer;
  ink: InkPass;
  lens: LensBlurEffect;
  grade: GradeEffect;
  fxPass: EffectPass;
  lastNear: number;
};

function createPipeline(width: number, height: number): Pipeline {
  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, width / height, 0.05, 420);
  const world = new WindowWorld(scene);

  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
  const renderPass = new RenderPass(scene, cam);
  const ink = new InkPass(scene, cam, {
    color: "#030303",
    widthNear: 5.1,
    widthFar: 3.3,
    distNear: 6,
    distFar: 90,
    creaseScale: 0.8,
    angleLo: 35,
    angleHi: 55,
  });
  const lens = new LensBlurEffect({ maxCoC: 24, nearScale: 1.2 });
  const bloom = new BloomEffect({
    intensity: 0.5,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
  const grade = new GradeEffect(GRADE_DAY, 1.0);
  const fxPass = new EffectPass(cam, lens, bloom, tone, grade);

  composer.addPass(renderPass);
  composer.addPass(ink);
  composer.addPass(fxPass);
  composer.setSize(width, height);

  return { renderer, scene, cam, world, composer, ink, lens, grade, fxPass, lastNear: cam.near };
}

const flashOpacityAt = (f: number) => {
  for (const tf of FLASH_AT) {
    const dt = f - tf;
    if (dt >= 0 && dt < 3) return (1 - dt / 3) * 0.88;
  }
  return 0;
};

const xfadeDipAt = (f: number) => {
  for (const x of XFADE) {
    const half = x.dur / 2;
    const dist = Math.abs(f - x.f);
    if (dist < half) return (1 - dist / half) * 0.65;
  }
  return 0;
};

export const WindowShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const outCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pipeRef = useRef<Pipeline | null>(null);

  useEffect(() => {
    return () => {
      const p = pipeRef.current;
      if (p) {
        p.world.dispose();
        p.composer.dispose();
        p.renderer.dispose();
        pipeRef.current = null;
      }
    };
  }, [width, height]);

  useEffect(() => {
    const out = outCanvasRef.current;
    if (!out) return;

    const handle = delayRender(`WindowShort-frame-${frame}`);
    try {
      if (!pipeRef.current) {
        pipeRef.current = createPipeline(width, height);
      }
      const p = pipeRef.current;
      const target = p.world.update(frame, p.cam, p.scene);
      noInkFallback(p.world.root);

      if (p.lastNear !== p.cam.near) {
        p.fxPass.mainCamera = p.cam;
        p.lastNear = p.cam.near;
      }

      const sh = shotAt(frame);
      const scale = height / 1920;

      p.ink.set({
        widthNear: 5.1 * scale,
        widthFar: 3.3 * scale,
        concaveGain: sh.mode === "cabin" ? 0.0 : 0.7,
      });

      const d = dofAt(frame);
      p.cam.getWorldDirection(fwd);
      if (d.focus) fpt.set(...d.focus(frame)); else fpt.copy(target);
      p.lens.focus = Math.max(0.12, fpt.sub(p.cam.position).dot(fwd));
      p.lens.cInf = d.cInf * scale;

      if (sh.light === "golden") {
        p.grade.set(GRADE_GOLDEN);
        p.grade.amount = 0.8;
      } else if (sh.light === "cutaway") {
        p.grade.set(GRADE_DAY);
        p.grade.amount = 0.45;
      } else {
        p.grade.set(GRADE_DAY);
        p.grade.amount = 1.0;
      }

      p.composer.render();

      const ctx = out.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(p.renderer.domElement, 0, 0, width, height);
      }
    } finally {
      continueRender(handle);
    }
  }, [frame, width, height]);

  const flash = flashOpacityAt(frame);
  const dip = xfadeDipAt(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: "#192542" }}>
      <canvas ref={outCanvasRef} width={width} height={height} style={{ width: "100%", height: "100%", display: "block" }} />
      {dip > 0.01 && <AbsoluteFill style={{ backgroundColor: "#0e1322", opacity: dip, pointerEvents: "none" }} />}
      {flash > 0.01 && <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: flash, pointerEvents: "none" }} />}
      {withAudio && <Audio src={staticFile("window/mix.wav")} />}
    </AbsoluteFill>
  );
};
