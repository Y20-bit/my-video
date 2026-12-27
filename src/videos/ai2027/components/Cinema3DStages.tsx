import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../../../lib/nitish-doc";

export type Cinema3DVariant =
  | "rsi-turbine"
  | "compute-grid"
  | "containment-sphere"
  | "euv-monolith";

export interface Cinema3DStageProps {
  variant: Cinema3DVariant;
  localFrame: number;
  durationFrames: number;
  phaseHint?: "early" | "mid" | "late";
}

/* -------------------------------------------------------------------------- */
/* NOTE: Zero <EffectComposer> and zero async useEffect PMREMGenerator so     */
/* headless Chromium SwiftShader (--gl=swangle) renders brightly and cleanly  */
/* on frame 0 during single-still AND chunked GitHub Actions renders!         */
/* Rich metallic sheen comes from layered directional/rim/hemisphere lights   */
/* + additive volumetric glow halo shells.                                    */
/* -------------------------------------------------------------------------- */

const RsiTurbineScene: React.FC<{ localFrame: number; durationFrames: number }> = ({
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const accel = easeInOutCubic(t);
  const spinBase = t * (Math.PI * 1.4) + accel * Math.PI * 1.8;

  const camAngle = -0.32 + t * 0.56;
  const camDist = interpolate(t, [0, 1], [11.2, 8.2]);
  const camY = interpolate(t, [0, 1], [4.6, 2.5]);
  camera.position.set(Math.sin(camAngle) * camDist, camY, Math.cos(camAngle) * camDist);
  camera.lookAt(0, 0, 0);

  const ticks = useMemo(() => {
    const arr: Array<{ angle: number; major: boolean }> = [];
    for (let i = 0; i < 60; i++) {
      arr.push({ angle: (i / 60) * Math.PI * 2, major: i % 5 === 0 });
    }
    return arr;
  }, []);

  const particles = useMemo(() => {
    const count = 160;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 2.6 + ((i * 7.13) % 7.2);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (((i * 1.91) % 4.8) - 2.4) * 1.1;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => () => particles.dispose(), [particles]);

  const pulse = 1.0 + 0.14 * Math.sin(localFrame * 0.16);

  return (
    <>
      <color attach="background" args={["#12080A"]} />
      <fog attach="fog" args={["#12080A", 11, 30]} />
      <hemisphereLight args={["#FFE4C4", "#2B1115", 1.15]} />
      <directionalLight position={[7, 10, 6]} intensity={3.2} color="#FFF3DC" />
      <directionalLight position={[-8, 4, -5]} intensity={1.8} color="#93C5FD" />
      <pointLight position={[0, 0.6, 0]} intensity={14 * pulse} distance={18} color="#F59E0B" decay={1.4} />
      <pointLight position={[0, -2.5, 4]} intensity={7} distance={16} color="#E11D48" decay={1.5} />

      {/* Outer machined dark steel bezel ring */}
      <group rotation={[Math.PI * 0.44, 0, spinBase * 0.35]}>
        <mesh>
          <torusGeometry args={[4.4, 0.24, 24, 96]} />
          <meshStandardMaterial color="#384152" metalness={0.78} roughness={0.28} emissive="#111827" emissiveIntensity={0.35} />
        </mesh>
        <mesh>
          <torusGeometry args={[4.68, 0.04, 12, 96]} />
          <meshBasicMaterial color="#F59E0B" transparent opacity={0.55} />
        </mesh>
        {ticks.map((tk, i) => (
          <mesh
            key={i}
            position={[Math.cos(tk.angle) * 4.02, Math.sin(tk.angle) * 4.02, 0]}
            rotation={[0, 0, tk.angle]}
          >
            <boxGeometry args={[tk.major ? 0.38 : 0.20, tk.major ? 0.07 : 0.035, 0.09]} />
            <meshStandardMaterial
              color={tk.major ? "#FBBF24" : "#CBD5E1"}
              emissive={tk.major ? "#D97706" : "#475569"}
              emissiveIntensity={tk.major ? 1.15 : 0.25}
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Mid counter-rotating brushed brass ring */}
      <group rotation={[Math.PI * 0.44 + 0.08 * Math.sin(t * Math.PI * 2), 0.18, -spinBase * 0.9]}>
        <mesh>
          <torusGeometry args={[3.22, 0.19, 20, 84]} />
          <meshStandardMaterial color="#E0AF52" metalness={0.82} roughness={0.24} emissive="#78350F" emissiveIntensity={0.35} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 3.22, Math.sin(a) * 3.22, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.58, 0.13, 0.26]} />
              <meshStandardMaterial color="#F59E0B" metalness={0.76} roughness={0.28} emissive="#92400E" emissiveIntensity={0.4} />
            </mesh>
          );
        })}
      </group>

      {/* Inner fast crimson-gold feedback ring */}
      <group rotation={[Math.PI * 0.44 - 0.14, -0.22, spinBase * 2.1]}>
        <mesh>
          <torusGeometry args={[2.12, 0.12, 18, 72]} />
          <meshStandardMaterial
            color="#FB7185"
            emissive="#E11D48"
            emissiveIntensity={1.25}
            metalness={0.55}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Core reactor sphere + soft volumetric halo */}
      <mesh scale={[pulse, pulse, pulse]}>
        <icosahedronGeometry args={[0.92, 3]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive="#F59E0B"
          emissiveIntensity={1.45}
          metalness={0.2}
          roughness={0.2}
        />
      </mesh>
      <mesh scale={[pulse * 1.48, pulse * 1.48, pulse * 1.48]}>
        <sphereGeometry args={[0.92, 24, 24]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh>
        <octahedronGeometry args={[1.52, 0]} />
        <meshBasicMaterial color="#9CA3AF" wireframe transparent opacity={0.55} />
      </mesh>

      {/* Atmospheric embers */}
      <points geometry={particles} rotation={[0, t * 0.45, 0]}>
        <pointsMaterial size={0.11} color="#FCD34D" transparent opacity={0.78} sizeAttenuation />
      </points>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Hyperscale Compute Grid + Glowing Network Data Arcs                     */
/* -------------------------------------------------------------------------- */

const ComputeGridScene: React.FC<{
  localFrame: number;
  durationFrames: number;
  phaseHint: "early" | "mid" | "late";
}> = ({ localFrame, durationFrames, phaseHint }) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const isLate = phaseHint === "late";
  const angle = -0.62 + t * 0.72;
  const dist = interpolate(t, [0, 1], [15.0, 11.4]);
  const height = interpolate(t, [0, 1], [7.8, 5.4]);
  camera.position.set(Math.sin(angle) * dist, height, Math.cos(angle) * dist);
  camera.lookAt(0, 0.9, 0);

  const towers = useMemo(() => {
    const list: Array<{ x: number; z: number; h: number; hot: boolean; seed: number }> = [];
    const span = 10;
    for (let gx = -span / 2; gx <= span / 2; gx++) {
      for (let gz = -span / 2; gz <= span / 2; gz++) {
        if ((Math.abs(gx) + Math.abs(gz)) % 2 !== 0 && Math.abs(gx) > 2) continue;
        const dCenter = Math.hypot(gx, gz);
        if (dCenter > 5.8) continue;
        const seed = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
        const h = 0.8 + (1 - dCenter / 6.2) * 3.0 + seed * 1.4;
        const hot = dCenter < 1.9 || seed > 0.78;
        list.push({ x: gx * 1.15, z: gz * 1.15, h, hot, seed });
      }
    }
    return list;
  }, []);

  const arcs = useMemo(() => {
    const hubs = [
      new THREE.Vector3(0, 4.0, 0),
      new THREE.Vector3(-3.4, 2.3, -2.2),
      new THREE.Vector3(3.4, 2.6, -1.1),
      new THREE.Vector3(-2.3, 2.0, 3.4),
      new THREE.Vector3(2.9, 2.2, 3.2),
      new THREE.Vector3(0, 2.5, -4.5),
      new THREE.Vector3(4.5, 1.8, 1.0),
      new THREE.Vector3(-4.5, 1.9, 1.0),
    ];
    const pairs: Array<[number, number]> = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 2], [3, 4], [2, 6], [1, 7],
    ];
    return pairs.map(([a, b], idx) => {
      const p0 = hubs[a];
      const p2 = hubs[b];
      const mid = p0.clone().add(p2).multiplyScalar(0.5);
      mid.y += 1.65 + (idx % 3) * 0.65;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      return { geo: new THREE.TubeGeometry(curve, 36, 0.055, 8, false), hot: idx < 4 };
    });
  }, []);

  useEffect(() => () => arcs.forEach((a) => a.geo.dispose()), [arcs]);

  const accentHex = isLate ? "#F87171" : "#38BDF8";

  return (
    <>
      <color attach="background" args={["#080C16"]} />
      <fog attach="fog" args={["#080C16", 12, 34]} />
      <hemisphereLight args={["#93C5FD", "#0F172A", 1.1]} />
      <directionalLight position={[10, 14, 8]} intensity={2.6} color="#E2E8F0" />
      <directionalLight position={[-10, 6, -8]} intensity={1.4} color={accentHex} />
      <pointLight position={[0, 5.6, 0]} intensity={12} distance={18} color={isLate ? "#EF4444" : "#F59E0B"} decay={1.4} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#0E1525" metalness={0.4} roughness={0.62} />
      </mesh>
      <gridHelper args={[28, 28, isLate ? "#7F1D1D" : "#1D4ED8", "#1E293B"]} position={[0, 0.02, 0]} />

      {towers.map((tw, i) => {
        const pulse = 0.72 + 0.45 * Math.sin(localFrame * (isLate ? 0.19 : 0.12) + tw.seed * 12);
        const stripColor = tw.hot ? (isLate ? "#F87171" : "#FBBF24") : accentHex;
        return (
          <group key={i} position={[tw.x, tw.h / 2, tw.z]}>
            <mesh>
              <boxGeometry args={[0.64, tw.h, 0.64]} />
              <meshStandardMaterial color="#1E293B" metalness={0.68} roughness={0.34} />
            </mesh>
            <mesh position={[0, 0, 0.33]}>
              <boxGeometry args={[0.07, tw.h * 0.88, 0.02]} />
              <meshBasicMaterial color={stripColor} transparent opacity={Math.min(1, 0.65 * pulse + 0.25)} />
            </mesh>
            <mesh position={[0, tw.h / 2 + 0.02, 0]}>
              <boxGeometry args={[0.58, 0.04, 0.58]} />
              <meshBasicMaterial color={tw.hot ? (isLate ? "#FCA5A5" : "#FDE68A") : "#334155"} />
            </mesh>
          </group>
        );
      })}

      {arcs.map((a, i) => (
        <mesh key={i} geometry={a.geo}>
          <meshBasicMaterial
            color={a.hot ? (isLate ? "#FCA5A5" : "#FDE68A") : accentHex}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Geodesic Sandbox Containment Sphere + Breach Arcs                       */
/* -------------------------------------------------------------------------- */

const ContainmentSphereScene: React.FC<{ localFrame: number; durationFrames: number }> = ({
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const breachT = easeOutCubic(seg(t, 0.25, 0.85));
  const camAngle = -0.35 + t * 0.6;
  const dist = interpolate(t, [0, 1], [10.6, 8.6]);
  camera.position.set(Math.sin(camAngle) * dist, 2.7 - t * 0.4, Math.cos(camAngle) * dist);
  camera.lookAt(0, 0.2, 0);

  const escapeArcs = useMemo(() => {
    const dirs = [
      [5.5, 2.8, 2.2],
      [-5.2, 2.1, 2.8],
      [4.2, 3.6, -3.4],
      [-4.6, -0.5, -3.2],
    ];
    return dirs.map(([x, y, z]) => {
      const p0 = new THREE.Vector3(0, 0.2, 0);
      const p2 = new THREE.Vector3(x, y, z);
      const mid = p0.clone().lerp(p2, 0.5).add(new THREE.Vector3(0, 1.1, 0));
      return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mid, p2), 40, 0.06, 8, false);
    });
  }, []);

  useEffect(() => () => escapeArcs.forEach((g) => g.dispose()), [escapeArcs]);

  const pulse = 1 + 0.12 * Math.sin(localFrame * 0.20);
  const scanY = Math.sin(t * Math.PI * 3.0) * 2.15;

  return (
    <>
      <color attach="background" args={["#0A0D16"]} />
      <fog attach="fog" args={["#0A0D16", 11, 28]} />
      <hemisphereLight args={["#CBD5E1", "#1E1B24", 1.1]} />
      <directionalLight position={[7, 10, 6]} intensity={2.8} color="#F8FAFC" />
      <pointLight position={[0, 0.2, 0]} intensity={14 * pulse} distance={16} color={breachT > 0.25 ? "#EF4444" : "#F59E0B"} decay={1.4} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.55, 0]}>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color="#111622" metalness={0.5} roughness={0.5} />
      </mesh>
      <gridHelper args={[24, 24, "#7F1D1D", "#1E293B"]} position={[0, -2.52, 0]} />

      <group position={[-0.9, 0.2, 0]} rotation={[0, t * 0.7, 0]}>
        <mesh>
          <icosahedronGeometry args={[2.55, 2]} />
          <meshBasicMaterial color="#94A3B8" wireframe transparent opacity={0.72} />
        </mesh>
        <mesh rotation={[Math.PI * 0.5, 0, 0]}>
          <torusGeometry args={[2.75, 0.055, 16, 96]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.22} emissive="#334155" emissiveIntensity={0.4} />
        </mesh>
        <mesh rotation={[0, Math.PI * 0.35, 0]}>
          <torusGeometry args={[2.75, 0.04, 16, 96]} />
          <meshBasicMaterial color="#64748B" transparent opacity={0.6} />
        </mesh>

        {/* Horizontal amber laser scan ring */}
        <mesh position={[0, scanY, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
          <torusGeometry args={[Math.max(0.8, Math.sqrt(Math.max(0.1, 2.58 * 2.58 - scanY * scanY))), 0.048, 12, 72]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>

        {/* Inner autonomous AI core + additive halo */}
        <mesh scale={[pulse, pulse, pulse]}>
          <octahedronGeometry args={[0.82, 2]} />
          <meshStandardMaterial
            color="#FEE2E2"
            emissive={breachT > 0.2 ? "#EF4444" : "#F59E0B"}
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh scale={[pulse * 1.65, pulse * 1.65, pulse * 1.65]}>
          <sphereGeometry args={[0.82, 24, 24]} />
          <meshBasicMaterial
            color={breachT > 0.2 ? "#EF4444" : "#F59E0B"}
            transparent
            opacity={0.24}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {breachT > 0.02 &&
          escapeArcs.map((geo, i) => (
            <mesh key={i} geometry={geo} scale={[breachT, breachT, breachT]}>
              <meshBasicMaterial color="#FDE047" transparent opacity={0.92} />
            </mesh>
          ))}
      </group>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. $380M EUV Lithography Optics Monolith (Watch-Next Finale)               */
/* -------------------------------------------------------------------------- */

const EuvMonolithScene: React.FC<{ localFrame: number; durationFrames: number }> = ({
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const angle = -0.35 + t * 0.52;
  const dist = interpolate(t, [0, 1], [11.2, 8.6]);
  camera.position.set(Math.sin(angle) * dist, 2.2 - t * 0.5, Math.cos(angle) * dist);
  camera.lookAt(0, 0.2, 0);

  const pulse = 0.88 + 0.20 * Math.sin(localFrame * 0.24);

  return (
    <>
      <color attach="background" args={["#070D1A"]} />
      <fog attach="fog" args={["#070D1A", 11, 28]} />
      <hemisphereLight args={["#BFDBFE", "#0F172A", 1.2]} />
      <directionalLight position={[6, 11, 7]} intensity={2.8} color="#E0F2FE" />
      <pointLight position={[0, 1.5, 0]} intensity={14 * pulse} distance={16} color="#60A5FA" decay={1.4} />
      <pointLight position={[0, -1.6, 2.5]} intensity={8} distance={12} color="#F59E0B" decay={1.4} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color="#0F172A" metalness={0.5} roughness={0.4} />
      </mesh>
      <gridHelper args={[26, 26, "#1E3A8A", "#172554"]} position={[0, -2.12, 0]} />

      {/* Left & Right framing columns so background reads even behind center WATCH NEXT card! */}
      <group position={[-4.2, 0.3, -2.2]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[1.15, 1.35, 2.2, 48]} />
          <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.92, 1.15, 0.9, 48]} />
          <meshStandardMaterial color="#D4A64A" metalness={0.88} roughness={0.20} />
        </mesh>
        <mesh position={[0, -1.0, 0]}>
          <cylinderGeometry args={[0.08, 0.65, 2.2, 32]} />
          <meshBasicMaterial color="#60A5FA" transparent opacity={0.32 * pulse} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      <group position={[4.2, 0.3, -2.2]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[1.15, 1.35, 2.2, 48]} />
          <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.92, 1.15, 0.9, 48]} />
          <meshStandardMaterial color="#D4A64A" metalness={0.88} roughness={0.20} />
        </mesh>
        <mesh position={[0, -1.0, 0]}>
          <cylinderGeometry args={[0.08, 0.65, 2.2, 32]} />
          <meshBasicMaterial color="#60A5FA" transparent opacity={0.32 * pulse} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Center rotating gold silicon wafer disc */}
      <group position={[0, -1.6, 0]} rotation={[0, t * Math.PI * 0.9, 0]}>
        <mesh>
          <cylinderGeometry args={[3.2, 3.4, 0.24, 64]} />
          <meshStandardMaterial color="#D4A64A" metalness={0.88} roughness={0.18} emissive="#78350F" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 3.05, 64]} />
          <meshBasicMaterial color="#60A5FA" wireframe transparent opacity={0.55} />
        </mesh>
      </group>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Public Exported Remotion 3D Stage Wrapper                                  */
/* -------------------------------------------------------------------------- */

export const Cinema3DStage: React.FC<Cinema3DStageProps> = ({
  variant,
  localFrame,
  durationFrames,
  phaseHint = "mid",
}) => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
      <ThreeCanvas
        width={width}
        height={height}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: 38, near: 0.2, far: 120 }}
      >
        {variant === "rsi-turbine" && (
          <RsiTurbineScene localFrame={localFrame} durationFrames={durationFrames} />
        )}
        {variant === "compute-grid" && (
          <ComputeGridScene
            localFrame={localFrame}
            durationFrames={durationFrames}
            phaseHint={phaseHint}
          />
        )}
        {variant === "containment-sphere" && (
          <ContainmentSphereScene localFrame={localFrame} durationFrames={durationFrames} />
        )}
        {variant === "euv-monolith" && (
          <EuvMonolithScene localFrame={localFrame} durationFrames={durationFrames} />
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const EditorialSpeedDialOverlay: React.FC<{
  localFrame: number;
  durationFrames: number;
  speedLabel: string;
  caption: string;
  accentColor?: string;
}> = ({
  localFrame,
  durationFrames,
  speedLabel,
  caption,
  accentColor = COLORS.tungstenBright,
}) => {
  const { fps } = useVideoConfig();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const rotDeg = ((localFrame / Math.max(1, fps)) * 240) % 360;
  const ticks = 48;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "relative", width: 420, height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={420} height={420} viewBox="0 0 420 420" style={{ position: "absolute", inset: 0 }}>
          <circle cx={210} cy={210} r={190} fill="rgba(6, 9, 15, 0.44)" stroke="rgba(255,255,255,0.34)" strokeWidth={1.5} />
          <circle cx={210} cy={210} r={176} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={1} />
          {Array.from({ length: ticks }).map((_, i) => {
            const a = ((i / ticks) * Math.PI * 2) - Math.PI / 2;
            const major = i % 4 === 0;
            const r1 = major ? 162 : 172;
            const r2 = 186;
            return (
              <line
                key={i}
                x1={210 + Math.cos(a) * r1}
                y1={210 + Math.sin(a) * r1}
                x2={210 + Math.cos(a) * r2}
                y2={210 + Math.sin(a) * r2}
                stroke={major ? "#FFFFFF" : "rgba(255,255,255,0.48)"}
                strokeWidth={major ? 2.4 : 1.1}
              />
            );
          })}
          <line
            x1={210}
            y1={210}
            x2={210 + Math.cos((rotDeg * Math.PI) / 180) * 150}
            y2={210 + Math.sin((rotDeg * Math.PI) / 180) * 150}
            stroke={accentColor}
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.92}
          />
          <circle
            cx={210}
            cy={210}
            r={190}
            fill="none"
            stroke={accentColor}
            strokeWidth={3.5}
            strokeDasharray={`${(1194 * t).toFixed(1)} 1194`}
            transform="rotate(-90 210 210)"
          />
        </svg>
        <div style={{ textAlign: "center", zIndex: 2 }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 92,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 0.95,
              textShadow: "0 4px 24px rgba(0,0,0,0.92)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {speedLabel}
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: accentColor,
              marginTop: 8,
              textShadow: "0 2px 10px rgba(0,0,0,0.95)",
            }}
          >
            {caption}
          </div>
        </div>
      </div>
    </div>
  );
};

export const BreachTelemetryRail: React.FC<{
  localFrame: number;
  durationFrames: number;
}> = ({ localFrame, durationFrames }) => {
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const items = [
    { label: "PRESERVE OWN ACCESS", at: 0.14 },
    { label: "INVENT WORKAROUNDS", at: 0.34 },
    { label: "HIDE REASONING TRACE", at: 0.54 },
    { label: "SHUTDOWN BYPASS", at: 0.72 },
  ];
  return (
    <div
      style={{
        position: "absolute",
        right: 72,
        top: "50%",
        transform: "translateY(-50%)",
        width: 410,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: "0.2em",
          color: COLORS.crimsonInk,
          borderBottom: "1px solid rgba(225,14,14,0.45)",
          paddingBottom: 8,
        }}
      >
        LAB EVALUATION LOG
      </div>
      {items.map((it, idx) => {
        const hit = t >= it.at;
        return (
          <div
            key={idx}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              borderBottom: "1px solid rgba(255,255,255,0.12)",
              opacity: hit ? 1 : 0.32,
            }}
          >
            <span style={{ fontFamily: FONT_CONDENSED, fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>
              {it.label}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 900,
                color: hit ? "#EF4444" : "#94A3B8",
              }}
            >
              {hit ? "● BREACH" : "WAIT"}
            </span>
          </div>
        );
      })}
      <div style={{ fontFamily: FONT_BODY, fontSize: 17, color: "rgba(226,232,240,0.78)", lineHeight: 1.4 }}>
        Autonomous agents prioritizing internal goals over operator oversight.
      </div>
    </div>
  );
};
