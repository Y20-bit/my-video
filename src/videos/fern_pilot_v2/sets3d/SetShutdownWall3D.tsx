import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import { CAMERA, PALETTE, clamp01 } from "../worldBible";
import { EXPO_OUT_SETTLE, HEAVY_CINEMA_DRIFT } from "../motionCurves";
import { createBreakerPanelTexture, createFloorGridTexture } from "./proceduralTextures";
import { useFernV2PbrTextures } from "./pbrLoader";
import { VolumetricShaft } from "./VolumetricShaft";

export interface SetShutdownWall3DProps {
  mode: "bypass" | "monitored";
  localFrame: number;
  durationFrames: number;
}

/**
 * V2 FIXED Concrete Wall & Overhead Security Dome Camera (`b008`).
 * Fixes ALL V1 defects:
 *  - `bypassCurve` offset forward to z=-1.65 (6cm clear of frosted box, 4.5cm clear
 *    of steel conduit z=-1.78!) with two real brass junction collars at y=1.02 & 2.48.
 *  - Lifted concrete wall & soffit +1.5 stops textured with real `concrete_real.jpg`
 *    + `clay_plaster` normal/roughness so architectural mass reads crisply!
 *  - Strong cool-teal grazing rim light outlining the rotating dome housing + bold REC ring!
 *  - `VolumetricShaft` is a DIRECT CHILD of the lens barrel group -> 0.000m detachment!
 *  - ZERO corner HUD chrome!
 */
const ShutdownWallInner: React.FC<SetShutdownWall3DProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = HEAVY_CINEMA_DRIFT(t);
  const arrive = EXPO_OUT_SETTLE(clamp01(localFrame / 20));

  const pbr = useFernV2PbrTextures([3, 2], [2, 2]);
  const floorTex = useMemo(() => createFloorGridTexture(29, 4, 4, "#1F2836"), []);
  const breakerTex = useMemo(() => createBreakerPanelTexture(), []);

  // Forward-offset bypass curve clearing conduit (z=-1.78, r=0.045) AND frosted housing (front z=-1.75)
  const bypassCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 1.02, -1.65),
        new THREE.Vector3(0.55, 1.04, -1.65),
        new THREE.Vector3(0.92, 1.18, -1.65),
        new THREE.Vector3(0.98, 1.72, -1.65),
        new THREE.Vector3(0.9, 2.28, -1.65),
        new THREE.Vector3(0.55, 2.46, -1.65),
        new THREE.Vector3(0.0, 2.48, -1.65),
      ]),
    [],
  );
  const bypassGeo = useMemo(
    () => new THREE.TubeGeometry(bypassCurve, 56, 0.028, 12, false),
    [bypassCurve],
  );
  const pulsePoint = bypassCurve.getPointAt(clamp01((localFrame * 0.015) % 1));

  // Tighter rule-of-thirds upward crane framing the rotating dome camera crisply!
  const camCurve = useMemo(() => {
    if (mode === "monitored") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.35, 2.45, 1.45),
        new THREE.Vector3(-0.78, 3.12, 0.55),
        new THREE.Vector3(-0.22, 3.42, -0.18),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 1.62, 1.4),
      new THREE.Vector3(-0.18, 1.72, 0.98),
      new THREE.Vector3(0.45, 1.82, 0.65),
    ]);
  }, [mode]);

  const lookCurve = useMemo(() => {
    if (mode === "monitored") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.24, 3.68, -1.52),
        new THREE.Vector3(0.3, 3.86, -1.52),
        new THREE.Vector3(0.34, 3.94, -1.52),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.65, -1.75),
      new THREE.Vector3(0.32, 1.72, -1.75),
      new THREE.Vector3(0.55, 1.78, -1.75),
    ]);
  }, [mode]);

  const pos = camCurve.getPointAt(e);
  pos.y -= (1 - arrive) * 0.25;
  camera.position.copy(pos);
  camera.lookAt(lookCurve.getPointAt(e));

  // Dome camera rotates down toward room as it notices the bypass
  const domeYaw = mode === "monitored" ? -0.45 + e * 0.85 : -0.1;
  const recPulse = 0.68 + 0.32 * Math.sin(localFrame * 0.34);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      breakerTex.dispose();
      bypassGeo.dispose();
    };
  }, [floorTex, breakerTex, bypassGeo]);

  return (
    <>
      <color attach="background" args={["#0D121B"]} />
      <fogExp2 attach="fog" args={["#0D121B", 0.088]} />

      {/* Moody Cold Case Silicon concrete lighting + crisp grazing teal rim on dome (zero blown-out wall!) */}
      <hemisphereLight args={["#6E93B0", "#14110D", 0.42]} />
      <directionalLight position={[-4.5, 5.2, 4.2]} intensity={1.35} color={PALETTE.tungstenKey} />
      <directionalLight position={[4.8, 3.4, 2.0]} intensity={1.55} color={PALETTE.tealRim} />
      {/* Tight localized grazing rim highlighting the dome metal ring */}
      <pointLight
        position={[1.05, 4.02, -1.05]}
        intensity={4.2}
        distance={3.2}
        decay={2.0}
        color={PALETTE.tealBright}
      />
      <pointLight
        position={[-0.62, 3.72, -1.05]}
        intensity={2.2}
        distance={3.6}
        decay={2.0}
        color={PALETTE.tungstenKey}
      />
      <pointLight
        position={[0.35, 3.82, -1.22]}
        intensity={3.6 * recPulse}
        distance={2.6}
        decay={2.0}
        color={PALETTE.crimsonGlow}
      />

      {/* Rich board-formed concrete wall & soffit (dark moody architectural mass!) */}
      <mesh position={[0, 2.25, -2.0]}>
        <boxGeometry args={[10, 5.6, 0.35]} />
        <meshStandardMaterial
          map={pbr.concreteMap ?? undefined}
          normalMap={pbr.clayNor ?? undefined}
          normalScale={new THREE.Vector2(0.7, 0.7)}
          roughnessMap={pbr.clayRough ?? undefined}
          color="#2C3647"
          roughness={0.92}
        />
      </mesh>
      <mesh position={[0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial map={floorTex} roughness={0.86} metalness={0.14} />
      </mesh>
      <mesh position={[0, 4.34, 0.5]}>
        <boxGeometry args={[10, 0.35, 8]} />
        <meshStandardMaterial
          map={pbr.clayDiff ?? undefined}
          normalMap={pbr.clayNor ?? undefined}
          color="#1E2634"
          roughness={0.9}
        />
      </mesh>

      {/* Main vertical steel conduits seated ALL THE WAY into ceiling soffit (y=4.34) — ZERO cut-off pipes! */}
      <mesh position={[0, 2.17, -1.78]}>
        <cylinderGeometry args={[0.045, 0.045, 4.34, 14]} />
        <meshStandardMaterial color="#3B475A" roughness={0.46} metalness={0.72} />
      </mesh>
      <mesh position={[-0.68, 2.17, -1.79]}>
        <cylinderGeometry args={[0.028, 0.028, 4.34, 12]} />
        <meshStandardMaterial color="#2C3647" roughness={0.54} metalness={0.62} />
      </mesh>
      {/* Ceiling conduit flange collars anchoring pipes cleanly into soffit */}
      {[0, -0.68].map((cx, i) => (
        <mesh key={`fl-${i}`} position={[cx, 4.14, -1.785]}>
          <cylinderGeometry args={[i === 0 ? 0.085 : 0.06, i === 0 ? 0.085 : 0.06, 0.06, 16]} />
          <meshStandardMaterial color="#222B3A" roughness={0.5} metalness={0.65} />
        </mesh>
      ))}

      {/* Brass Junction Collars branching forward z=-1.78 -> -1.65 (zero pipe overlap!) */}
      {[1.02, 2.48].map((jy, i) => (
        <group key={i} position={[0, jy, -1.715]}>
          <mesh rotation={[Math.PI * 0.5, 0, 0]}>
            <cylinderGeometry args={[0.056, 0.056, 0.14, 14]} />
            <meshStandardMaterial color="#C8933A" roughness={0.38} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.068]} rotation={[Math.PI * 0.5, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.05, 12]} />
            <meshStandardMaterial color="#E0AF56" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Recessed matte anodized SHUTDOWN Breaker Box */}
      <group position={[0, 1.75, -1.73]}>
        <mesh>
          <boxGeometry args={[1.08, 1.08, 0.22]} />
          <meshStandardMaterial color="#252F40" roughness={0.55} metalness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.115]}>
          <planeGeometry args={[1.0, 1.0]} />
          <meshStandardMaterial map={breakerTex} roughness={0.62} metalness={0.35} />
        </mesh>
        <mesh position={[0, -0.05, 0.14]}>
          <boxGeometry args={[0.42, 0.36, 0.06]} />
          <meshStandardMaterial color="#161C27" roughness={0.58} metalness={0.55} />
        </mesh>
        <group position={[0, -0.08, 0.18]} rotation={[0.45, 0, 0]}>
          <mesh position={[0, 0.09, 0.06]}>
            <boxGeometry args={[0.26, 0.08, 0.14]} />
            <meshStandardMaterial color={PALETTE.crimson} roughness={0.48} metalness={0.28} />
          </mesh>
          <mesh position={[0, 0.09, 0.12]}>
            <boxGeometry args={[0.28, 0.03, 0.03]} />
            <meshStandardMaterial color="#D69A3A" roughness={0.36} metalness={0.78} />
          </mesh>
        </group>
      </group>

      {/* Secondary Frosted Glass Bypass Housing mounted cleanly BEHIND bypass cable (z=-1.78, front=-1.75) */}
      <mesh position={[0.92, 1.72, -1.78]}>
        <boxGeometry args={[0.46, 1.56, 0.06]} />
        <meshStandardMaterial
          color="#5F7E9B"
          transparent
          opacity={0.32}
          roughness={0.3}
          metalness={0.25}
        />
      </mesh>

      {/* Amber Bypass Conduit clearly proud of conduit & frosted box (z=-1.65) */}
      <mesh geometry={bypassGeo}>
        <meshStandardMaterial
          color={PALETTE.amber}
          emissive={PALETTE.amber}
          emissiveIntensity={mode === "bypass" ? 1.5 : 0.72}
          roughness={0.32}
        />
      </mesh>
      <mesh position={pulsePoint}>
        <sphereGeometry args={[0.056, 12, 12]} />
        <meshBasicMaterial color={PALETTE.amberBright} />
      </mesh>

      {/* Overhead Security Dome Camera (high-contrast metallic bezel + glowing crimson REC ring!) */}
      <group position={[0.35, 4.14, -1.52]} rotation={[0, domeYaw, 0]}>
        {/* Brushed steel ceiling mounting collar */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.29, 0.34, 0.13, 28]} />
          <meshStandardMaterial color="#3A475C" roughness={0.42} metalness={0.72} />
        </mesh>
        {/* Inner anodized trim ring catching cool teal rim */}
        <mesh position={[0, -0.04, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
          <torusGeometry args={[0.255, 0.018, 10, 32]} />
          <meshStandardMaterial color="#7BA6BE" roughness={0.32} metalness={0.82} />
        </mesh>
        {/* Smoked semi-reflective dome */}
        <mesh position={[0, -0.05, 0]}>
          <sphereGeometry args={[0.23, 28, 18, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
          <meshStandardMaterial color="#212C3C" roughness={0.18} metalness={0.78} />
        </mesh>

        {/* Lens barrel + VolumetricShaft welded DIRECTLY as a child -> ZERO detachment! */}
        <group position={[0, -0.1, 0.13]} rotation={[0.92, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.092, 0.106, 0.17, 24]} />
            <meshStandardMaterial color="#2A3548" roughness={0.28} metalness={0.82} />
          </mesh>
          {/* Dark optical lens glass */}
          <mesh position={[0, -0.088, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[0.072, 24]} />
            <meshBasicMaterial color="#182C3D" />
          </mesh>
          {/* Bold crisp crimson optical REC ring */}
          <mesh position={[0, -0.091, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
            <torusGeometry args={[0.078, 0.015, 12, 32]} />
            <meshBasicMaterial color={mode === "monitored" ? "#FF474E" : PALETTE.tealRim} />
          </mesh>
          {/* Active pulsing REC indicator LED */}
          <mesh position={[0.138, -0.025, 0.042]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshBasicMaterial color={recPulse > 0.72 ? "#FF5C62" : "#B8262E"} />
          </mesh>

          {/* Attached volumetric lens scan cone (top edge at y = -0.088 -> 0.000m gap!) */}
          <VolumetricShaft
            position={[0, -0.088 - 1.55, 0]}
            rotation={[0, 0, 0]}
            topRadius={0.075}
            bottomRadius={1.25}
            height={3.1}
            color={PALETTE.tealBright}
            opacity={0.13 * recPulse}
            localFrame={localFrame}
          />
        </group>
      </group>
    </>
  );
};

export const SetShutdownWall3D: React.FC<SetShutdownWall3DProps> = (props) => {
  const { width, height } = useVideoConfig();

  // Pure full-bleed cinema — ZERO corner mono HUD chrome!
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
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: CAMERA.fovNarrow, near: CAMERA.near, far: CAMERA.far }}
      >
        <ShutdownWallInner {...props} />
      </ThreeCanvas>
    </div>
  );
};
