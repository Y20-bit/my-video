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
import { BEATS, cameraAt, dofAt, flashAt, FPS, parachuteSimAt, smootherstep, TOTAL_FRAMES, xfadeAt } from "./story";
import { ParachuteWorld, TrackingAnchors } from "./world";

export const PARACHUTE_FPS = FPS;
export const PARACHUTE_FRAMES = TOTAL_FRAMES;

interface TrackPt {
  x: number;
  y: number;
  visible: boolean;
}

interface ProjectedFrame {
  heroHead: TrackPt;
  heroChest: TrackPt;
  heroHole: TrackPt;
  rivalHead: TrackPt;
  rivalCanopy: TrackPt;
  prizeChest: TrackPt;
  easelBoard: TrackPt;
  shearsBlade: TrackPt;
  tankBowl: TrackPt;
  tankJetTop: TrackPt;
  mudTarget: TrackPt;
}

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

function projectPoint(p: THREE.Vector3, cam: THREE.PerspectiveCamera, w: number, h: number): TrackPt {
  const v = p.clone().project(cam);
  const visible = v.z >= -1 && v.z <= 1;
  const x = (v.x * 0.5 + 0.5) * w;
  const y = (-v.y * 0.5 + 0.5) * h;
  return {
    x: Math.max(90, Math.min(w - 90, x)),
    y: Math.max(120, Math.min(h - 140, y)),
    visible,
  };
}

function projectAll(anchors: TrackingAnchors, cam: THREE.PerspectiveCamera, w: number, h: number): ProjectedFrame {
  return {
    heroHead: projectPoint(anchors.heroHead, cam, w, h),
    heroChest: projectPoint(anchors.heroChest, cam, w, h),
    heroHole: projectPoint(anchors.heroHole, cam, w, h),
    rivalHead: projectPoint(anchors.rivalHead, cam, w, h),
    rivalCanopy: projectPoint(anchors.rivalCanopy, cam, w, h),
    prizeChest: projectPoint(anchors.prizeChest, cam, w, h),
    easelBoard: projectPoint(anchors.easelBoard, cam, w, h),
    shearsBlade: projectPoint(anchors.shearsBlade, cam, w, h),
    tankBowl: projectPoint(anchors.tankBowl, cam, w, h),
    tankJetTop: projectPoint(anchors.tankJetTop, cam, w, h),
    mudTarget: projectPoint(anchors.mudTarget, cam, w, h),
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
  const bx = Math.max(195 * s, Math.min(width - 195 * s, target.x + dx * s));
  const by = Math.max(150 * s, Math.min(height - 160 * s, target.y + dy * s));
  return (
    <g opacity={opacity}>
      <line x1={target.x} y1={target.y} x2={bx} y2={by} stroke="#241726" strokeWidth={6 * s} strokeLinecap="round" />
      <line x1={target.x} y1={target.y} x2={bx} y2={by} stroke={accent} strokeWidth={2.8 * s} strokeLinecap="round" />
      <circle cx={target.x} cy={target.y} r={9 * s} fill={accent} stroke="#241726" strokeWidth={3.2 * s} />
      <circle cx={target.x} cy={target.y} r={17 * s} fill="none" stroke={accent} strokeWidth={2.4 * s} opacity={0.85} />
      <g transform={`translate(${bx}, ${by})`}>
        <rect
          x={-174 * s}
          y={sub ? -46 * s : -30 * s}
          width={348 * s}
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
          fontSize={28 * s}
          fontWeight={900}
          letterSpacing={0.6 * s}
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
            fontSize={21 * s}
            fontWeight={800}
          >
            {sub}
          </text>
        ) : null}
      </g>
    </g>
  );
};

export const ParachuteShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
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

      const world = new ParachuteWorld();
      const ink = new InkPass(world.scene, cam, {
        widthNear: 4.1,
        widthFar: 2.5,
        angleLo: 38,
        angleHi: 56,
        creaseScale: 0.76,
      });
      const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
      const bloom = new BloomEffect({
        luminanceThreshold: 1.08,
        luminanceSmoothing: 0.22,
        intensity: 0.44,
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
  const sim = parachuteSimAt(frame);
  const winFade = (a: number, b: number) =>
    smootherstep(a, a + 8, frame) * (1 - smootherstep(b - 8, b, frame));

  const rivalAbsDeg = Math.round(Math.abs(sim.rivalAngleDeg));
  const bowlAbsDeg = Math.round(Math.abs(sim.bowlTiltDeg));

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
          {/* 1. Hook Center Hole Callout */}
          <CalloutBadge
            target={tracked.heroHole}
            dx={155}
            dy={-165}
            title="CENTER HOLE"
            sub="WHY DID HE SURVIVE?"
            accent="#5ce1ff"
            opacity={winFade(BEATS.holeReveal - 2, BEATS.prizeCut - 2)}
            width={width}
            height={height}
          />

          {/* 2. Prize Plaza: Broke Wallet ($0) & Grand Prize */}
          <CalloutBadge
            target={tracked.heroChest}
            dx={-155}
            dy={-245}
            title="$0 IN WALLET"
            sub="NO MONEY TO COMPETE"
            accent="#ff6b6b"
            opacity={winFade(BEATS.prizeCut + 8, BEATS.grandPrizeBeat - 4)}
            width={width}
            height={height}
          />
          <CalloutBadge
            target={tracked.prizeChest}
            dx={140}
            dy={-260}
            title="GRAND PRIZE"
            sub="GOLDEN TROPHY & GOLD"
            accent="#ffd84d"
            opacity={winFade(BEATS.grandPrizeBeat - 2, BEATS.copyCut - 2)}
            width={width}
            height={height}
          />

          {/* 3. Copy Booth Stitch-for-Stitch Callout */}
          <CalloutBadge
            target={tracked.easelBoard}
            dx={-140}
            dy={-220}
            title="STITCH FOR STITCH"
            sub="EXACT RIVAL COPY"
            accent="#c78eff"
            opacity={winFade(BEATS.copyCut + 8, BEATS.nightCut - 2)}
            width={width}
            height={height}
          />

          {/* 4. Workshop Sabotage: Shears Snip -> Drop Like A Rock */}
          <CalloutBadge
            target={tracked.shearsBlade}
            dx={-145}
            dy={215}
            title="SNIP! HOLE CUT"
            sub="CANOPY SABOTAGED"
            accent="#ff5252"
            opacity={winFade(BEATS.snipHit - 10, BEATS.rockLaugh - 2)}
            width={width}
            height={height}
          />
          <CalloutBadge
            target={tracked.rivalHead}
            dx={140}
            dy={-225}
            title="DROP LIKE A ROCK!"
            sub="RIVAL'S TRAP"
            accent="#ff8c42"
            opacity={winFade(BEATS.rockLaugh + 2, BEATS.morningCut - 2)}
            width={width}
            height={height}
          />

          {/* 5. Morning Race Day Location & Balloon Launch Pill */}
          {frame >= BEATS.morningCut + 6 && frame < BEATS.waveCrowd - 4 ? (
            <g opacity={winFade(BEATS.morningCut + 6, BEATS.waveCrowd - 4)} transform={`translate(${90 * s}, ${135 * s})`}>
              <rect width={375 * s} height={74 * s} rx={14 * s} fill="#1b2133" fillOpacity={0.92} stroke="#f4ca46" strokeWidth={3.2 * s} />
              <text x={187 * s} y={48 * s} textAnchor="middle" fill="#ffffff" fontFamily="Arial Black, sans-serif" fontSize={30 * s}>
                RACE DAY · LAUNCH
              </text>
            </g>
          ) : null}

          {/* 6. Rival Canopy Unvented Wobble Readout */}
          <CalloutBadge
            target={tracked.rivalCanopy}
            dx={140}
            dy={-180}
            title={rivalAbsDeg > 10 ? `WOBBLE ±${rivalAbsDeg}°` : "NO CENTER HOLE"}
            sub={rivalAbsDeg > 10 ? "TRAPPED AIR SPILLS!" : "RIVAL'S SOLID CHUTE"}
            accent={rivalAbsDeg > 10 ? "#ff8c42" : "#ffd84d"}
            opacity={winFade(BEATS.rivalOpenCut + 10, BEATS.heroShockCut - 2)}
            width={width}
            height={height}
          />

          {/* 7. Hero Ripcord Pull -> Blue Sky Center Hole */}
          <CalloutBadge
            target={tracked.heroChest}
            dx={155}
            dy={-185}
            title="RIPCORD PULLED!"
            sub="CANOPY OPENING"
            accent="#5ce1ff"
            opacity={winFade(BEATS.heroShockCut + 4, BEATS.lookUpHole - 2)}
            width={width}
            height={height}
          />
          <CalloutBadge
            target={tracked.heroHole}
            dx={-150}
            dy={-150}
            title="GIANT SKY HOLE!"
            sub="TOO LATE TO FIX IT"
            accent="#ff6b6b"
            opacity={winFade(BEATS.lookUpHole + 4, BEATS.bowlCut - 2)}
            width={width}
            height={height}
          />

          {/* 8. Dock Water Tank Physics Demo + Live Tilt Gauge */}
          <CalloutBadge
            target={sim.bowlVented ? tracked.tankJetTop : tracked.tankBowl}
            dx={sim.bowlVented ? 155 : -135}
            dy={sim.bowlVented ? -220 : 215}
            title={sim.bowlVented ? "VENT JET UP ↑" : bowlAbsDeg > 4 ? `WOBBLE ±${bowlAbsDeg}°` : "TRAPPED AIR"}
            sub={sim.bowlVented ? "0.0° LOCKED STEADY!" : "AIR PUSHES SIDE TO SIDE"}
            accent={sim.bowlVented ? "#52e8ff" : "#ff8c42"}
            opacity={winFade(BEATS.bowlCut + 12, BEATS.rivalWhipCut - 2)}
            width={width}
            height={height}
          />

          {/* 9. Sky Comparison: Rival Violent Pendulum Whip vs Hero Dead Steady */}
          {frame >= BEATS.rivalWhipCut + 6 && frame < BEATS.landingCut - 2 ? (
            <g
              opacity={winFade(BEATS.rivalWhipCut + 6, BEATS.landingCut - 2)}
              transform={`translate(${width * 0.5}, ${165 * s})`}
            >
              <rect
                x={-230 * s}
                y={-46 * s}
                width={460 * s}
                height={92 * s}
                rx={18 * s}
                fill="#1b2133"
                fillOpacity={0.92}
                stroke={frame < BEATS.heroSteadyCut ? "#ff5252" : "#52e8ff"}
                strokeWidth={3.5 * s}
              />
              <text x={0} y={-8 * s} textAnchor="middle" fill="#ffffff" fontFamily="Arial Black, sans-serif" fontSize={29 * s}>
                {frame < BEATS.heroSteadyCut
                  ? `PENDULUM WHIP · ±${rivalAbsDeg}°`
                  : `APEX VENT STEADY · ${Math.abs(sim.heroSteadinessDeg).toFixed(1)}°`}
              </text>
              <text
                x={0}
                y={27 * s}
                textAnchor="middle"
                fill={frame < BEATS.heroSteadyCut ? "#ff8c42" : "#7df4ff"}
                fontFamily="Arial, sans-serif"
                fontSize={21 * s}
                fontWeight={800}
              >
                {frame < BEATS.heroSteadyCut ? "AIR SPILLS VIOLENTLY LEFT & RIGHT" : "PRESSURE ESCAPES STRAIGHT UP ↑"}
              </text>
            </g>
          ) : null}

          {/* 10. Finale Target Bullseye -> Rival Mud Pit Splat */}
          <CalloutBadge
            target={tracked.heroHead}
            dx={-140}
            dy={-240}
            title="BULLSEYE!"
            sub="CHAMPION LANDING"
            accent="#ffd84d"
            opacity={winFade(BEATS.landingCut + 14, BEATS.rivalSwingBeat - 4)}
            width={width}
            height={height}
          />
          <CalloutBadge
            target={tracked.mudTarget}
            dx={-20}
            dy={210}
            title="MUD SPLAT!"
            sub="RIVAL WIPES OUT"
            accent="#d98b48"
            opacity={winFade(BEATS.mudHit, TOTAL_FRAMES - 4)}
            width={width}
            height={height}
          />
        </svg>
      ) : null}

      {withAudio && <Audio src={staticFile("audio/mix.wav")} />}
    </AbsoluteFill>
  );
};
