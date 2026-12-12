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
import { LoadedAssets, loadSantaAssets, SantaModelId, SantaTexId } from "./assets";
import { buildSantaWorld, WorldHandles } from "./build";
import { CastHandles, createCast, updateCast } from "./cast";
import { GRADE_NIGHT, GRADE_WARM, GRADE_WINTER, GradeEffect } from "./grade";
import { InkPass, noInkFallback, NOINK } from "./ink";
import { LensBlur } from "./lensblur";
import { createSceneLights, SceneLights } from "./lights";
import { makeWinterPaintingTexture } from "./paint";
import { storyAt } from "./story";
import { F, FPS, TOTAL_FRAMES } from "./timing";
import { updateWorld } from "./world";

export { FPS as SANTA_FPS, TOTAL_FRAMES as SANTA_FRAMES };

const MODEL_IDS: SantaModelId[] = [
  "sofa_02",
  "sofa_03",
  "CoffeeTable_01",
  "Shelf_01",
  "book_encyclopedia_set_01",
  "carved_wooden_plate",
  "tea_set_01",
  "wooden_lantern_01",
  "wooden_crate_01",
  "vintage_cabinet_01",
  "ArmChair_01",
  "hanging_picture_frame_01",
  "wooden_bookshelf_worn",
  "throw_pillows_01",
  "modern_ceiling_lamp_01",
  "brass_vase_01",
];

const TEX_IDS: SantaTexId[] = [
  "snow_02",
  "brick_wall_001",
  "stained_pine",
  "wood_table_001",
  "bark_brown_01",
  "ceramic_roof_01",
];

function makeBloom() {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.52,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 5,
    radius: 0.58,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) =>
    setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
}

interface Rig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  cam: THREE.PerspectiveCamera;
  composer: EffectComposer;
  ink: InkPass;
  lens: LensBlur;
  bloom: BloomEffect;
  grade: GradeEffect;
  world: WorldHandles;
  lights: SceneLights;
  cast: CastHandles;
}

export const SantaShort: React.FC<{ withAudio?: boolean }> = ({
  withAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rigRef = useRef<Rig | null>(null);
  const [assets, setAssets] = useState<LoadedAssets | null>(null);
  const [assetHandle] = useState(() => delayRender("SantaShort 3D assets"));
  const [renderHandle] = useState(() => delayRender("SantaShort WebGL first draw"));
  const firstDrawDoneRef = useRef(false);

  useEffect(() => {
    let alive = true;
    const artTex = makeWinterPaintingTexture();
    loadSantaAssets(MODEL_IDS, TEX_IDS, artTex)
      .then((loaded) => {
        if (!alive) return;
        setAssets(loaded);
        continueRender(assetHandle);
      })
      .catch((err) => console.error("SantaShort load error:", err));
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
    scene.fog = new THREE.Fog("#253b73", 18, 65);

    const cam = new THREE.PerspectiveCamera(49, width / height, 0.1, 200);
    cam.layers.enable(NOINK);

    const world = buildSantaWorld(assets);
    scene.add(world.root);
    const lights = createSceneLights(scene);
    const cast = createCast(scene);

    const composer = new EffectComposer(renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: 0,
    });
    composer.setSize(width, height);

    const renderPass = new RenderPass(scene, cam);
    const ink = new InkPass(scene, cam);
    const lens = new LensBlur({ maxCoC: 18, nearScale: 1.2 });
    const bloom = makeBloom();
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const grade = new GradeEffect(GRADE_NIGHT, 1);

    composer.addPass(renderPass);
    composer.addPass(ink);
    composer.addPass(new EffectPass(cam, lens.main));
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
      lights,
      cast,
    };

    return () => {
      ink.dispose();
      lens.dispose();
      composer.dispose();
      renderer.dispose();
      rigRef.current = null;
    };
  }, [assets, width, height]);

  const track = useMemo(() => {
    const story = storyAt(frame);
    const projCam = new THREE.PerspectiveCamera(story.cam.fov, width / height, 0.1, 200);
    projCam.position.set(...story.cam.pos);
    projCam.lookAt(...story.cam.target);
    projCam.updateMatrixWorld();

    const project = (p: [number, number, number]) => {
      const v = new THREE.Vector3(...p).project(projCam);
      return {
        x: (v.x * 0.5 + 0.5) * width,
        y: (-v.y * 0.5 + 0.5) * height,
        inFront: v.z < 1,
      };
    };

    const shock = story.shockEffect !== "none" ? project(story.shockWorldPos) : null;
    const rudolphSnout =
      frame >= F.unpaidReindeer && frame < F.betraySanta
        ? project([story.rudolph.pos[0] - 0.50, story.rudolph.pos[1] + 0.88, story.rudolph.pos[2]])
        : null;
    const flightOn = frame >= F.flyNorthPole - 8 && frame < F.lockDoor - 10;

    return { story, shock, rudolphSnout, flightOn };
  }, [frame, width, height]);

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig || !assets) return;
    const { story } = track;
    const { renderer, scene, cam, composer, world, lights, cast, lens, bloom, grade } = rig;

    cam.position.set(...story.cam.pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(...story.cam.target);
    if (Math.abs(cam.fov - story.cam.fov) > 0.01) {
      cam.fov = story.cam.fov;
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();

    const lightState = updateWorld(frame, world, lights, scene, story);
    updateCast(cast, story, frame, height);
    noInkFallback(world.root);
    noInkFallback(cast.root);

    lens.focus = story.cam.focusDist;
    lens.cInf = story.cam.cInf;
    bloom.intensity = lightState.bloomIntensity;

    if (lightState.tOutdoor > 0.01) {
      grade.blendGrades(
        lightState.tWarm > 0.3 ? GRADE_WARM : GRADE_NIGHT,
        GRADE_WINTER,
        lightState.tOutdoor,
        1.0
      );
    } else {
      grade.blendGrades(GRADE_NIGHT, GRADE_WARM, lightState.tWarm, 1.0);
    }

    renderer.shadowMap.needsUpdate = true;
    composer.render();

    if (!firstDrawDoneRef.current) {
      firstDrawDoneRef.current = true;
      continueRender(renderHandle);
    }
  }, [frame, height, assets, track, renderHandle]);

  const burstT =
    track.story.shockEffect !== "none"
      ? (frame -
          (track.story.shockEffect === "mistake"
            ? F.mistakeCut
            : track.story.shockEffect === "lightsOn"
              ? F.flipLights + 1
              : track.story.shockEffect === "betray"
                ? F.betraySanta
                : F.padlockSnap - 1)) /
        14
      : -1;

  return (
    <AbsoluteFill style={{ background: "#1d3264" }}>
      {withAudio && <Audio src={staticFile("santa/mix.wav")} />}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {track.shock && track.shock.inFront && burstT >= 0 && burstT <= 1 && (
          <g
            transform={`translate(${track.shock.x}, ${track.shock.y})`}
            opacity={Math.max(0, (1 - burstT) * 0.9)}
          >
            {[-125, -55, 55, 125].map((deg, idx) => {
              const a = ((deg - 90) * Math.PI) / 180;
              const r0 = 120 + burstT * 45;
              const r1 = 155 + burstT * 70;
              return (
                <line
                  key={idx}
                  x1={Math.cos(a) * r0}
                  y1={Math.sin(a) * r0}
                  x2={Math.cos(a) * r1}
                  y2={Math.sin(a) * r1}
                  stroke={
                    track.story.shockEffect === "lightsOn"
                      ? "#ffe888"
                      : track.story.shockEffect === "betray"
                        ? "#ff4a60"
                        : "#fff3d0"
                  }
                  strokeWidth={9 * (1 - burstT * 0.5)}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}

        {track.rudolphSnout && track.rudolphSnout.inFront && (
          <g opacity={0.45}>
            {[0, 1, 2].map((i) => {
              const p = (frame * 0.06 + i * 0.33) % 1;
              return (
                <circle
                  key={i}
                  cx={track.rudolphSnout!.x - p * 85}
                  cy={track.rudolphSnout!.y - p * 40 + Math.sin(p * 6) * 7}
                  r={12 + p * 22}
                  fill="#e4f0ff"
                  opacity={(1 - p) * 0.5}
                />
              );
            })}
          </g>
        )}

        {track.flightOn && (
          <g opacity={0.42}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const y = (i * 310 + frame * 24) % height;
              const x = i % 2 === 0 ? 32 : width - 108;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={x + 64}
                  y2={y + 22}
                  stroke="#ddf0ff"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
