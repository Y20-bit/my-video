import React, { useEffect, useRef, useState } from "react";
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
import { createSuezTextures, SuezTextures } from "./textures";
import { CalloutSpec, storyAt } from "./story";
import { FPS, TOTAL_FRAMES } from "./timing";
import { createSuezWorld, SuezWorld } from "./world";

export { FPS as SUEZ_FPS, TOTAL_FRAMES as SUEZ_FRAMES };

interface ProjectedCallout extends CalloutSpec {
  ax: number; // anchor screen X (px)
  ay: number; // anchor screen Y (px)
  bx: number; // box center X (px)
  by: number; // box center Y (px)
  visible: boolean;
}

interface Rig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  cam: THREE.PerspectiveCamera;
  world: SuezWorld;
  tex: SuezTextures;
}

const pillPalette = (v: CalloutSpec["variant"] = "blue") => {
  if (v === "gold") return { bg: "#F8F808", fg: "#0A0A0A", line: "#F8F808" };
  if (v === "red") return { bg: "#D62828", fg: "#FFFFFF", line: "#FF4D4D" };
  if (v === "dark") return { bg: "#2B3A42", fg: "#FFFFFF", line: "#DCE4E8" };
  return { bg: "#0B74E8", fg: "#FFFFFF", line: "#2B9BFF" };
};

const FONT_DISPLAY = "'Liberation Sans', 'DejaVu Sans', 'Arial Black', Arial, sans-serif";

export const SuezShort: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rigRef = useRef<Rig | null>(null);
  const [readyHandle] = useState(() => delayRender("init-suez-3d"));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(48, width / height, 0.25, 450);
    const tex = createSuezTextures();
    const world = createSuezWorld(scene, tex);

    rigRef.current = { renderer, scene, cam, world, tex };
    continueRender(readyHandle);

    return () => {
      world.dispose();
      Object.values(tex).forEach((t) => t.dispose());
      renderer.dispose();
      rigRef.current = null;
    };
  }, [width, height, readyHandle]);

  const st = storyAt(frame);

  // Project 3D callout anchors SYNCHRONOUSLY during render so SVG overlays NEVER lag 1 frame behind WebGL!
  const projCam = new THREE.PerspectiveCamera(st.camFov, width / height, 0.25, 450);
  projCam.position.set(st.camPos[0], st.camPos[1], st.camPos[2]);
  projCam.lookAt(st.camLook[0], st.camLook[1], st.camLook[2]);
  projCam.updateMatrixWorld();
  projCam.updateProjectionMatrix();

  const overlays: ProjectedCallout[] = st.callouts.map((c) => {
    const v = new THREE.Vector3(c.anchor[0], c.anchor[1], c.anchor[2]).project(projCam);
    const ax = (v.x * 0.5 + 0.5) * width;
    const ay = (-v.y * 0.5 + 0.5) * height;
    const bx = Math.max(195, Math.min(width - 195, ax + c.offsetX));
    const by = Math.max(220, Math.min(height - 260, ay + c.offsetY));
    return { ...c, ax, ay, bx, by, visible: v.z < 1.0 && c.opacity > 0.02 };
  });

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    const { renderer, scene, cam, world } = rig;

    cam.fov = st.camFov;
    cam.position.set(st.camPos[0], st.camPos[1], st.camPos[2]);
    cam.lookAt(st.camLook[0], st.camLook[1], st.camLook[2]);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();

    world.update(st);
    renderer.render(scene, cam);
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#88CBF5", overflow: "hidden" }}>
      {withAudio && <Audio src={staticFile("suez/mix.wav")} />}

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      {/* Live SVG Leader Lines & Anchor Dots (Exact #1 Short blue callout grammar) */}
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {overlays
          .filter((o) => o.visible)
          .map((o) => {
            const p = pillPalette(o.variant);
            const midY = (o.ay + o.by) * 0.5;
            return (
              <g key={o.id} opacity={o.opacity}>
                <polyline
                  points={`${o.ax},${o.ay} ${o.ax},${midY} ${o.bx},${o.by}`}
                  fill="none"
                  stroke={p.line}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx={o.ax} cy={o.ay} r={10} fill={p.line} stroke="#FFFFFF" strokeWidth={3} />
              </g>
            );
          })}
      </svg>

      {/* Crisp Rectangular Pill Labels Locked to Leader Lines */}
      {overlays
        .filter((o) => o.visible)
        .map((o) => {
          const p = pillPalette(o.variant);
          return (
            <div
              key={o.id}
              style={{
                position: "absolute",
                left: o.bx,
                top: o.by,
                transform: `translate(-50%, -50%) scale(${0.88 + 0.12 * o.opacity})`,
                opacity: o.opacity,
                backgroundColor: p.bg,
                color: p.fg,
                padding: "12px 24px",
                borderRadius: 6,
                boxShadow: "0 10px 26px rgba(0,0,0,0.34)",
                textAlign: "center",
                fontFamily: FONT_DISPLAY,
                pointerEvents: "none",
                whiteSpace: "nowrap",
              }}
            >
              <div style={{ fontSize: 40, lineHeight: 1.05, fontWeight: 900, letterSpacing: "0.01em" }}>
                {o.label}
              </div>
              {o.sublabel && (
                <div style={{ fontSize: 22, lineHeight: 1.15, fontWeight: 700, opacity: 0.92, marginTop: 4 }}>
                  {o.sublabel}
                </div>
              )}
            </div>
          );
        })}

      {/* Stepped Dark-Slate Comparison Card for Eiffel Tower vs Ever Given (mirrors #1 Short 1,200 Olympic Pools card!) */}
      {st.compareCardOpacity > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 230,
            transform: `translateX(-50%) scale(${0.92 + 0.08 * st.compareCardOpacity})`,
            opacity: st.compareCardOpacity,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              backgroundColor: "#2C3E4A",
              color: "#F8F808",
              padding: "12px 34px",
              fontFamily: FONT_DISPLAY,
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.0,
              letterSpacing: "0.02em",
              boxShadow: "0 10px 28px rgba(0,0,0,0.38)",
            }}
          >
            +70 m TALLER
          </div>
          <div
            style={{
              backgroundColor: "#2C3E4A",
              color: "#FFFFFF",
              padding: "12px 36px",
              marginTop: -2,
              fontFamily: FONT_DISPLAY,
              fontSize: 40,
              fontWeight: 900,
              lineHeight: 1.1,
              boxShadow: "0 12px 28px rgba(0,0,0,0.36)",
            }}
          >
            Than the Eiffel Tower
          </div>
        </div>
      )}

      {/* Top Hook Headline Bar (EXACT pixel grammar of Nitish Rajput #1 Short: black bar + #F8F808 yellow pill!) */}
      {st.bannerOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            backgroundColor: "#080808",
            paddingTop: 58,
            paddingBottom: 24,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: st.bannerOpacity,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              color: "#FFFFFF",
              fontFamily: FONT_DISPLAY,
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
            }}
          >
            ONE SHIP BLOCKED
          </div>
          <div
            style={{
              backgroundColor: "#F8F808",
              color: "#080808",
              padding: "8px 34px",
              marginTop: 12,
              fontFamily: FONT_DISPLAY,
              fontSize: 84,
              fontWeight: 900,
              lineHeight: 1.0,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
            }}
          >
            $9.6B A DAY
          </div>
        </div>
      )}

      {/* Subtle Crisp White Whip-Cut Flash @ f 484 (4 frames) */}
      {st.whipFlash > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFF9E6",
            opacity: st.whipFlash * 0.72,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
