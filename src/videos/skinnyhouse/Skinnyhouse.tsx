import React, { useEffect, useRef, useState } from "react";
import { Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADE_DAY2, gradeFor } from "./grade";
import { SHOTS, layersAt, dofAt, FLASH_AT } from "./story";

type Pipeline = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  cam: THREE.PerspectiveCamera;
  world: World;
  composer: EffectComposer;
  blur: LensBlur;
  gradeFx: GradeEffect;
};

export const Skinnyhouse: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const outCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pipeRef = useRef<Pipeline | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handle = delayRender("SkinnyHouse-init");
    let cancelled = false;

    (async () => {
      try {
        const kit = await loadKit();
        if (cancelled) return;

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(40, width / height, 0.2, 1500);
        const world = new World(kit);
        scene.add(world.root);

        const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
        composer.setSize(width, height);
        const renderPass = new RenderPass(scene, cam);
        const inkPass = new InkPass(scene, cam);
        const blur = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
        const bloom = new BloomEffect({ luminanceThreshold: 1.05, intensity: 0.35, mipmapBlur: true });
        const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
        const gradeFx = new GradeEffect(GRADE_DAY2, 1);
        const preBlurPass = new EffectPass(cam, blur.pre);
        const fxPass = new EffectPass(cam, blur.main, bloom, tone, gradeFx);

        composer.addPass(renderPass);
        composer.addPass(inkPass);
        composer.addPass(preBlurPass);
        composer.addPass(fxPass);

        pipeRef.current = { renderer, scene, cam, world, composer, blur, gradeFx };
        setReady(true);
      } finally {
        continueRender(handle);
      }
    })();

    return () => {
      cancelled = true;
      const p = pipeRef.current;
      if (p) {
        p.blur.dispose();
        p.composer.dispose();
        p.renderer.dispose();
        pipeRef.current = null;
      }
    };
  }, [width, height]);

  useEffect(() => {
    const p = pipeRef.current;
    const out = outCanvasRef.current;
    if (!ready || !p || !out) return;

    const handle = delayRender(`SkinnyHouse-frame-${frame}`);
    try {
      const ctx = out.getContext("2d");
      if (!ctx) return;

      const layers = layersAt(frame);
      const dof = dofAt(frame);

      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        const shotDef = SHOTS[layer.id - 1];
        const focusPt = p.world.update(layer.id, frame, p.cam, p.scene);
        noInkFallback(p.world.root);

        p.blur.focus = p.cam.position.distanceTo(focusPt);
        p.blur.cInf = dof.cInf;
        gradeFor(p.gradeFx, shotDef.light);

        p.composer.render();

        ctx.save();
        ctx.globalAlpha = i === 0 ? 1 : layer.alpha;
        ctx.drawImage(p.renderer.domElement, 0, 0, width, height);
        ctx.restore();
      }

      // White flash cut after hook (Shot 1 -> Shot 2)
      const flashDist = Math.abs(frame - FLASH_AT);
      if (flashDist <= 3) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 252, 245, ${((4 - flashDist) / 4) * 0.92})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    } finally {
      continueRender(handle);
    }
  }, [ready, frame, width, height]);

  return (
    <div style={{ width, height, backgroundColor: "#000", position: "relative" }}>
      <canvas ref={outCanvasRef} width={width} height={height} style={{ width: "100%", height: "100%", display: "block" }} />
      <Audio src={staticFile("skinnyhouse/mix.wav")} />
    </div>
  );
};
