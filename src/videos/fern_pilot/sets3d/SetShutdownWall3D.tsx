import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import {
  CAMERA,
  FONT_MONO,
  PALETTE,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
} from "../worldBible";
import {
  createBreakerPanelTexture,
  createConcreteTexture,
  createFloorGridTexture,
} from "./proceduralTextures";
import { VolumetricShaft } from "./VolumetricShaft";

export interface SetShutdownWall3DProps {
  mode: "bypass" | "monitored";
  localFrame: number;
  durationFrames: number;
}

const ShutdownWallInner: React.FC<SetShutdownWall3DProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = easeInOutCubic(t);

  const concrete = useMemo(() => createConcreteTexture(41, PALETTE.concreteDark, 2, 2), []);
  const floorTex = useMemo(() => createFloorGridTexture(29, 4, 4), []);
  const breakerTex = useMemo(() => createBreakerPanelTexture(), []);

  // Main conduit path (killed by switch) vs bypass path curving AROUND the breaker!
  const bypassCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.72, -1.78),
        new THREE.Vector3(0.0, 0.98, -1.78),
        new THREE.Vector3(0.82, 1.06, -1.76),
        new THREE.Vector3(0.98, 1.72, -1.76),
        new THREE.Vector3(0.86, 2.38, -1.76),
        new THREE.Vector3(0.0, 2.52, -1.78),
        new THREE.Vector3(0.0, 2.95, -1.78),
      ]),
    [],
  );
  const bypassGeo = useMemo(() => new THREE.TubeGeometry(bypassCurve, 56, 0.032, 10, false), [bypassCurve]);

  const pulsePoint = bypassCurve.getPointAt(clamp01(0.08 + t * 0.88));
  const pulseTrail1 = bypassCurve.getPointAt(clamp01(0.04 + t * 0.88));

  // Camera splines
  const camCurve = useMemo(() => {
    if (mode === "monitored") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.35, 1.65, 1.55),
        new THREE.Vector3(-0.92, 2.45, 0.92),
        new THREE.Vector3(-0.42, 3.02, 0.25),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 1.58, 1.35),
      new THREE.Vector3(-0.22, 1.68, 0.98),
      new THREE.Vector3(0.45, 1.76, 0.65),
    ]);
  }, [mode]);

  const lookCurve = useMemo(() => {
    if (mode === "monitored") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.15, 2.85, -1.45),
        new THREE.Vector3(0.28, 3.55, -1.55),
        new THREE.Vector3(0.35, 3.88, -1.62),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.62, -1.8),
      new THREE.Vector3(0.28, 1.68, -1.8),
      new THREE.Vector3(0.55, 1.74, -1.8),
    ]);
  }, [mode]);

  camera.position.copy(camCurve.getPointAt(e));
  camera.lookAt(lookCurve.getPointAt(e));

  // Dome camera rotates down toward desk during "monitored"
  const domeYaw = mode === "monitored" ? -0.35 + e * 0.65 : -0.1;
  const recPulse = 0.65 + 0.35 * Math.sin(localFrame * 0.32);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      floorTex.dispose();
      breakerTex.dispose();
      bypassGeo.dispose();
    };
  }, [concrete, floorTex, breakerTex, bypassGeo]);

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, 0.085]} />

      <hemisphereLight args={[PALETTE.coolFill, "#1C1610", 0.92]} />
      <directionalLight position={[-4.5, 5.5, 3.5]} intensity={3.2} color={PALETTE.tungstenKey} />
      <directionalLight position={[5.2, 3.0, 1.8]} intensity={2.9} color={PALETTE.tealRim} />
      {mode === "bypass" && (
        <pointLight
          position={[pulsePoint.x, pulsePoint.y, -1.25]}
          intensity={5.4}
          distance={5.5}
          decay={1.6}
          color={PALETTE.amber}
        />
      )}
      {mode === "monitored" && (
        <pointLight
          position={[0.35, 3.65, -1.25]}
          intensity={4.5 * recPulse}
          distance={6}
          decay={1.6}
          color={PALETTE.tealSoft}
        />
      )}

      {/* Architectural Wall + Floor */}
      <mesh position={[0, 2.2, -2.0]}>
        <boxGeometry args={[10, 5.6, 0.35]} />
        <meshStandardMaterial map={concrete.map} bumpMap={concrete.bumpMap} bumpScale={0.05} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial map={floorTex} roughness={0.86} metalness={0.14} />
      </mesh>
      {/* Ceiling soffit */}
      <mesh position={[0, 4.35, 0.5]}>
        <boxGeometry args={[10, 0.35, 8]} />
        <meshStandardMaterial color="#0F141D" roughness={0.92} />
      </mesh>

      {/* Main vertical steel conduit entering/exiting breaker box */}
      <mesh position={[0, 1.78, -1.78]}>
        <cylinderGeometry args={[0.045, 0.045, 3.56, 12]} />
        <meshStandardMaterial color="#2A3342" roughness={0.55} metalness={0.62} />
      </mesh>
      <mesh position={[-0.68, 1.78, -1.79]}>
        <cylinderGeometry args={[0.025, 0.025, 3.56, 10]} />
        <meshStandardMaterial color="#1C2330" roughness={0.65} metalness={0.5} />
      </mesh>

      {/* Recessed matte anodized SHUTDOWN Breaker Box */}
      <group position={[0, 1.65, -1.72]}>
        <mesh>
          <boxGeometry args={[1.08, 1.08, 0.22]} />
          <meshStandardMaterial color="#181F2B" roughness={0.58} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.115]}>
          <planeGeometry args={[1.0, 1.0]} />
          <meshStandardMaterial map={breakerTex} roughness={0.66} metalness={0.35} />
        </mesh>
        {/* Physical red/brass breaker switch plate & lever */}
        <mesh position={[0, -0.05, 0.14]}>
          <boxGeometry args={[0.42, 0.36, 0.06]} />
          <meshStandardMaterial color="#11151D" roughness={0.6} metalness={0.55} />
        </mesh>
        <group position={[0, -0.08, 0.18]} rotation={[0.45, 0, 0]}>
          <mesh position={[0, 0.09, 0.06]}>
            <boxGeometry args={[0.26, 0.08, 0.14]} />
            <meshStandardMaterial color={PALETTE.crimson} roughness={0.52} metalness={0.28} />
          </mesh>
          <mesh position={[0, 0.09, 0.12]}>
            <boxGeometry args={[0.28, 0.03, 0.03]} />
            <meshStandardMaterial color="#C88B2E" roughness={0.4} metalness={0.75} />
          </mesh>
        </group>
      </group>

      {/* Secondary Frosted Glass Bypass Housing mounted right of breaker */}
      <mesh position={[0.92, 1.72, -1.75]}>
        <boxGeometry args={[0.42, 1.56, 0.08]} />
        <meshStandardMaterial
          color="#3A4C5E"
          transparent
          opacity={0.3}
          roughness={0.32}
          metalness={0.25}
        />
      </mesh>

      {/* Glowing Amber Bypass Conduit rerouting AROUND the shutdown switch */}
      <mesh geometry={bypassGeo}>
        <meshStandardMaterial
          color={PALETTE.amber}
          emissive={PALETTE.amber}
          emissiveIntensity={mode === "bypass" ? 1.35 : 0.4}
          roughness={0.35}
        />
      </mesh>
      {mode === "bypass" && (
        <>
          <mesh position={pulsePoint}>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshBasicMaterial color={PALETTE.amberSoft} />
          </mesh>
          <mesh position={pulseTrail1}>
            <sphereGeometry args={[0.044, 10, 10]} />
            <meshBasicMaterial color={PALETTE.amber} />
          </mesh>
        </>
      )}

      {/* Overhead Security Dome Camera (hero focal subject in "monitored" mode) */}
      <group position={[0.35, 4.12, -1.55]} rotation={[0, domeYaw, 0]}>
        {/* Mounting ceiling ring */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.26, 0.3, 0.12, 24]} />
          <meshStandardMaterial color="#181F2B" roughness={0.55} metalness={0.58} />
        </mesh>
        {/* Smoked glass dome */}
        <mesh position={[0, -0.06, 0]}>
          <sphereGeometry args={[0.21, 24, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
          <meshStandardMaterial color="#10151E" roughness={0.22} metalness={0.75} />
        </mesh>
        {/* Lens barrel pointing slightly down toward camera */}
        <group position={[0, -0.09, 0.14]} rotation={[0.92, -0.22, 0]}>
          <mesh>
            <cylinderGeometry args={[0.088, 0.098, 0.15, 20]} />
            <meshStandardMaterial color="#10151E" roughness={0.32} metalness={0.82} />
          </mesh>
          {/* Dark optical lens glass */}
          <mesh position={[0, -0.078, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[0.068, 24]} />
            <meshBasicMaterial color="#162230" />
          </mesh>
          {/* Crisp crimson optical recording ring */}
          <mesh position={[0, -0.081, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
            <torusGeometry args={[0.072, 0.011, 10, 28]} />
            <meshBasicMaterial
              color={mode === "monitored" ? "#FF5252" : PALETTE.tealRim}
            />
          </mesh>
          {/* Active REC indicator LED */}
          <mesh position={[0.125, -0.02, 0.04]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshBasicMaterial color={mode === "monitored" ? "#FF5252" : "#3A4456"} />
          </mesh>
        </group>
      </group>

      {/* Subtle volumetric light cone washing across breaker or scanning down from camera */}
      {mode === "bypass" ? (
        <VolumetricShaft
          position={[-0.25, 2.2, -0.95]}
          rotation={[0, 0, -0.22]}
          topRadius={0.25}
          bottomRadius={1.9}
          height={4.2}
          color={PALETTE.tungstenKey}
          opacity={0.14}
          localFrame={localFrame}
        />
      ) : (
        <VolumetricShaft
          position={[0.35, 2.45, -0.55]}
          rotation={[0.42, 0, 0]}
          topRadius={0.08}
          bottomRadius={1.45}
          height={3.6}
          color={PALETTE.tealSoft}
          opacity={0.16 * recPulse}
          localFrame={localFrame}
        />
      )}
    </>
  );
};

export const SetShutdownWall3D: React.FC<SetShutdownWall3DProps> = (props) => {
  const { width, height } = useVideoConfig();
  const labelOp = easeOutCubic(clamp01((props.localFrame - 10) / 14));

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", backgroundColor: PALETTE.void }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows={false}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: CAMERA.fovNarrow, near: CAMERA.near, far: CAMERA.far }}
      >
        <ShutdownWallInner {...props} />
      </ThreeCanvas>

      <div
        style={{
          position: "absolute",
          top: 86,
          left: 92,
          opacity: labelOp * 0.92,
          display: "flex",
          alignItems: "center",
          gap: 12,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: props.mode === "monitored" ? PALETTE.crimsonGlow : PALETTE.amber,
          }}
        />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: "0.18em",
            color: PALETTE.paperInk,
            textShadow: "0 2px 10px rgba(0,0,0,0.92)",
          }}
        >
          {props.mode === "monitored" ? "OPTICAL MONITOR · ACTIVE" : "OVERRIDE ROUTE · DETECTED"}
        </span>
      </div>
    </div>
  );
};
