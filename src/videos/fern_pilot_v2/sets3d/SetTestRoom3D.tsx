import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import { CAMERA, PALETTE, clamp01 } from "../worldBible";
import { HEAVY_CINEMA_DRIFT } from "../motionCurves";
import {
  createFloorGridTexture,
  createServerRackTexture,
  createTerminalScreenTexture,
} from "./proceduralTextures";
import { useFernV2PbrTextures } from "./pbrLoader";
import { ContactAODecal, VolumetricShaft } from "./VolumetricShaft";
import { Mannequin } from "./Mannequin";

export interface SetTestRoom3DProps {
  mode: "establishing" | "access_tether";
  localFrame: number;
  durationFrames: number;
}

/**
 * V2 FIXED Sealed Testing Chamber (`b015` callback).
 * Fixes ALL V1 defects:
 *  - Builds an ACTUAL raised observation room floor slab at y=1.0 + interior
 *    observation console sill so both mannequins stand physically grounded with
 *    real contact AO (zero floating waist-cropped busts!).
 *  - Lowered observation sill (y=1.50) + higher eye-level framing.
 *  - PC tower chassis sits flush on floor beside desk leg; `tetherCurve` exits its
 *    rear port flush along baseboard/floor, AND `pulsePos` reads from the EXACT
 *    same `tetherCurve` instance!
 *  - Real PBR `concrete_real.jpg` + `clay_plaster` textures. ZERO corner HUD chrome!
 */
const TestRoomInner: React.FC<SetTestRoom3DProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = HEAVY_CINEMA_DRIFT(t);

  const pbr = useFernV2PbrTextures([3, 2], [2, 2]);
  const floorTex = useMemo(() => createFloorGridTexture(23, 5, 5, "#1E2634"), []);
  const rackTex = useMemo(() => createServerRackTexture(37), []);
  const screenTex = useMemo(
    () =>
      createTerminalScreenTexture(
        mode === "access_tether" ? "ACCESS_DAEMON :: LOCKED" : "EVAL_SANDBOX_04",
        mode === "access_tether",
      ),
    [mode],
  );

  // SINGLE shared curve instance for BOTH tube mesh AND glowing pulse sphere!
  const tetherCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.58, 0.14, -0.34),
        new THREE.Vector3(0.75, 0.032, -0.58),
        new THREE.Vector3(1.55, 0.028, -0.82),
        new THREE.Vector3(2.45, 0.028, -1.28),
        new THREE.Vector3(3.08, 0.08, -1.48),
      ]),
    [],
  );
  const tetherGeo = useMemo(
    () => new THREE.TubeGeometry(tetherCurve, 52, 0.024, 10, false),
    [tetherCurve],
  );
  const pulsePos = tetherCurve.getPointAt((localFrame * 0.016) % 1);

  // Instanced LED status bars across flanking racks
  const ledRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const mesh = ledRef.current;
    if (!mesh) return;
    let idx = 0;
    const amber = new THREE.Color(PALETTE.amber);
    const teal = new THREE.Color(PALETTE.tealSoft);
    for (const side of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        for (let b = 0; b < 4; b++) {
          dummy.position.set(side * 3.08, 0.65 + b * 0.46, -2.55 + r * 1.12 + 0.36);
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

  // Higher, crisper curved camera push revealing grounded observation bay + console sill
  const camCurve = useMemo(() => {
    if (mode === "access_tether") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.35, 1.05, 1.95),
        new THREE.Vector3(1.15, 0.92, 0.85),
        new THREE.Vector3(1.85, 0.88, -0.05),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, 2.78, 5.95),
      new THREE.Vector3(-0.4, 2.48, 4.45),
      new THREE.Vector3(0.22, 2.22, 3.05),
    ]);
  }, [mode]);

  const lookCurve = useMemo(() => {
    if (mode === "access_tether") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.45, 0.25, -0.82),
        new THREE.Vector3(2.1, 0.22, -1.18),
        new THREE.Vector3(2.7, 0.18, -1.42),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.68, -2.5),
      new THREE.Vector3(0.0, 1.62, -2.2),
      new THREE.Vector3(0.04, 1.56, -1.8),
    ]);
  }, [mode]);

  camera.position.copy(camCurve.getPointAt(e));
  camera.lookAt(lookCurve.getPointAt(e));

  const pulseGlow = 1 + 0.28 * Math.sin(localFrame * 0.22);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      rackTex.dispose();
      screenTex.dispose();
      tetherGeo.dispose();
    };
  }, [floorTex, rackTex, screenTex, tetherGeo]);

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, 0.056]} />

      <hemisphereLight args={[PALETTE.coolFill, "#1C1712", 0.78]} />
      <directionalLight position={[4.5, 7.5, 4.2]} intensity={2.45} color={PALETTE.tungstenKey} />
      <directionalLight position={[-6, 4.5, -5]} intensity={2.55} color={PALETTE.tealBright} />
      <pointLight
        position={[0, 1.58, 0.35]}
        intensity={mode === "access_tether" ? 5.2 : 8.2}
        distance={10}
        decay={1.55}
        color={PALETTE.amber}
      />
      {/* Observation bay cool rim lighting illuminating both grounded observers */}
      <pointLight position={[0, 3.05, -4.45]} intensity={9.5} distance={10} decay={1.35} color={PALETTE.tealBright} />

      {/* Main test chamber floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial map={floorTex} roughness={0.82} metalness={0.16} />
      </mesh>

      {/* Sealed concrete side walls (PBR textured) */}
      <mesh position={[-4.2, 2.6, -1]}>
        <boxGeometry args={[0.35, 5.2, 13]} />
        <meshStandardMaterial
          map={pbr.concreteMap ?? undefined}
          normalMap={pbr.clayNor ?? undefined}
          color="#48556B"
          roughness={0.88}
        />
      </mesh>
      <mesh position={[4.2, 2.6, -1]}>
        <boxGeometry args={[0.35, 5.2, 13]} />
        <meshStandardMaterial
          map={pbr.concreteMap ?? undefined}
          normalMap={pbr.clayNor ?? undefined}
          color="#48556B"
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 4.9, -1]}>
        <boxGeometry args={[9, 0.3, 13]} />
        <meshStandardMaterial color="#18202D" roughness={0.9} />
      </mesh>

      {/* Back wall with lowered sill (y=1.48) opening cleanly into observation bay */}
      <mesh position={[0, 0.74, -3.6]}>
        <boxGeometry args={[8.6, 1.48, 0.34]} />
        <meshStandardMaterial
          map={pbr.concreteMap ?? undefined}
          color="#445267"
          roughness={0.88}
        />
      </mesh>
      <mesh position={[0, 4.1, -3.6]}>
        <boxGeometry args={[8.6, 1.6, 0.34]} />
        <meshStandardMaterial
          map={pbr.concreteMap ?? undefined}
          color="#445267"
          roughness={0.88}
        />
      </mesh>
      <mesh position={[-3.35, 2.38, -3.6]}>
        <boxGeometry args={[1.9, 1.84, 0.34]} />
        <meshStandardMaterial color="#3A475C" roughness={0.88} />
      </mesh>
      <mesh position={[3.35, 2.38, -3.6]}>
        <boxGeometry args={[1.9, 1.84, 0.34]} />
        <meshStandardMaterial color="#3A475C" roughness={0.88} />
      </mesh>

      {/* Observation glass + anodized mullions */}
      <mesh position={[0, 2.39, -3.56]}>
        <planeGeometry args={[4.85, 1.8]} />
        <meshStandardMaterial
          color="#6C93AC"
          transparent
          opacity={0.22}
          roughness={0.28}
          metalness={0.22}
          emissive="#1D3647"
          emissiveIntensity={0.35}
        />
      </mesh>
      {[-2.42, -0.82, 0.82, 2.42].map((mx, i) => (
        <mesh key={i} position={[mx, 2.39, -3.48]}>
          <boxGeometry args={[0.07, 1.88, 0.14]} />
          <meshStandardMaterial color="#1C2433" roughness={0.48} metalness={0.68} />
        </mesh>
      ))}
      <mesh position={[0, 1.48, -3.44]}>
        <boxGeometry args={[4.95, 0.1, 0.22]} />
        <meshStandardMaterial color="#1E2736" roughness={0.48} metalness={0.65} />
      </mesh>
      <mesh position={[0, 3.3, -3.44]}>
        <boxGeometry args={[4.95, 0.1, 0.22]} />
        <meshStandardMaterial color="#1E2736" roughness={0.48} metalness={0.65} />
      </mesh>

      {/* ACTUAL RAISED OBSERVATION BAY FLOOR SLAB (y=0.0..1.0) grounding both mannequins! */}
      <mesh position={[0, 0.5, -4.68]}>
        <boxGeometry args={[8.4, 1.0, 2.25]} />
        <meshStandardMaterial color="#1E2634" roughness={0.86} metalness={0.14} />
      </mesh>
      {/* Interior observation console sill right behind window glass (gives natural waist occlusion) */}
      <mesh position={[0, 1.62, -3.98]}>
        <boxGeometry args={[4.6, 0.08, 0.58]} />
        <meshStandardMaterial color="#2C3748" roughness={0.72} metalness={0.28} />
      </mesh>
      <mesh position={[0, 1.3, -4.04]}>
        <boxGeometry args={[4.5, 0.6, 0.42]} />
        <meshStandardMaterial color="#1D2533" roughness={0.82} />
      </mesh>
      {/* Glowing amber clipboard/status strip on observation sill */}
      <mesh position={[-0.78, 1.67, -3.95]}>
        <boxGeometry args={[0.42, 0.02, 0.28]} />
        <meshBasicMaterial color={PALETTE.amber} opacity={0.55} transparent />
      </mesh>
      {/* Back observation room wall */}
      <mesh position={[0, 2.9, -5.68]}>
        <planeGeometry args={[9, 4.6]} />
        <meshStandardMaterial
          map={pbr.clayDiff ?? undefined}
          color="#243848"
          roughness={0.86}
          emissive="#142B39"
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* Grounded matte-clay engineers standing solidly on raised slab y=1.0! */}
      <Mannequin
        position={[-0.78, 1.0, -4.54]}
        rotationY={0.14}
        scale={0.98}
        localFrame={localFrame}
        headYaw={0.16}
        headPitch={0.16}
        seed={1}
        coatColor="#161D29"
      />
      <Mannequin
        position={[0.72, 1.0, -4.62]}
        rotationY={-0.18}
        scale={0.94}
        localFrame={localFrame}
        headYaw={-0.14}
        headPitch={0.18}
        seed={2}
        coatColor="#1A2230"
      />

      {/* Overhead linear light fixture + volumetric beam */}
      <mesh position={[0, 4.55, 0]}>
        <boxGeometry args={[1.65, 0.08, 0.28]} />
        <meshStandardMaterial color="#1A202B" roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[1.45, 0.03, 0.16]} />
        <meshBasicMaterial color={PALETTE.tungstenKey} />
      </mesh>
      <VolumetricShaft
        position={[0, 2.28, 0]}
        topRadius={0.28}
        bottomRadius={2.4}
        height={4.45}
        color={PALETTE.tungstenKey}
        opacity={0.17}
        localFrame={localFrame}
      />

      {/* Central matte-steel workstation desk */}
      <ContactAODecal position={[0, 0, 0.1]} scaleX={2.6} scaleZ={1.65} strength={0.82} />
      <mesh position={[0, 0.78, 0.1]}>
        <boxGeometry args={[2.05, 0.08, 0.98]} />
        <meshStandardMaterial color="#2C3646" roughness={0.76} metalness={0.24} />
      </mesh>
      {[
        [-0.92, 0.39, -0.32],
        [0.92, 0.39, -0.32],
        [-0.92, 0.39, 0.52],
        [0.92, 0.39, 0.52],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]}>
          <boxGeometry args={[0.07, 0.78, 0.07]} />
          <meshStandardMaterial color="#18202C" roughness={0.62} metalness={0.48} />
        </mesh>
      ))}

      {/* Physical PC tower chassis seated flush on floor beside right desk leg */}
      <ContactAODecal position={[0.58, 0, -0.08]} scaleX={0.52} scaleZ={0.78} strength={0.8} />
      <mesh position={[0.58, 0.28, -0.08]}>
        <boxGeometry args={[0.26, 0.56, 0.52]} />
        <meshStandardMaterial color="#151C27" roughness={0.6} metalness={0.45} />
      </mesh>
      <mesh position={[0.58, 0.44, 0.185]}>
        <boxGeometry args={[0.14, 0.025, 0.015]} />
        <meshBasicMaterial color={PALETTE.amber} />
      </mesh>

      {/* Desk monitor bezel + glowing screen */}
      <mesh position={[0, 0.85, -0.05]}>
        <boxGeometry args={[0.38, 0.06, 0.24]} />
        <meshStandardMaterial color="#1A212E" roughness={0.52} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.06, -0.1]}>
        <boxGeometry args={[0.08, 0.36, 0.06]} />
        <meshStandardMaterial color="#1A212E" roughness={0.52} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.24, -0.03]} rotation={[-0.04, 0, 0]}>
        <boxGeometry args={[1.18, 0.72, 0.06]} />
        <meshStandardMaterial color="#121822" roughness={0.48} metalness={0.55} />
      </mesh>
      <mesh position={[0, 1.24, 0.005]} rotation={[-0.04, 0, 0]}>
        <planeGeometry args={[1.09, 0.65]} />
        <meshStandardMaterial
          map={screenTex}
          emissiveMap={screenTex}
          emissive="#FFFFFF"
          emissiveIntensity={0.88}
          roughness={0.28}
        />
      </mesh>

      {/* Empty dark desk chair */}
      <ContactAODecal position={[0, 0, 1.0]} scaleX={0.9} scaleZ={0.9} strength={0.68} />
      <mesh position={[0, 0.48, 0.98]}>
        <boxGeometry args={[0.52, 0.07, 0.48]} />
        <meshStandardMaterial color="#202836" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.78, 1.2]}>
        <boxGeometry args={[0.48, 0.56, 0.06]} />
        <meshStandardMaterial color="#202836" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.24, 0.98]}>
        <cylinderGeometry args={[0.04, 0.05, 0.48, 10]} />
        <meshStandardMaterial color="#181F2B" roughness={0.58} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.015, 0.98]}>
        <boxGeometry args={[0.46, 0.03, 0.06]} />
        <meshStandardMaterial color="#181F2B" roughness={0.58} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.015, 0.98]}>
        <boxGeometry args={[0.06, 0.03, 0.46]} />
        <meshStandardMaterial color="#181F2B" roughness={0.58} metalness={0.55} />
      </mesh>

      {/* Flanking Server Rack Monoliths */}
      {[-1, 1].map((side) =>
        [0, 1, 2].map((r) => (
          <group key={`${side}-${r}`} position={[side * 3.45, 0, -2.55 + r * 1.12]}>
            <ContactAODecal position={[0, 0, 0]} scaleX={1.1} scaleZ={1.2} strength={0.78} />
            <mesh position={[0, 1.35, 0]}>
              <boxGeometry args={[0.72, 2.7, 0.92]} />
              <meshStandardMaterial color="#18202D" roughness={0.76} metalness={0.28} />
            </mesh>
            <mesh position={[side * -0.365, 1.35, 0]} rotation={[0, side * -Math.PI * 0.5, 0]}>
              <planeGeometry args={[0.82, 2.52]} />
              <meshStandardMaterial
                map={rackTex}
                emissiveMap={rackTex}
                emissive={PALETTE.tealSoft}
                emissiveIntensity={0.34}
                roughness={0.58}
                metalness={0.35}
              />
            </mesh>
          </group>
        )),
      )}

      {/* Instanced Rack LED Accent Bars */}
      <instancedMesh ref={ledRef} args={[undefined, undefined, 24]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Floor-grounded tether cable + pulse sharing EXACT same curve instance! */}
      <mesh geometry={tetherGeo}>
        <meshStandardMaterial
          color={PALETTE.amber}
          emissive={PALETTE.amber}
          emissiveIntensity={mode === "access_tether" ? 1.55 * pulseGlow : 0.95}
          roughness={0.34}
        />
      </mesh>
      <mesh position={pulsePos}>
        <sphereGeometry args={[0.052, 12, 12]} />
        <meshBasicMaterial color={PALETTE.amberBright} />
      </mesh>
    </>
  );
};

export const SetTestRoom3D: React.FC<SetTestRoom3DProps> = (props) => {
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
          toneMappingExposure: 1.22,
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
    </div>
  );
};
