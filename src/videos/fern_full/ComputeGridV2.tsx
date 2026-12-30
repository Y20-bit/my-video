import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EXPO_OUT_SETTLE, HEAVY_CINEMA_DRIFT } from "../fern_pilot_v2/motionCurves";
import { FONT_MONO, PALETTE, clamp01, lerp, seg } from "../fern_pilot_v2/worldBible";

export type ComputePhase = "swarm" | "overclock" | "funnel";

export interface ComputeGridV2Props {
  phase: ComputePhase;
  stamp?: string;
  localFrame: number;
  durationFrames: number;
  shiftFrame?: number;
}

/**
 * Swangle-safe Cold Case Silicon 3D hyperscale compute grid (`b088`, `b092`, `b145`).
 * Pure matte anodized slate monoliths + restrained amber/crimson data conduits +
 * volumetric glow shells. Uses layered directional/rim lighting + ACES Filmic tone mapping.
 */
const ComputeGridInner: React.FC<{
  phase: ComputePhase;
  localFrame: number;
  durationFrames: number;
  shiftFrame?: number;
}> = ({ phase, localFrame, durationFrames, shiftFrame }) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = HEAVY_CINEMA_DRIFT(t);
  const shiftT = shiftFrame !== undefined ? clamp01((localFrame - shiftFrame) / 36) : 0;

  const isOverclock = phase === "overclock";
  const isFunnel = phase === "funnel";

  // Smooth curved camera motion (zero flat linear pans!)
  const camCurve = useMemo(() => {
    if (isFunnel) {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-12.2, 10.6, 16.5),
        new THREE.Vector3(-3.5, 7.6, 14.2),
        new THREE.Vector3(3.6, 5.8, 12.6),
      ]);
    }
    if (isOverclock) {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-8.2, 5.4, 11.4),
        new THREE.Vector3(0.0, 6.4, 10.0),
        new THREE.Vector3(7.4, 4.8, 9.2),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-7.6, 5.2, 12.8),
      new THREE.Vector3(-1.2, 7.6, 14.2),
      new THREE.Vector3(5.8, 9.8, 15.6),
    ]);
  }, [isFunnel, isOverclock]);

  const lookY = isFunnel ? lerp(1.2, 1.85, shiftT) : isOverclock ? 1.4 : lerp(0.8, 1.5, e);
  camera.position.copy(camCurve.getPointAt(e));
  camera.lookAt(0, lookY, 0);

  const towers = useMemo(() => {
    const out: Array<{ x: number; z: number; h: number; hot: boolean; seed: number }> = [];
    for (let gx = -5; gx <= 5; gx++) {
      for (let gz = -5; gz <= 5; gz++) {
        if (Math.abs(gx) === 0 && Math.abs(gz) === 0 && isFunnel) continue;
        const d = Math.hypot(gx, gz);
        if (d > 5.7 || (d > 3.2 && (Math.abs(gx) + Math.abs(gz)) % 2 === 1)) continue;
        const s = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
        const h = 0.75 + (1 - d / 6.2) * 3.1 + s * 1.35;
        const hot = d < 2.0 || s > 0.79;
        out.push({ x: gx * 1.25, z: gz * 1.25, h, hot, seed: s });
      }
    }
    return out;
  }, [isFunnel]);

  const arcs = useMemo(() => {
    const origin = new THREE.Vector3(0, isFunnel ? 3.8 : 3.9, 0);
    const hubs = [
      new THREE.Vector3(-3.75, 2.3, -2.5),
      new THREE.Vector3(3.75, 2.6, -1.25),
      new THREE.Vector3(-2.5, 2.0, 3.75),
      new THREE.Vector3(2.5, 2.2, 3.75),
      new THREE.Vector3(0, 2.4, -5.0),
      new THREE.Vector3(5.0, 1.9, 1.25),
      new THREE.Vector3(-5.0, 1.9, 1.25),
      new THREE.Vector3(0, 2.1, 5.0),
    ];
    return hubs.map((h, i) => {
      const start = isFunnel ? h : origin;
      const end = isFunnel ? origin : h;
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += 1.6 + (i % 3) * 0.55;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      return {
        curve,
        geo: new THREE.TubeGeometry(curve, 34, isFunnel ? 0.055 : 0.042, 8, false),
        hot: i % 2 === 0,
      };
    });
  }, [isFunnel]);

  useEffect(() => () => arcs.forEach((a) => a.geo.dispose()), [arcs]);

  const primaryHex = isOverclock ? PALETTE.crimsonGlow : PALETTE.amber;
  const secondaryHex = isFunnel ? PALETTE.amberSoft : PALETTE.tealSoft;
  const ringOpacity = isOverclock ? lerp(0.88, 0.14, shiftT) : 0.72;
  const pulseRate = isOverclock ? 0.28 : 0.12;
  const corePulse = 1 + 0.14 * Math.sin(localFrame * (isOverclock ? 0.26 : 0.12));

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, 0.042]} />

      <hemisphereLight args={[PALETTE.coolFill, "#16120D", 0.92]} />
      <directionalLight position={[9, 14, 7]} intensity={2.4} color={PALETTE.tungstenKey} />
      <directionalLight position={[-10, 6, -8]} intensity={1.9} color={PALETTE.tealBright} />
      <pointLight
        position={[0, 4.6, 0]}
        intensity={isFunnel ? 15 * corePulse : 11 * corePulse}
        distance={22}
        decay={1.4}
        color={primaryHex}
      />

      {/* Matte anodized steel floor slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#10151E" roughness={0.78} metalness={0.28} />
      </mesh>
      <gridHelper
        args={[28, 28, isOverclock ? "#5C1B22" : "#283548", "#17202D"]}
        position={[0, 0.015, 0]}
      />

      {/* Compute cluster towers */}
      {towers.map((tw, i) => {
        const pulse = 0.6 + 0.4 * Math.sin(localFrame * pulseRate + tw.seed * 14);
        const stripCol = tw.hot ? primaryHex : secondaryHex;
        const dimFactor = isFunnel ? lerp(1.0, 0.42, shiftT) : 1.0;
        return (
          <group key={i} position={[tw.x, tw.h / 2, tw.z]}>
            <mesh>
              <boxGeometry args={[0.66, tw.h, 0.66]} />
              <meshStandardMaterial color="#1A2230" roughness={0.46} metalness={0.56} />
            </mesh>
            <mesh position={[0, 0, 0.34]}>
              <boxGeometry args={[0.065, tw.h * 0.86, 0.02]} />
              <meshBasicMaterial
                color={stripCol}
                transparent
                opacity={clamp01((0.35 + 0.55 * pulse) * dimFactor)}
              />
            </mesh>
            <mesh position={[0, tw.h / 2 + 0.02, 0]}>
              <boxGeometry args={[0.58, 0.035, 0.58]} />
              <meshBasicMaterial
                color={tw.hot ? (isOverclock ? "#FF9498" : PALETTE.amberBright) : "#2C394E"}
                transparent
                opacity={dimFactor}
              />
            </mesh>
          </group>
        );
      })}

      {/* Funnel phase central single-origin monolith */}
      {isFunnel && (
        <group position={[0, 0, 0]}>
          <mesh position={[0, 2.15, 0]}>
            <cylinderGeometry args={[0.82, 1.06, 4.3, 32]} />
            <meshStandardMaterial
              color="#2A3342"
              metalness={0.78}
              roughness={0.28}
              emissive="#472804"
              emissiveIntensity={0.45 + shiftT * 0.6}
            />
          </mesh>
          <mesh position={[0, 3.85, 0]} scale={[corePulse, corePulse, corePulse]}>
            <sphereGeometry args={[0.68, 24, 24]} />
            <meshBasicMaterial color={PALETTE.amberBright} />
          </mesh>
          <mesh position={[0, 3.85, 0]} scale={[corePulse * 1.9, corePulse * 1.9, corePulse * 1.9]}>
            <sphereGeometry args={[0.68, 20, 20]} />
            <meshBasicMaterial
              color={PALETTE.amber}
              transparent
              opacity={0.22 + shiftT * 0.14}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}

      {/* Inspection ring fading out during overclock */}
      {isOverclock && (
        <mesh position={[0, 2.2, 0]} rotation={[Math.PI * 0.5, 0, localFrame * 0.008]}>
          <torusGeometry args={[5.8, 0.055, 12, 96]} />
          <meshBasicMaterial color={PALETTE.tealSoft} transparent opacity={ringOpacity} />
        </mesh>
      )}

      {/* Data conduit arcs + traveling pulse beads */}
      {arcs.map((a, i) => {
        const u = ((localFrame * (isOverclock ? 0.028 : 0.012) + i * 0.17) % 1);
        const bead = a.curve.getPointAt(isFunnel ? u : (1 - u));
        return (
          <React.Fragment key={i}>
            <mesh geometry={a.geo}>
              <meshBasicMaterial
                color={a.hot ? primaryHex : secondaryHex}
                transparent
                opacity={isFunnel ? 0.58 + shiftT * 0.25 : 0.48}
              />
            </mesh>
            <mesh position={bead}>
              <sphereGeometry args={[0.11, 10, 10]} />
              <meshBasicMaterial color={a.hot ? PALETTE.amberBright : PALETTE.tealBright} />
            </mesh>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const ComputeGridV2: React.FC<ComputeGridV2Props> = ({
  phase,
  stamp,
  localFrame,
  durationFrames,
  shiftFrame,
}) => {
  const { width, height } = useVideoConfig();
  const labelOp = EXPO_OUT_SETTLE(seg(localFrame, 2, 16));
  const accentHex = phase === "overclock" ? PALETTE.crimsonGlow : PALETTE.amber;
  const subLabel =
    phase === "swarm"
      ? "CONTINUOUS PARALLEL EXECUTION"
      : phase === "overclock"
        ? "HUMAN OVERSIGHT BANDWIDTH EXCEEDED"
        : "ALL COMPUTE TRACES BACK TO ONE SUPPLY CHAIN";

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.void, overflow: "hidden" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows={false}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: 38, near: 0.2, far: 120 }}
      >
        <ComputeGridInner
          phase={phase}
          localFrame={localFrame}
          durationFrames={durationFrames}
          shiftFrame={shiftFrame}
        />
      </ThreeCanvas>

      {/* Clean padded top editorial label strip (zero top-edge clipping!) */}
      {stamp && (
        <div
          style={{
            position: "absolute",
            top: 70,
            left: 86,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            padding: "16px 26px 16px 22px",
            backgroundColor: "rgba(11, 14, 20, 0.72)",
            borderLeft: `4px solid ${accentHex}`,
            opacity: labelOp,
            transform: `translateY(${((1 - labelOp) * 14).toFixed(1)}px)`,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: PALETTE.paperInk,
            }}
          >
            {stamp}
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              letterSpacing: "0.14em",
              color: PALETTE.amberSoft,
              opacity: phase === "overclock" ? 0.92 : 0.78,
            }}
          >
            {subLabel}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
