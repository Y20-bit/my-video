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
import { BarberWorld, TrackingAnchors } from "./world";

export const BARBER_FPS = FPS;
export const BARBER_FRAMES = TOTAL_FRAMES;

interface TrackPt {
  x: number;
  y: number;
  visible: boolean;
}

interface ProjectedFrame {
  heroHead: TrackPt;
  barberHead: TrackPt;
  victimHead: TrackPt;
  mirrorHeroHead: TrackPt;
  mirrorBarberHead: TrackPt;
  clipperTip: TrackPt;
  chairCenter: TrackPt;
  windowCenter: TrackPt;
  walletPos: TrackPt;
}

interface GpuRig {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  cam: THREE.PerspectiveCamera;
  world: BarberWorld;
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
    barberHead: projectPoint(anchors.barberHead, cam, w, h),
    victimHead: projectPoint(anchors.victimHead, cam, w, h),
    mirrorHeroHead: projectPoint(anchors.mirrorHeroHead, cam, w, h),
    mirrorBarberHead: projectPoint(anchors.mirrorBarberHead, cam, w, h),
    clipperTip: projectPoint(anchors.clipperTip, cam, w, h),
    chairCenter: projectPoint(anchors.chairCenter, cam, w, h),
    windowCenter: projectPoint(anchors.windowCenter, cam, w, h),
    walletPos: projectPoint(anchors.walletPos, cam, w, h),
  };
}

/** Pure non-text inked comic shockwave burst tracked to a 3D anchor */
const ShockRingFx: React.FC<{
  pt: TrackPt;
  frame: number;
  triggerF: number;
  dur?: number;
  minR?: number;
  color?: string;
  s: number;
}> = ({ pt, frame, triggerF, dur = 14, minR = 44, color = "#ffdf48", s }) => {
  const dt = frame - triggerF;
  if (dt < 0 || dt > dur || !pt.visible) return null;
  const u = clamp01(dt / dur);
  const rad = (minR + u * 160) * s;
  const op = 1 - u * u;
  const rays = 10;
  return (
    <g opacity={op}>
      <circle cx={pt.x} cy={pt.y} r={rad} fill="none" stroke="#241726" strokeWidth={8 * s} />
      <circle cx={pt.x} cy={pt.y} r={rad} fill="none" stroke={color} strokeWidth={4.2 * s} />
      {Array.from({ length: rays }).map((_, idx) => {
        const a = (idx / rays) * Math.PI * 2 + u * 0.28;
        const r0 = rad * 0.85;
        const r1 = rad * 1.28;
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

export const BarberShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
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

      const cam = new THREE.PerspectiveCamera(42, width / height, 0.18, 320);
      cam.layers.enable(1);
      cam.layers.enable(2);
      cam.layers.enable(NOINK);
      const world = new BarberWorld();
      const ink = new InkPass(world.scene, cam, {
        strength: 0.90,
        widthNear: 0.58,
        widthFar: 2.08,
        distNear: 3.0,
        distFar: 12,
        angleLo: 54,
        angleHi: 74,
        creaseScale: 0.13,
        concaveGain: 0.06,
      });
      const lens = new LensBlur({ maxCoC: 22, nearScale: 1.15 });
      const bloom = new BloomEffect({
        luminanceThreshold: 1.04,
        luminanceSmoothing: 0.22,
        intensity: 0.48,
        mipmapBlur: true,
        levels: 6,
        radius: 0.6,
      });
      const toneMap = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
      const grade = new GradeEffect("shop");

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

  // Radial speed lines on dramatic bursts (stand up & window toss!)
  const standSpeed =
    frame >= BEATS.standUp && frame < BEATS.pointChair
      ? smootherstep(BEATS.standUp, BEATS.standUp + 4, frame) *
        (1 - smootherstep(BEATS.grabClippers + 4, BEATS.pointChair, frame))
      : 0;
  const tossSpeed =
    frame >= BEATS.tossWindow && frame < BEATS.runShop
      ? smootherstep(BEATS.tossWindow, BEATS.tossWindow + 5, frame) *
        (1 - smootherstep(BEATS.windowCrash + 12, BEATS.runShop, frame))
      : 0;
  const speedAmt = Math.max(standSpeed, tossSpeed);

  // Unblinking laser eye-lock between Hero & Barber ("do not blink until he sits")
  const showEyeLock =
    frame >= BEATS.doNotBlink &&
    frame < BEATS.sitsDown + 8 &&
    tracked?.heroHead.visible &&
    tracked?.barberHead.visible;

  // Soul-stare target brackets inside mirror ("while staring into his soul through the mirror")
  const showSoulTarget =
    frame >= BEATS.stareMirror &&
    frame < BEATS.nowTwins &&
    tracked?.mirrorBarberHead.visible &&
    tracked?.mirrorHeroHead.visible;

  // Clipper electric buzz waves
  const showClipperBuzz =
    ((frame >= BEATS.shaveDisaster && frame < BEATS.nowTwins) ||
      (frame >= BEATS.ruinHairline && frame < BEATS.spinMirror + 4)) &&
    tracked?.clipperTip.visible;

  // Chair spin motion arcs
  const showSpinArcs =
    frame >= BEATS.spinMirror &&
    frame < BEATS.reachesWallet - 4 &&
    tracked?.chairCenter.visible;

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
          {/* Tracked inked shockwaves on story punchlines (ZERO text!) */}
          <ShockRingFx pt={tracked.heroHead} frame={frame} triggerF={BEATS.mistakeHit} dur={16} color="#ff485e" s={s} />
          <ShockRingFx pt={tracked.heroHead} frame={frame} triggerF={BEATS.weakHit} dur={14} color="#ffd84d" s={s} />
          <ShockRingFx pt={tracked.barberHead} frame={frame} triggerF={BEATS.godReveal} dur={16} minR={96} color="#ffe142" s={s} />
          <ShockRingFx pt={tracked.clipperTip} frame={frame} triggerF={BEATS.grabClippers} dur={14} color="#52e3ff" s={s} />
          <ShockRingFx pt={tracked.chairCenter} frame={frame} triggerF={BEATS.sitsDown} dur={14} color="#ffd84d" s={s} />
          <ShockRingFx pt={tracked.chairCenter} frame={frame} triggerF={BEATS.nowTwins} dur={10} color="#ff73b9" s={s} />
          <ShockRingFx pt={tracked.windowCenter} frame={frame} triggerF={BEATS.windowCrash} dur={18} color="#9eeeff" s={s} />
          <ShockRingFx pt={tracked.walletPos} frame={frame} triggerF={BEATS.walletGrab} dur={14} color="#6dff74" s={s} />

          {/* Unblinking eye-lock dotted beam + reticle brackets */}
          {showEyeLock ? (
            <g opacity={0.88}>
              <line
                x1={tracked.heroHead.x}
                y1={tracked.heroHead.y}
                x2={tracked.barberHead.x}
                y2={tracked.barberHead.y}
                stroke="#ff4455"
                strokeWidth={5 * s}
                strokeDasharray={`${16 * s} ${12 * s}`}
                strokeDashoffset={-frame * 8 * s}
                strokeLinecap="round"
              />
              <circle
                cx={tracked.barberHead.x}
                cy={tracked.barberHead.y}
                r={(54 + Math.sin(frame * 0.45) * 6) * s}
                fill="none"
                stroke="#ff4455"
                strokeWidth={4.5 * s}
                strokeDasharray={`${24 * s} ${14 * s}`}
              />
            </g>
          ) : null}

          {/* Mirror soul-stare locked crosshair & stare rays */}
          {showSoulTarget ? (
            <g opacity={0.85}>
              <line
                x1={tracked.mirrorHeroHead.x}
                y1={tracked.mirrorHeroHead.y}
                x2={tracked.mirrorBarberHead.x}
                y2={tracked.mirrorBarberHead.y}
                stroke="#ffe142"
                strokeWidth={4.5 * s}
                strokeDasharray={`${14 * s} ${10 * s}`}
                strokeDashoffset={-frame * 9 * s}
                strokeLinecap="round"
              />
              <circle
                cx={tracked.mirrorBarberHead.x}
                cy={tracked.mirrorBarberHead.y}
                r={(64 + Math.sin(frame * 0.5) * 5) * s}
                fill="none"
                stroke="#ff4455"
                strokeWidth={4 * s}
                strokeDasharray={`${18 * s} ${12 * s}`}
              />
            </g>
          ) : null}

          {/* Clipper vibration acoustic arcs locked to trimmer blade */}
          {showClipperBuzz
            ? [0, 1].map((idx) => {
                const cyc = ((frame * 0.14 + idx * 0.5) % 1);
                return (
                  <circle
                    key={idx}
                    cx={tracked.clipperTip.x}
                    cy={tracked.clipperTip.y}
                    r={(20 + cyc * 68) * s}
                    fill="none"
                    stroke="#ffe659"
                    strokeWidth={3.8 * s}
                    strokeDasharray={`${12 * s} ${10 * s}`}
                    opacity={(1 - cyc) * 0.85}
                  />
                );
              })
            : null}

          {/* Chair spin motion swirl arcs */}
          {showSpinArcs ? (
            <g opacity={0.86}>
              <ellipse
                cx={tracked.chairCenter.x}
                cy={tracked.chairCenter.y + 40 * s}
                rx={220 * s}
                ry={52 * s}
                fill="none"
                stroke="#ffffff"
                strokeWidth={6 * s}
                strokeDasharray={`${90 * s} ${45 * s}`}
                strokeDashoffset={-frame * 26 * s}
                strokeLinecap="round"
              />
            </g>
          ) : null}

          {/* Comic perimeter radial speed lines on violent motion beats */}
          {speedAmt > 0.02 ? (
            <g opacity={speedAmt * 0.65}>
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

      {withAudio && <Audio src={staticFile("barber/mix.wav")} />}
    </AbsoluteFill>
  );
};
