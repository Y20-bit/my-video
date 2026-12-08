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
import { Scroll2amWorld, TrackingAnchors } from "./world";

export const SCROLL2AM_FPS = FPS;
export const SCROLL2AM_FRAMES = TOTAL_FRAMES;

interface TrackPt {
  x: number;
  y: number;
  visible: boolean;
}

interface ProjectedFrame {
  heroHead: TrackPt;
  momHead: TrackPt;
  dadHead: TrackPt;
  blanketCenter: TrackPt;
  darkCorner: TrackPt;
  doorHandle: TrackPt;
  sweatDrop: TrackPt;
  phonePos: TrackPt;
}

interface GpuRig {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  cam: THREE.PerspectiveCamera;
  world: Scroll2amWorld;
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
  return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible };
}

function projectAll(anchors: TrackingAnchors, cam: THREE.PerspectiveCamera, w: number, h: number): ProjectedFrame {
  return {
    heroHead: projectPoint(anchors.heroHead, cam, w, h),
    momHead: projectPoint(anchors.momHead, cam, w, h),
    dadHead: projectPoint(anchors.dadHead, cam, w, h),
    blanketCenter: projectPoint(anchors.blanketCenter, cam, w, h),
    darkCorner: projectPoint(anchors.darkCorner, cam, w, h),
    doorHandle: projectPoint(anchors.doorHandle, cam, w, h),
    sweatDrop: projectPoint(anchors.sweatDrop, cam, w, h),
    phonePos: projectPoint(anchors.phonePos, cam, w, h),
  };
}

/** Pure non-text inked comic shockwave burst tracked to a 3D world anchor */
const ShockRingFx: React.FC<{
  pt: TrackPt;
  frame: number;
  triggerF: number;
  dur?: number;
  minR?: number;
  color?: string;
  s: number;
}> = ({ pt, frame, triggerF, dur = 14, minR = 40, color = "#ffdf48", s }) => {
  const dt = frame - triggerF;
  if (dt < 0 || dt > dur || !pt.visible) return null;
  const u = clamp01(dt / dur);
  const rad = (minR + u * 165) * s;
  const op = 1 - u * u;
  const rays = 10;
  return (
    <g opacity={op}>
      <circle cx={pt.x} cy={pt.y} r={rad} fill="none" stroke="#241726" strokeWidth={8 * s} />
      <circle cx={pt.x} cy={pt.y} r={rad} fill="none" stroke={color} strokeWidth={4.2 * s} />
      {Array.from({ length: rays }).map((_, idx) => {
        const a = (idx / rays) * Math.PI * 2 + u * 0.28;
        const r0 = rad * 0.85, r1 = rad * 1.28;
        return (
          <line
            key={idx}
            x1={pt.x + Math.cos(a) * r0} y1={pt.y + Math.sin(a) * r0}
            x2={pt.x + Math.cos(a) * r1} y2={pt.y + Math.sin(a) * r1}
            stroke={color} strokeWidth={5 * s} strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export const Scroll2amShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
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

      const cam = new THREE.PerspectiveCamera(44, width / height, 0.15, 360);
      cam.layers.enable(1);
      cam.layers.enable(2);
      cam.layers.enable(NOINK);

      const world = new Scroll2amWorld();
      const ink = new InkPass(world.scene, cam, {
        strength: 0.94,
        widthNear: 2.4,
        widthFar: 1.7,
        distNear: 2.0,
        distFar: 24.0,
        angleLo: 46,
        angleHi: 68,
        creaseScale: 0.56,
        concaveGain: 0.45,
      });
      const lens = new LensBlur({ maxCoC: 20, nearScale: 1.15 });
      const bloom = new BloomEffect({
        luminanceThreshold: 1.02,
        luminanceSmoothing: 0.22,
        intensity: 0.52,
        mipmapBlur: true,
        levels: 6,
        radius: 0.62,
      });
      const toneMap = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
      const grade = new GradeEffect("night");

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

  // Radial speed lines on high-energy sprint & truck->new-house travel
  const sprintSpeed =
    frame >= BEATS.momSprint && frame < BEATS.step2Start
      ? smootherstep(BEATS.momSprint, BEATS.momSprint + 4, frame) *
        (1 - smootherstep(BEATS.step2Start - 6, BEATS.step2Start, frame))
      : 0;
  const flySpeed =
    frame >= BEATS.setupBed && frame < BEATS.setupBed + 22
      ? Math.sin(clamp01((frame - BEATS.setupBed) / 22) * Math.PI)
      : 0;
  const speedAmt = Math.max(sprintSpeed, flySpeed * 0.75);

  const showBreathWaves =
    frame >= BEATS.breathingLoud && frame < BEATS.blanketGlow && tracked?.heroHead.visible;
  const showReactorPulse =
    frame >= BEATS.blanketGlow && frame < BEATS.threeSteps && tracked?.blanketCenter.visible;
  const showSpookSpikes =
    frame >= BEATS.whisperBehind && frame < BEATS.momSprint && tracked?.darkCorner.visible;
  const showHandleClickSparks =
    frame >= BEATS.handleClick && frame < BEATS.handleClick + 16 && tracked?.doorHandle.visible;
  const showSweatTrail =
    frame >= BEATS.sweatForm + 14 && frame < BEATS.sweatSplat && tracked?.sweatDrop.visible;

  return (
    <AbsoluteFill style={{ backgroundColor: "#14182a" }}>
      <canvas ref={outRef} style={{ width: "100%", height: "100%", display: "block" }} />

      {tracked ? (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Tracked non-text comic shockwaves on key beats */}
          <ShockRingFx pt={tracked.phonePos} frame={frame} triggerF={BEATS.shovePhone} dur={12} color="#6ceeff" s={s} />
          <ShockRingFx pt={tracked.heroHead} frame={frame} triggerF={BEATS.mistakeHit} dur={16} color="#ff4763" s={s} />
          <ShockRingFx pt={tracked.blanketCenter} frame={frame} triggerF={BEATS.nuclearReactor} dur={16} minR={65} color="#5bff8b" s={s} />
          <ShockRingFx pt={tracked.heroHead} frame={frame} triggerF={BEATS.sitStraightUp} dur={14} color="#ffdf48" s={s} />
          <ShockRingFx pt={tracked.momHead} frame={frame} triggerF={BEATS.whisperBehind} dur={14} color="#d668ff" s={s} />
          <ShockRingFx pt={tracked.dadHead} frame={frame} triggerF={BEATS.sweatSplat} dur={18} minR={36} color="#7ce4ff" s={s} />
          <ShockRingFx pt={tracked.doorHandle} frame={frame} triggerF={BEATS.handleClick} dur={16} minR={32} color="#ffe142" s={s} />

          {/* Acoustic breathing pulses locked to Hero's face ("breathing is way too loud") */}
          {showBreathWaves
            ? [0, 1, 2].map((idx) => {
                const cyc = ((frame * 0.11 + idx * 0.33) % 1);
                return (
                  <circle
                    key={idx}
                    cx={tracked.heroHead.x}
                    cy={tracked.heroHead.y + 18 * s}
                    r={(36 + cyc * 145) * s}
                    fill="none"
                    stroke="#98d4ff"
                    strokeWidth={4.5 * s}
                    strokeDasharray={`${18 * s} ${14 * s}`}
                    opacity={(1 - cyc) * 0.78}
                  />
                );
              })
            : null}

          {/* Nuclear reactor radiation waves locked to blanket */}
          {showReactorPulse
            ? [0, 1].map((idx) => {
                const cyc = ((frame * 0.13 + idx * 0.5) % 1);
                return (
                  <ellipse
                    key={idx}
                    cx={tracked.blanketCenter.x}
                    cy={tracked.blanketCenter.y}
                    rx={(80 + cyc * 190) * s}
                    ry={(48 + cyc * 115) * s}
                    fill="none"
                    stroke="#69ff94"
                    strokeWidth={5 * s}
                    strokeDasharray={`${24 * s} ${14 * s}`}
                    opacity={(1 - cyc) * 0.85}
                  />
                );
              })
            : null}

          {/* Organic comic shock spikes around Dark Corner when Mom freezes */}
          {showSpookSpikes ? (
            <g opacity={0.85}>
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const ang = (idx / 6) * Math.PI * 2 + 0.35;
                const r0 = (44 + (idx % 2) * 8) * s;
                const r1 = (72 + (idx % 2) * 14) * s;
                return (
                  <line
                    key={idx}
                    x1={tracked.darkCorner.x + Math.cos(ang) * r0}
                    y1={tracked.darkCorner.y + Math.sin(ang) * r0}
                    x2={tracked.darkCorner.x + Math.cos(ang) * r1}
                    y2={tracked.darkCorner.y + Math.sin(ang) * r1}
                    stroke="#ffe142"
                    strokeWidth={5 * s}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : null}

          {/* Brass handle click impact rays (zero text!) */}
          {showHandleClickSparks ? (
            <g opacity={1 - (frame - BEATS.handleClick) / 16}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                const ang = (idx / 8) * Math.PI * 2;
                const dt = frame - BEATS.handleClick;
                const r0 = (18 + dt * 3.5) * s;
                const r1 = (38 + dt * 5.0) * s;
                return (
                  <line
                    key={idx}
                    x1={tracked.doorHandle.x + Math.cos(ang) * r0}
                    y1={tracked.doorHandle.y + Math.sin(ang) * r0}
                    x2={tracked.doorHandle.x + Math.cos(ang) * r1}
                    y2={tracked.doorHandle.y + Math.sin(ang) * r1}
                    stroke="#ffe142"
                    strokeWidth={5.5 * s}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : null}

          {/* Sweat drop vertical fall motion lines */}
          {showSweatTrail ? (
            <g opacity={0.85}>
              <line
                x1={tracked.sweatDrop.x} y1={tracked.sweatDrop.y - 12 * s}
                x2={tracked.sweatDrop.x} y2={tracked.sweatDrop.y - 95 * s}
                stroke="#9eeeff" strokeWidth={4.5 * s} strokeLinecap="round"
              />
            </g>
          ) : null}

          {/* Comic perimeter radial speed lines on Mom sprint & truck-to-house fly-through */}
          {speedAmt > 0.02 ? (
            <g opacity={speedAmt * 0.65}>
              {Array.from({ length: 18 }).map((_, idx) => {
                const a = (idx / 18) * Math.PI * 2 + (frame % 4) * 0.08;
                const cx = width * 0.5, cy = height * 0.5;
                const r0 = Math.min(width, height) * (0.48 + ((idx * 17) % 5) * 0.05);
                const r1 = Math.hypot(width, height) * 0.72;
                return (
                  <line
                    key={idx}
                    x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0}
                    x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1}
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

      {withAudio && <Audio src={staticFile("scroll2am/mix.wav")} />}
    </AbsoluteFill>
  );
};
