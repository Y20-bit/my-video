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
import { BEATS, cameraAt, dofAt, flashAt, FPS, shipStateAt, smootherstep, TOTAL_FRAMES, xfadeAt } from "./story";
import { ShipWorld, TrackingAnchors } from "./world";

export const SHIP_FPS = FPS;
export const SHIP_FRAMES = TOTAL_FRAMES;

interface TrackPt {
  x: number;
  y: number;
  visible: boolean;
}

interface ProjectedFrame {
  shipHull: TrackPt;
  craneHook: TrackPt;
  wheelbarrow: TrackPt;
  hoseNozzle: TrackPt;
  beachBall: TrackPt;
  cutawayCeiling: TrackPt;
  patentPaper: TrackPt;
  comicPanel: TrackPt;
  bossHead: TrackPt;
}

interface GpuRig {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  cam: THREE.PerspectiveCamera;
  world: ShipWorld;
  ink: InkPass;
  lens: LensBlur;
  bloom: BloomEffect;
  grade: GradeEffect;
  bufCanvas: HTMLCanvasElement;
  bufCtx: CanvasRenderingContext2D;
  w: number;
  h: number;
}

function projectPoint(p: THREE.Vector3, cam: THREE.PerspectiveCamera, w: number, h: number): TrackPt {
  const v = p.clone().project(cam);
  const visible = v.z >= -1 && v.z <= 1;
  const x = (v.x * 0.5 + 0.5) * w;
  const y = (-v.y * 0.5 + 0.5) * h;
  return {
    x: Math.max(100, Math.min(w - 100, x)),
    y: Math.max(130, Math.min(h - 140, y)),
    visible,
  };
}

function projectAll(anchors: TrackingAnchors, cam: THREE.PerspectiveCamera, w: number, h: number): ProjectedFrame {
  return {
    shipHull: projectPoint(anchors.shipHull, cam, w, h),
    craneHook: projectPoint(anchors.craneHook, cam, w, h),
    wheelbarrow: projectPoint(anchors.wheelbarrow, cam, w, h),
    hoseNozzle: projectPoint(anchors.hoseNozzle, cam, w, h),
    beachBall: projectPoint(anchors.beachBall, cam, w, h),
    cutawayCeiling: projectPoint(anchors.cutawayCeiling, cam, w, h),
    patentPaper: projectPoint(anchors.patentPaper, cam, w, h),
    comicPanel: projectPoint(anchors.comicPanel, cam, w, h),
    bossHead: projectPoint(anchors.bossHead, cam, w, h),
  };
}

const CalloutBadge: React.FC<{
  target: TrackPt;
  dx: number;
  dy: number;
  title: string;
  sub?: string;
  accent?: string;
  opacity: number;
  width: number;
  height: number;
}> = ({ target, dx, dy, title, sub, accent = "#5ce1ff", opacity, width, height }) => {
  if (opacity <= 0.02 || !target.visible) return null;
  const s = height / 1920;
  const bx = Math.max(185 * s, Math.min(width - 185 * s, target.x + dx * s));
  const by = Math.max(150 * s, Math.min(height - 160 * s, target.y + dy * s));
  return (
    <g opacity={opacity}>
      <line
        x1={target.x}
        y1={target.y}
        x2={bx}
        y2={by}
        stroke="#241726"
        strokeWidth={6 * s}
        strokeLinecap="round"
      />
      <line
        x1={target.x}
        y1={target.y}
        x2={bx}
        y2={by}
        stroke={accent}
        strokeWidth={2.8 * s}
        strokeLinecap="round"
      />
      <circle cx={target.x} cy={target.y} r={9 * s} fill={accent} stroke="#241726" strokeWidth={3.2 * s} />
      <circle cx={target.x} cy={target.y} r={17 * s} fill="none" stroke={accent} strokeWidth={2.4 * s} opacity={0.8} />
      <g transform={`translate(${bx}, ${by})`}>
        <rect
          x={-168 * s}
          y={sub ? -46 * s : -30 * s}
          width={336 * s}
          height={sub ? 92 * s : 60 * s}
          rx={16 * s}
          fill="#1b2133"
          fillOpacity={0.93}
          stroke={accent}
          strokeWidth={3.5 * s}
        />
        <text
          x={0}
          y={sub ? -8 * s : 7 * s}
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="Arial Black, Impact, sans-serif"
          fontSize={29 * s}
          fontWeight={900}
          letterSpacing={0.8 * s}
        >
          {title}
        </text>
        {sub ? (
          <text
            x={0}
            y={27 * s}
            textAnchor="middle"
            fill={accent}
            fontFamily="Arial, sans-serif"
            fontSize={22 * s}
            fontWeight={800}
          >
            {sub}
          </text>
        ) : null}
      </g>
    </g>
  );
};

export const ShipShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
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

      const cam = new THREE.PerspectiveCamera(40, width / height, 0.2, 360);
      cam.layers.enable(1);
      cam.layers.enable(2);
      cam.layers.enable(NOINK);
      const world = new ShipWorld();
      const ink = new InkPass(world.scene, cam, {
        widthNear: 4.3,
        widthFar: 2.7,
        angleLo: 36,
        angleHi: 54,
        creaseScale: 0.76,
      });
      const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
      const bloom = new BloomEffect({
        luminanceThreshold: 1.08,
        luminanceSmoothing: 0.22,
        intensity: 0.46,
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

    const renderSingle = (fIdx: number): ProjectedFrame => {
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
      return projectAll(activeRig.world.getTrackingAnchors(fIdx), activeRig.cam, width, height);
    };

    const outCtx = out.getContext("2d")!;
    const xf = xfadeAt(frame);
    let proj: ProjectedFrame;
    if (!xf) {
      proj = renderSingle(frame);
      outCtx.globalAlpha = 1;
      outCtx.drawImage(rig.renderer.domElement, 0, 0, width, height);
    } else {
      renderSingle(xf.fromF);
      rig.bufCtx.clearRect(0, 0, width, height);
      rig.bufCtx.drawImage(rig.renderer.domElement, 0, 0, width, height);

      proj = renderSingle(xf.toF);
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

    setTracked(proj);
  }, [frame, width, height]);

  const s = height / 1920;
  const sim = shipStateAt(frame);
  const winFade = (a: number, b: number) =>
    smootherstep(a, a + 10, frame) * (1 - smootherstep(b - 10, b, frame));

  const ballFmt = sim.ballCount.toLocaleString("en-US");
  const loadPct = sim.craneSnapped ? 100 : Math.round(52 + sim.craneTension * 48);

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
          {/* 1. Hook ship weight callout & 27M ball reveal */}
          <CalloutBadge
            target={tracked.shipHull}
            dx={-120}
            dy={-320}
            title="AL KUWAIT"
            sub="5,000 TONS SUNK"
            accent="#5ce1ff"
            opacity={winFade(8, BEATS.hookBallsReveal + 12)}
            width={width}
            height={height}
          />
          <CalloutBadge
            target={tracked.shipHull}
            dx={120}
            dy={-300}
            title="27,000,000"
            sub="PLASTIC BALLS"
            accent="#ffd84d"
            opacity={winFade(BEATS.hookBallsReveal, BEATS.harborCut - 4)}
            width={width}
            height={height}
          />

          {/* 2. Era Location Pill (1964 Kuwait Harbor) */}
          {frame >= BEATS.harborCut + 6 && frame < BEATS.craneCut - 6 ? (
            <g opacity={winFade(BEATS.harborCut + 6, BEATS.craneCut - 6)} transform={`translate(${90 * s}, ${140 * s})`}>
              <rect width={410 * s} height={74 * s} rx={14 * s} fill="#1b2133" fillOpacity={0.90} stroke="#f4ca46" strokeWidth={3.2 * s} />
              <text x={205 * s} y={48 * s} textAnchor="middle" fill="#ffffff" fontFamily="Arial Black, sans-serif" fontSize={30 * s}>
                KUWAIT HARBOR · 1964
              </text>
            </g>
          ) : null}

          {/* 3. Crane Cable Tension Meter -> SNAP! */}
          <CalloutBadge
            target={tracked.craneHook}
            dx={150}
            dy={-180}
            title={sim.craneSnapped ? "CABLE SNAP!" : `LOAD ${loadPct}%`}
            sub={sim.craneSnapped ? "5,000 TONS TOO HEAVY" : "STEEL TENSION"}
            accent={sim.craneSnapped || loadPct > 85 ? "#ff5252" : "#ffd84d"}
            opacity={winFade(BEATS.craneCut + 6, BEATS.panicCut - 4)}
            width={width}
            height={height}
          />

          {/* 4. Wheelbarrow Foam Spheres Reveal */}
          <CalloutBadge
            target={tracked.wheelbarrow}
            dx={140}
            dy={-240}
            title="FOAM SPHERES"
            sub="KARL KROYER"
            accent="#7cf4b8"
            opacity={winFade(BEATS.wheelbarrowReveal - 6, BEATS.bossLookCut - 4)}
            width={width}
            height={height}
          />

          {/* 5. Live Ball Counter Tracking Pumping Nozzle */}
          <CalloutBadge
            target={tracked.hoseNozzle}
            dx={125}
            dy={-245}
            title={ballFmt}
            sub="SPHERES PUMPED"
            accent="#ffd84d"
            opacity={winFade(BEATS.pumpStart + 6, BEATS.crowdBetCut - 4)}
            width={width}
            height={height}
          />

          {/* 6. Mystery Weight vs Ball */}
          <CalloutBadge
            target={tracked.shipHull}
            dx={60}
            dy={-240}
            title="1 BALL vs 5,000t"
            sub="HOW CAN IT LIFT STEEL?"
            accent="#5ce1ff"
            opacity={winFade(BEATS.mysteryCut + 6, BEATS.poolCut - 4)}
            width={width}
            height={height}
          />

          {/* 7. Pool Buoyancy Force Indicator */}
          <CalloutBadge
            target={tracked.beachBall}
            dx={150}
            dy={-240}
            title="BUOYANT LIFT ↑"
            sub="WATER PUSHES BACK"
            accent="#5ce1ff"
            opacity={winFade(BEATS.oneBallPush - 14, BEATS.hullPackCut - 4)}
            width={width}
            height={height}
          />

          {/* 8. 27M Air Pockets Shoving Ceiling */}
          <CalloutBadge
            target={tracked.cutawayCeiling}
            dx={0}
            dy={-175}
            title="27M AIR POCKETS ↑"
            sub="UPWARD SHOVE AT ONCE"
            accent="#5ce1ff"
            opacity={winFade(BEATS.hullPackCut + 8, BEATS.suddenlyCut - 4)}
            width={width}
            height={height}
          />

          {/* 9. Giant Cork Surface Breach */}
          <CalloutBadge
            target={tracked.shipHull}
            dx={-130}
            dy={-290}
            title="SURFACE BREACH!"
            sub="5,000 TONS AFLOAT"
            accent="#ffd84d"
            opacity={winFade(BEATS.shipBreach - 6, BEATS.harborSavedCut - 4)}
            width={width}
            height={height}
          />

          {/* 10. Patent Rejected & 1949 Comic Prior Art */}
          <CalloutBadge
            target={tracked.patentPaper}
            dx={-140}
            dy={-250}
            title="REJECTED!"
            sub="PRIOR ART FOUND"
            accent="#ff5252"
            opacity={winFade(BEATS.rejectStamp, BEATS.comicCut - 2)}
            width={width}
            height={height}
          />
          <CalloutBadge
            target={tracked.comicPanel}
            dx={-40}
            dy={295}
            title="1949 COMIC"
            sub="15 YEARS EARLIER"
            accent="#ffd84d"
            opacity={winFade(BEATS.comicCut + 4, Math.min(TOTAL_FRAMES - 2, BEATS.loopOutro + 6))}
            width={width}
            height={height}
          />
        </svg>
      ) : null}

      {withAudio && <Audio src={staticFile("ship/mix.wav")} />}
    </AbsoluteFill>
  );
};
