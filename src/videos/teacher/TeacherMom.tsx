import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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
import { InkPass, NOINK } from "./ink";
import { LensBlur } from "./lensblur";
import { BEATS, cameraAt, clamp01, dofAt, FPS, smootherstep, TOTAL_FRAMES } from "./story";
import { TeacherWorld, TrackingAnchors } from "./world";

export const TEACHER_FPS = FPS;
export const TEACHER_FRAMES = TOTAL_FRAMES;

interface TrackPt {
  x: number;
  y: number;
  visible: boolean;
}

interface ProjectedFrame {
  heroHead: TrackPt;
  teacherHead: TrackPt;
  bullyHead: TrackPt;
  mugRim: TrackPt;
  keysPos: TrackPt;
  carRear: TrackPt;
}

interface GpuRig {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  cam: THREE.PerspectiveCamera;
  world: TeacherWorld;
  ink: InkPass;
  lens: LensBlur;
  bloom: BloomEffect;
  grade: GradeEffect;
  w: number;
  h: number;
}

function projectPoint(p: THREE.Vector3, cam: THREE.PerspectiveCamera, w: number, h: number): TrackPt {
  const v = p.clone().project(cam);
  const visible = v.z >= -1 && v.z <= 1;
  return {
    x: (v.x * 0.5 + 0.5) * w,
    y: (-v.y * 0.5 + 0.5) * h,
    visible,
  };
}

function projectAll(anchors: TrackingAnchors, cam: THREE.PerspectiveCamera, w: number, h: number): ProjectedFrame {
  return {
    heroHead: projectPoint(anchors.heroHead, cam, w, h),
    teacherHead: projectPoint(anchors.teacherHead, cam, w, h),
    bullyHead: projectPoint(anchors.bullyHead, cam, w, h),
    mugRim: projectPoint(anchors.mugRim, cam, w, h),
    keysPos: projectPoint(anchors.keysPos, cam, w, h),
    carRear: projectPoint(anchors.carRear, cam, w, h),
  };
}

/** Pure non-text comic shockwave burst tracked to a 3D anchor */
const ShockRingFx: React.FC<{ pt: TrackPt; frame: number; triggerF: number; dur?: number; color?: string; s: number }> = ({
  pt,
  frame,
  triggerF,
  dur = 14,
  color = "#ffdf48",
  s,
}) => {
  const dt = frame - triggerF;
  if (dt < 0 || dt > dur || !pt.visible) return null;
  const u = clamp01(dt / dur);
  const rad = (28 + u * 165) * s;
  const op = 1 - u * u;
  const rays = 10;
  return (
    <g opacity={op}>
      <circle cx={pt.x} cy={pt.y} r={rad} fill="none" stroke="#241726" strokeWidth={8 * s} />
      <circle cx={pt.x} cy={pt.y} r={rad} fill="none" stroke={color} strokeWidth={4.2 * s} />
      {Array.from({ length: rays }).map((_, idx) => {
        const a = (idx / rays) * Math.PI * 2 + u * 0.25;
        const r0 = rad * 0.85;
        const r1 = rad * 1.25;
        return (
          <line
            key={idx}
            x1={pt.x + Math.cos(a) * r0}
            y1={pt.y + Math.sin(a) * r0}
            x2={pt.x + Math.cos(a) * r1}
            y2={pt.y + Math.sin(a) * r1}
            stroke={color}
            strokeWidth={5 * s}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export const TeacherMomShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const outRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<GpuRig | null>(null);
  const [tracked, setTracked] = useState<ProjectedFrame | null>(null);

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

      const cam = new THREE.PerspectiveCamera(40, width / height, 0.18, 320);
      cam.layers.enable(1);
      cam.layers.enable(2);
      cam.layers.enable(NOINK);
      const world = new TeacherWorld();
      const ink = new InkPass(world.scene, cam, {
        widthNear: 4.7,
        widthFar: 2.9,
        distNear: 3.0,
        distFar: 55.0,
        angleLo: 28,
        angleHi: 46,
        creaseScale: 0.88,
        concaveGain: 0.52,
      });
      const lens = new LensBlur({ maxCoC: 22, nearScale: 1.15 });
      const bloom = new BloomEffect({
        luminanceThreshold: 1.06,
        luminanceSmoothing: 0.22,
        intensity: 0.46,
        mipmapBlur: true,
      });
      const toneMap = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
      const grade = new GradeEffect("classroom");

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

      rig = { renderer, composer, cam, world, ink, lens, bloom, grade, w: width, h: height };
      rigRef.current = rig;
    }

    setCardPixelScale(height);

    const cp = cameraAt(frame);
    rig.cam.fov = cp.fov;
    rig.cam.aspect = width / height;
    rig.cam.position.copy(cp.pos);
    rig.cam.lookAt(cp.look);
    if (cp.roll !== 0) rig.cam.rotateZ(cp.roll);
    rig.cam.updateProjectionMatrix();
    rig.cam.updateMatrixWorld();

    const lightMode = rig.world.update(frame, cp);
    rig.grade.setMode(lightMode);

    const { focusM, cInf } = dofAt(frame, cp);
    rig.lens.focus = focusM;
    rig.lens.cInf = cInf;

    rig.composer.render();

    const outCtx = out.getContext("2d")!;
    outCtx.globalAlpha = 1;
    outCtx.drawImage(rig.renderer.domElement, 0, 0, width, height);

    setTracked(projectAll(rig.world.getTrackingAnchors(frame), rig.cam, width, height));
  }, [frame, width, height]);

  const s = height / 1920;
  // Comic radial speed lines during sprint & car peel-out (ZERO text!)
  const speedAmt =
    frame >= BEATS.sprintLot
      ? smootherstep(BEATS.sprintLot, BEATS.sprintLot + 8, frame) * (1 - 0.35 * smootherstep(BEATS.driveHome + 6, BEATS.driveHome + 24, frame))
      : 0;

  // Coffee sip sound-wave ripple arcs
  const sipDt = frame - BEATS.sipSlurp;
  const showSipWaves = sipDt >= 0 && sipDt <= 18 && tracked?.mugRim.visible;

  // Key snatch motion-tracked golden sparkle burst
  const keyDt = frame - BEATS.keysGrab;
  const showKeySpark = keyDt >= -2 && keyDt <= 14 && tracked?.keysPos.visible;

  return (
    <AbsoluteFill style={{ backgroundColor: "#141824" }}>
      <canvas ref={outRef} style={{ width: "100%", height: "100%", display: "block" }} />

      {tracked ? (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Motion-tracked shockwave rings on key comedic punch words (ZERO text!) */}
          <ShockRingFx pt={tracked.heroHead} frame={frame} triggerF={BEATS.teacherMomWord} dur={14} color="#ff85b3" s={s} />
          <ShockRingFx pt={tracked.heroHead} frame={frame} triggerF={BEATS.diesHit} dur={16} color="#ff5268" s={s} />
          <ShockRingFx pt={tracked.bullyHead} frame={frame} triggerF={BEATS.hitFreeze} dur={16} color="#ffd84d" s={s} />
          <ShockRingFx pt={tracked.teacherHead} frame={frame} triggerF={BEATS.divorceHit} dur={18} color="#ff5252" s={s} />
          <ShockRingFx pt={tracked.keysPos} frame={frame} triggerF={BEATS.keysGrab} dur={14} color="#ffd84d" s={s} />

          {/* Coffee sip acoustic ripple rings locked to mug rim */}
          {showSipWaves
            ? [0, 1, 2].map((idx) => {
                const u = clamp01((sipDt - idx * 3) / 14);
                if (u <= 0 || u >= 1) return null;
                return (
                  <circle
                    key={idx}
                    cx={tracked.mugRim.x}
                    cy={tracked.mugRim.y}
                    r={(24 + u * 110) * s}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={4.2 * s}
                    strokeDasharray={`${14 * s} ${10 * s}`}
                    opacity={(1 - u) * 0.9}
                  />
                );
              })
            : null}

          {/* Snatched keys golden starburst trail */}
          {showKeySpark ? (
            <g opacity={1 - clamp01(keyDt / 14)}>
              <circle
                cx={tracked.keysPos.x}
                cy={tracked.keysPos.y}
                r={(18 + Math.max(0, keyDt) * 6) * s}
                fill="#ffe554"
                fillOpacity={0.35}
                stroke="#ffd030"
                strokeWidth={4 * s}
              />
            </g>
          ) : null}

          {/* Comic perimeter radial speed lines for sprint & car peel-out */}
          {speedAmt > 0.02 ? (
            <g opacity={speedAmt * 0.68}>
              {Array.from({ length: 18 }).map((_, idx) => {
                const a = (idx / 18) * Math.PI * 2 + (frame % 4) * 0.08;
                const cx = width * 0.5;
                const cy = height * 0.5;
                const r0 = Math.min(width, height) * (0.48 + ((idx * 17) % 5) * 0.05);
                const r1 = Math.hypot(width, height) * 0.72;
                return (
                  <line
                    key={idx}
                    x1={cx + Math.cos(a) * r0}
                    y1={cy + Math.sin(a) * r0}
                    x2={cx + Math.cos(a) * r1}
                    y2={cy + Math.sin(a) * r1}
                    stroke="#ffffff"
                    strokeWidth={(3.5 + (idx % 3) * 1.5) * s}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : null}
        </svg>
      ) : null}

      {withAudio && <Audio src={staticFile("teacher/mix.wav")} />}
    </AbsoluteFill>
  );
};
