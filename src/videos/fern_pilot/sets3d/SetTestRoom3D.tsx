import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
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
  createConcreteTexture,
  createFloorGridTexture,
  createServerRackTexture,
  createTerminalScreenTexture,
} from "./proceduralTextures";
import { ContactAODecal, VolumetricShaft } from "./VolumetricShaft";
import { Mannequin } from "./Mannequin";

export interface SetTestRoom3DProps {
  mode: "establishing" | "access_tether";
  localFrame: number;
  durationFrames: number;
}

const TestRoomInner: React.FC<SetTestRoom3DProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = easeInOutCubic(t);

  const concrete = useMemo(() => createConcreteTexture(11, PALETTE.concreteDark, 2, 1), []);
  const floorTex = useMemo(() => createFloorGridTexture(23, 5, 5), []);
  const rackTex = useMemo(() => createServerRackTexture(37), []);
  const screenTex = useMemo(
    () =>
      createTerminalScreenTexture(
        mode === "access_tether" ? "ACCESS_DAEMON :: LOCKED" : "EVAL_SANDBOX_04",
        mode === "access_tether",
      ),
    [mode],
  );

  // Curved amber fiber-optic cable routed flush across the floor into the server rack base
  const tetherGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 0.72, -0.22),
      new THREE.Vector3(0.68, 0.05, -0.35),
      new THREE.Vector3(1.65, 0.04, -0.68),
      new THREE.Vector3(2.65, 0.04, -1.25),
      new THREE.Vector3(3.1, 0.08, -1.45),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.022, 10, false);
  }, []);

  const pulsePos = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 0.88, 0.35),
      new THREE.Vector3(1.15, 0.42, -0.2),
      new THREE.Vector3(1.95, 0.25, -0.95),
      new THREE.Vector3(2.45, 0.95, -1.55),
      new THREE.Vector3(2.65, 1.55, -1.95),
    ]);
    return curve.getPointAt((localFrame * 0.018) % 1);
  }, [localFrame]);

  // Instanced LED status bars across flanking racks (useLayoutEffect avoids frame-0 identity white box!)
  const ledRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const mesh = ledRef.current;
    if (!mesh) return;
    let idx = 0;
    const amber = new THREE.Color(PALETTE.amber);
    const teal = new THREE.Color(PALETTE.tealRim);
    for (const side of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        for (let b = 0; b < 4; b++) {
          dummy.position.set(side * 3.15, 0.65 + b * 0.46, -2.55 + r * 1.12 + 0.36);
          dummy.rotation.set(0, side * -Math.PI * 0.5, 0);
          dummy.scale.set(0.56, 0.035, 0.03);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          mesh.setColorAt(idx, b === 2 && side === 1 ? amber : teal);
          idx++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [dummy]);

  // Camera splines
  const camCurve = useMemo(() => {
    if (mode === "access_tether") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.35, 1.05, 1.95),
        new THREE.Vector3(1.15, 1.08, 0.85),
        new THREE.Vector3(1.75, 1.18, -0.15),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 2.35, 6.2),
      new THREE.Vector3(-0.35, 1.92, 4.7),
      new THREE.Vector3(0.18, 1.62, 3.35),
    ]);
  }, [mode]);

  const lookCurve = useMemo(() => {
    if (mode === "access_tether") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.5, 0.9, -0.7),
        new THREE.Vector3(2.25, 1.1, -1.45),
        new THREE.Vector3(2.65, 1.38, -1.9),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.25, -1.1),
      new THREE.Vector3(0, 1.18, -0.95),
      new THREE.Vector3(0.05, 1.12, -0.6),
    ]);
  }, [mode]);

  const camPos = camCurve.getPointAt(e);
  const lookAt = lookCurve.getPointAt(e);
  camera.position.copy(camPos);
  camera.lookAt(lookAt);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      floorTex.dispose();
      rackTex.dispose();
      screenTex.dispose();
      tetherGeo.dispose();
    };
  }, [concrete, floorTex, rackTex, screenTex, tetherGeo]);

  const pulseGlow = 1 + 0.25 * Math.sin(localFrame * 0.22);

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, 0.068]} />

      {/* 3-Point Fern Theatrical Lighting */}
      <hemisphereLight args={[PALETTE.coolFill, "#16120D", 0.58]} />
      <directionalLight position={[4.5, 7.5, 4.2]} intensity={2.25} color={PALETTE.tungstenKey} />
      <directionalLight position={[-6, 4.5, -5]} intensity={2.35} color={PALETTE.tealRim} />
      {/* Hero desk practical amber pool */}
      <pointLight
        position={[0, 1.55, 0.3]}
        intensity={mode === "access_tether" ? 4.8 : 7.5}
        distance={10}
        decay={1.6}
        color={PALETTE.amber}
      />
      {/* Back observation room cool rim glow behind the two engineers */}
      <pointLight position={[0, 2.75, -4.5]} intensity={8.2} distance={10} decay={1.4} color={PALETTE.tealSoft} />
      {mode === "access_tether" && (
        <pointLight
          position={[2.55, 1.45, -1.75]}
          intensity={6.5 * pulseGlow}
          distance={6.5}
          decay={1.5}
          color={PALETTE.amber}
        />
      )}

      {/* Architectural Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial map={floorTex} roughness={0.86} metalness={0.14} />
      </mesh>

      {/* Sealed concrete side walls */}
      <mesh position={[-4.2, 2.6, -1]}>
        <boxGeometry args={[0.35, 5.2, 13]} />
        <meshStandardMaterial map={concrete.map} bumpMap={concrete.bumpMap} bumpScale={0.04} roughness={0.9} metalness={0.05} />
      </mesh>
      <mesh position={[4.2, 2.6, -1]}>
        <boxGeometry args={[0.35, 5.2, 13]} />
        <meshStandardMaterial map={concrete.map} bumpMap={concrete.bumpMap} bumpScale={0.04} roughness={0.9} metalness={0.05} />
      </mesh>
      {/* Ceiling slab */}
      <mesh position={[0, 4.9, -1]}>
        <boxGeometry args={[9, 0.3, 13]} />
        <meshStandardMaterial color="#0F141D" roughness={0.92} metalness={0.08} />
      </mesh>

      {/* Back wall with wide elevated observation bay opening */}
      <mesh position={[0, 0.9, -3.6]}>
        <boxGeometry args={[8.6, 1.8, 0.34]} />
        <meshStandardMaterial map={concrete.map} bumpMap={concrete.bumpMap} bumpScale={0.04} roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.05, -3.6]}>
        <boxGeometry args={[8.6, 1.7, 0.34]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>
      <mesh position={[-3.35, 2.5, -3.6]}>
        <boxGeometry args={[1.9, 1.4, 0.34]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>
      <mesh position={[3.35, 2.5, -3.6]}>
        <boxGeometry args={[1.9, 1.4, 0.34]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>

      {/* Frosted observation bay glass + anodized aluminum mullions */}
      <mesh position={[0, 2.5, -3.56]}>
        <planeGeometry args={[4.85, 1.42]} />
        <meshStandardMaterial
          color="#5C7F96"
          transparent
          opacity={0.28}
          roughness={0.35}
          metalness={0.2}
          emissive="#1D3647"
          emissiveIntensity={0.4}
        />
      </mesh>
      {[-2.42, -0.82, 0.82, 2.42].map((mx, i) => (
        <mesh key={i} position={[mx, 2.5, -3.48]}>
          <boxGeometry args={[0.07, 1.5, 0.14]} />
          <meshStandardMaterial color="#181F2C" roughness={0.5} metalness={0.65} />
        </mesh>
      ))}
      <mesh position={[0, 1.78, -3.44]}>
        <boxGeometry args={[4.95, 0.1, 0.2]} />
        <meshStandardMaterial color="#181F2C" roughness={0.5} metalness={0.65} />
      </mesh>
      <mesh position={[0, 3.22, -3.44]}>
        <boxGeometry args={[4.95, 0.1, 0.2]} />
        <meshStandardMaterial color="#181F2C" roughness={0.5} metalness={0.65} />
      </mesh>

      {/* Back observation room enclosure + two watching matte-clay engineer mannequins */}
      <mesh position={[0, 2.6, -5.6]}>
        <planeGeometry args={[9, 5]} />
        <meshStandardMaterial color="#14222D" roughness={0.85} emissive="#0E1D27" emissiveIntensity={0.55} />
      </mesh>
      <Mannequin
        position={[-0.78, 1.0, -4.38]}
        rotationY={0.14}
        scale={0.96}
        localFrame={localFrame}
        headYaw={0.15}
        headPitch={0.16}
        seed={1}
        coatColor="#131924"
      />
      <Mannequin
        position={[0.72, 1.0, -4.46]}
        rotationY={-0.18}
        scale={0.92}
        localFrame={localFrame}
        headYaw={-0.12}
        headPitch={0.18}
        seed={2}
        coatColor="#171E2B"
      />

      {/* Overhead linear light fixture + volumetric tungsten beam */}
      <mesh position={[0, 4.55, 0]}>
        <boxGeometry args={[1.65, 0.08, 0.28]} />
        <meshStandardMaterial color="#1A202B" roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[1.45, 0.03, 0.16]} />
        <meshBasicMaterial color={PALETTE.tungstenKey} />
      </mesh>
      <VolumetricShaft
        position={[0, 2.3, 0]}
        topRadius={0.28}
        bottomRadius={2.45}
        height={4.4}
        color={PALETTE.tungstenKey}
        opacity={0.17}
        localFrame={localFrame}
      />

      {/* Central matte-steel workstation desk */}
      <ContactAODecal position={[0, 0, 0.1]} scaleX={2.6} scaleZ={1.65} strength={0.82} />
      <mesh position={[0, 0.78, 0.1]}>
        <boxGeometry args={[2.05, 0.08, 0.98]} />
        <meshStandardMaterial color="#252D3B" roughness={0.78} metalness={0.22} />
      </mesh>
      {[
        [-0.92, 0.39, -0.32],
        [0.92, 0.39, -0.32],
        [-0.92, 0.39, 0.52],
        [0.92, 0.39, 0.52],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]}>
          <boxGeometry args={[0.07, 0.78, 0.07]} />
          <meshStandardMaterial color="#141923" roughness={0.65} metalness={0.45} />
        </mesh>
      ))}

      {/* Desk monitor bezel + glowing screen */}
      <mesh position={[0, 0.85, -0.05]}>
        <boxGeometry args={[0.38, 0.06, 0.24]} />
        <meshStandardMaterial color="#151A24" roughness={0.55} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.06, -0.1]}>
        <boxGeometry args={[0.08, 0.36, 0.06]} />
        <meshStandardMaterial color="#151A24" roughness={0.55} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.24, -0.03]} rotation={[-0.04, 0, 0]}>
        <boxGeometry args={[1.18, 0.72, 0.06]} />
        <meshStandardMaterial color="#10151E" roughness={0.48} metalness={0.55} />
      </mesh>
      <mesh position={[0, 1.24, 0.005]} rotation={[-0.04, 0, 0]}>
        <planeGeometry args={[1.09, 0.65]} />
        <meshStandardMaterial
          map={screenTex}
          emissiveMap={screenTex}
          emissive="#FFFFFF"
          emissiveIntensity={0.85}
          roughness={0.28}
        />
      </mesh>

      {/* Low-profile dark desk chair (empty — eerie perceived solitude) */}
      <ContactAODecal position={[0, 0, 1.0]} scaleX={0.9} scaleZ={0.9} strength={0.68} />
      <mesh position={[0, 0.48, 0.98]}>
        <boxGeometry args={[0.52, 0.07, 0.48]} />
        <meshStandardMaterial color="#1A202B" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.78, 1.2]}>
        <boxGeometry args={[0.48, 0.56, 0.06]} />
        <meshStandardMaterial color="#1A202B" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.24, 0.98]}>
        <cylinderGeometry args={[0.04, 0.05, 0.48, 10]} />
        <meshStandardMaterial color="#141923" roughness={0.6} metalness={0.5} />
      </mesh>

      {/* Flanking Server Rack Monoliths */}
      {[-1, 1].map((side) =>
        [0, 1, 2].map((r) => (
          <group key={`${side}-${r}`} position={[side * 3.45, 0, -2.55 + r * 1.12]}>
            <ContactAODecal position={[0, 0, 0]} scaleX={1.1} scaleZ={1.2} strength={0.76} />
            <mesh position={[0, 1.35, 0]}>
              <boxGeometry args={[0.72, 2.7, 0.92]} />
              <meshStandardMaterial color="#141923" roughness={0.78} metalness={0.25} />
            </mesh>
            <mesh
              position={[side * -0.365, 1.35, 0]}
              rotation={[0, side * -Math.PI * 0.5, 0]}
            >
              <planeGeometry args={[0.82, 2.52]} />
              <meshStandardMaterial
                map={rackTex}
                emissiveMap={rackTex}
                emissive={PALETTE.tealSoft}
                emissiveIntensity={0.28}
                roughness={0.6}
                metalness={0.35}
              />
            </mesh>
          </group>
        )),
      )}

      {/* Instanced Rack LED Accent Bars (1 single draw call, frustumCulled={false}) */}
      <instancedMesh ref={ledRef} args={[undefined, undefined, 24]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Glowing Amber Access Keep-Alive Tether + Traveling Pulse */}
      <mesh geometry={tetherGeo}>
        <meshStandardMaterial
          color={mode === "access_tether" ? PALETTE.amberSoft : PALETTE.amber}
          emissive={PALETTE.amber}
          emissiveIntensity={mode === "access_tether" ? 1.55 * pulseGlow : 0.72}
          roughness={0.35}
          metalness={0.3}
        />
      </mesh>
      {mode === "access_tether" && (
        <>
          <mesh position={pulsePos}>
            <sphereGeometry args={[0.072, 12, 12]} />
            <meshBasicMaterial color={PALETTE.amberSoft} />
          </mesh>
          {/* Lock node ring on server monolith */}
          <mesh position={[2.68, 1.55, -1.95]} rotation={[0, -Math.PI * 0.5, 0]}>
            <torusGeometry args={[0.18 + 0.03 * Math.sin(localFrame * 0.2), 0.02, 10, 28]} />
            <meshBasicMaterial color={PALETTE.amberSoft} />
          </mesh>
        </>
      )}
    </>
  );
};

export const SetTestRoom3D: React.FC<SetTestRoom3DProps> = (props) => {
  const { width, height } = useVideoConfig();
  const labelOp =
    props.mode === "access_tether"
      ? easeOutCubic(clamp01((props.localFrame - 12) / 14))
      : easeOutCubic(clamp01((props.localFrame - 10) / 16));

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
        camera={{
          fov: props.mode === "access_tether" ? CAMERA.fovNarrow : CAMERA.fovStandard,
          near: CAMERA.near,
          far: CAMERA.far,
        }}
      >
        <TestRoomInner {...props} />
      </ThreeCanvas>

      {/* Minimal world-space style mono stamp (no bulky lower-third boxes!) */}
      <div
        style={{
          position: "absolute",
          top: props.mode === "access_tether" ? 132 : 84,
          left: props.mode === "access_tether" ? undefined : 92,
          right: props.mode === "access_tether" ? 112 : undefined,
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
            backgroundColor: props.mode === "access_tether" ? PALETTE.amber : PALETTE.tealSoft,
            boxShadow: `0 0 10px ${props.mode === "access_tether" ? PALETTE.amber : PALETTE.tealRim}`,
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
          {props.mode === "access_tether" ? "ACCESS TETHER · ACTIVE" : "TEST CHAMBER 04 · SEALED"}
        </span>
      </div>
    </div>
  );
};
