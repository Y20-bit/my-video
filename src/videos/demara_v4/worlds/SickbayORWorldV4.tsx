import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import type { WorldV4Props } from "./CayugaDeckWorldV4";
import {
  SOFT_SHADOW_PRESET,
  makeContactAODecalTexture,
  makeDustGeo,
  makeDustMaterial,
  makeFullPBRMaps,
  makeVolumetricCone,
} from "../../demara3d/realismStack";
import { makeBrass1024, makeCloth512, makePropDocTex, makeWorldEnvMap } from "../../demara3d/texturesPro";
import { applyCurvedCameraV4, type CurvedCamPreset } from "../cameraRigV4";
import { StylizedFigureV4 } from "../charactersV4";

const OR_CAMS_V4: CurvedCamPreset[] = [
  { posPts: [[-2.1, 1.72, 2.05], [-1.35, 1.55, 1.1], [-0.65, 1.4, 0.45]], lookPts: [[0.0, 1.05, -0.5], [0.05, 1.0, -0.46], [0.1, 0.96, -0.45]], fovStart: 43, fovEnd: 37, easing: "carry_momentum", rollDeg: 0.7 },
  { posPts: [[2.15, 1.62, 1.55], [1.45, 1.45, 0.85], [0.75, 1.32, 0.25]], lookPts: [[0.05, 0.96, -0.45], [-0.15, 0.96, -0.45], [-0.32, 1.0, -0.45]], fovStart: 42, fovEnd: 36, easing: "easeOutCubic" },
  // Mayo tray hero — cleanly separated from table at x=1.32, z=0.28!
  { posPts: [[0.42, 1.55, 1.15], [0.75, 1.36, 0.78], [1.02, 1.24, 0.56]], lookPts: [[1.22, 0.86, 0.28], [1.3, 0.86, 0.28], [1.34, 0.86, 0.26]], fovStart: 39, fovEnd: 34, easing: "steady_doc" },
  { posPts: [[-0.25, 1.65, 1.1], [-0.65, 1.58, 0.25], [-0.95, 1.55, -0.55]], lookPts: [[-1.25, 1.52, -1.9], [-1.25, 1.5, -1.92], [-1.25, 1.5, -1.94]], fovStart: 40, fovEnd: 34, easing: "easeInOut" },
  { posPts: [[-0.65, 2.38, 1.5], [0.0, 2.25, 0.85], [0.65, 2.08, 0.35]], lookPts: [[0.0, 0.92, -0.45], [0.05, 0.88, -0.45], [0.15, 0.85, -0.4]], fovStart: 44, fovEnd: 39, easing: "carry_momentum" },
  { posPts: [[1.85, 1.38, 0.95], [1.15, 1.3, 0.35], [0.45, 1.28, -0.15]], lookPts: [[-0.35, 1.35, -0.45], [-0.55, 1.45, -0.5], [-0.72, 1.52, -0.55]], fovStart: 42, fovEnd: 36, easing: "whip_settle" },
];

export const SickbayORWorldV4: React.FC<WorldV4Props> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  onVelocity,
}) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#7ea6a2", "#52706e", "#2d3b3a", "rgba(232,250,248,0.95)", "rgba(255,224,174,0.75)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const tilePBR = makeFullPBRMaps("ceramic_tile", 256, 4, 2, 19518);
    const floorPBR = makeFullPBRMaps("wet_steel", 256, 3, 3, 19519);
    const sheet = makeCloth512("#e0dcd2", 3, 3);
    const brass = makeBrass1024();
    const aoDecal = makeContactAODecalTexture(128);
    const xray = makePropDocTex("xray");
    const clipboard = makePropDocTex("clipboard");
    const tableGeo = new RoundedBoxGeometry(1.92, 0.1, 0.72, 3, 0.025);
    const trayGeo = new RoundedBoxGeometry(0.46, 0.026, 0.34, 3, 0.008);
    const domeGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.05, 0.19), new THREE.Vector2(0.18, 0.16),
      new THREE.Vector2(0.32, 0.06), new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.33, -0.01), new THREE.Vector2(0.16, 0.15),
    ], 36);
    const beamMat = makeVolumetricCone("#e6f8f0", 0.17, 1.35);
    const dustMat = makeDustMaterial([0, 1.35, -0.4], "#e8faf5", 0.3);
    const dustGeo = makeDustGeo(80, [0, 1.38, -0.4], [1.9, 1.1, 1.4], 19518);
    return { tilePBR, floorPBR, sheet, brass, aoDecal, xray, clipboard, tableGeo, trayGeo, domeGeo, beamMat, dustMat, dustGeo };
  }, []);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, []);

  useEffect(() => {
    return () => {
      assets.tilePBR.dispose(); assets.floorPBR.dispose(); assets.sheet.dispose();
      assets.brass.dispose(); assets.aoDecal.dispose(); assets.xray.dispose();
      assets.clipboard.dispose(); assets.tableGeo.dispose(); assets.trayGeo.dispose();
      assets.domeGeo.dispose(); assets.beamMat.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  assets.beamMat.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;

  const cam = OR_CAMS_V4[variantIdx % OR_CAMS_V4.length];
  const { velocityPxPerSec } = applyCurvedCameraV4(camera, cam, localFrame, durationFrames, globalSec, variantIdx + 29);
  if (onVelocity) onVelocity(velocityPxPerSec);

  const roll = Math.sin(globalSec * 0.85) * 0.01;

  return (
    <>
      <color attach="background" args={["#3c5656"]} />
      <fog attach="fog" args={["#3e5858", 6.5, 16]} />
      {/* Bright clinical forensic mid-key -> target luma 125-150, crush <12 <= 3%! */}
      <hemisphereLight args={["#cce8e4", "#556866", 1.75]} />
      <directionalLight position={[-2.2, 2.8, 2.2]} color="#dceeea" intensity={1.35} />
      <pointLight position={[1.4, 2.2, 1.4]} color="#eef8f5" intensity={3.2} distance={7.5} decay={1.6} />

      <group rotation={[0, 0, roll]}>
        {/* Full 4-wall + floor + ceiling clinical tile enclosure */}
        <mesh position={[0, 1.35, -2.0]} receiveShadow>
          <boxGeometry args={[5.8, 2.8, 0.12]} />
          <meshStandardMaterial map={assets.tilePBR.map} normalMap={assets.tilePBR.normalMap} normalScale={new THREE.Vector2(0.18, 0.18)} roughnessMap={assets.tilePBR.roughnessMap} aoMap={assets.tilePBR.aoMap} aoMapIntensity={0.4} roughness={0.42} />
        </mesh>
        <mesh position={[0, 1.35, 2.8]}><boxGeometry args={[5.8, 2.8, 0.12]} /><meshStandardMaterial map={assets.tilePBR.map} roughness={0.48} /></mesh>
        {[-2.85, 2.85].map((wx) => (
          <mesh key={wx} position={[wx, 1.35, 0.4]} receiveShadow>
            <boxGeometry args={[0.12, 2.8, 5.2]} />
            <meshStandardMaterial map={assets.tilePBR.map} normalMap={assets.tilePBR.normalMap} normalScale={new THREE.Vector2(0.18, 0.18)} roughness={0.44} />
          </mesh>
        ))}
        <mesh position={[0, -0.04, 0.4]} receiveShadow>
          <boxGeometry args={[5.8, 0.08, 5.4]} />
          <meshStandardMaterial map={assets.floorPBR.map} normalMap={assets.floorPBR.normalMap} normalScale={new THREE.Vector2(0.24, 0.24)} roughnessMap={assets.floorPBR.roughnessMap} roughness={0.68} metalness={0.42} />
        </mesh>
        <mesh position={[0, 2.75, 0.4]}><boxGeometry args={[5.8, 0.08, 5.4]} /><meshStandardMaterial color="#4e6464" roughness={0.72} /></mesh>

        {/* Glowing thoracic X-Ray lightbox */}
        <group position={[-1.25, 1.52, -1.91]}>
          <mesh castShadow><boxGeometry args={[0.8, 0.96, 0.06]} /><meshStandardMaterial color="#a6b6ba" roughness={0.3} metalness={0.82} /></mesh>
          <mesh position={[0, 0, 0.034]}><planeGeometry args={[0.7, 0.86]} /><meshBasicMaterial map={assets.xray} /></mesh>
          <pointLight position={[0, 0, 0.28]} color="#9be0f8" intensity={2.8} distance={3.8} decay={2} />
        </group>

        {/* Glass-front surgical instrument wall cabinet */}
        <group position={[1.25, 1.5, -1.86]}>
          <mesh castShadow><boxGeometry args={[0.96, 0.9, 0.24]} /><meshStandardMaterial color="#b2c2be" roughness={0.36} metalness={0.62} /></mesh>
          <mesh position={[-0.22, 0, 0.13]}><planeGeometry args={[0.38, 0.76]} /><meshPhysicalMaterial color="#cce6e2" transparent opacity={0.38} roughness={0.12} clearcoat={1} /></mesh>
          <mesh position={[0.22, 0, 0.13]}><planeGeometry args={[0.38, 0.76]} /><meshPhysicalMaterial color="#cce6e2" transparent opacity={0.38} roughness={0.12} clearcoat={1} /></mesh>
        </group>

        {/* Operating table + Contact AO + Draped Breathing Patient */}
        <group position={[0, 0, -0.45]}>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.3, 1.15]} /><meshBasicMaterial map={assets.aoDecal} transparent opacity={0.68} depthWrite={false} /></mesh>
          <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.16, 0.26, 0.84, 24]} /><meshStandardMaterial color="#abb8bc" roughness={0.28} metalness={0.88} /></mesh>
          <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.44, 0.48, 0.08, 28]} /><meshStandardMaterial color="#808d92" roughness={0.34} metalness={0.84} /></mesh>
          <mesh geometry={assets.tableGeo} position={[0, 0.86, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#d2dce0" roughness={0.22} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.916, 0]} receiveShadow><boxGeometry args={[1.76, 0.032, 0.66]} /><meshStandardMaterial map={assets.sheet.map} roughness={0.94} /></mesh>
          <StylizedFigureV4 role="patient_draped" position={[0, 0.935, 0]} globalSec={globalSec} seed={5} />
        </group>

        {/* Standing Surgeon + assistant silhouettes behind table (clear of stamp!) */}
        <StylizedFigureV4 role="surgeon" position={[-0.22, 0, -1.24]} rotationY={0.14} globalSec={globalSec} seed={2} />
        <StylizedFigureV4 role="sailor" position={[0.78, 0, -1.32]} rotationY={-0.44} globalSec={globalSec} seed={8} scale={0.94} />

        {/* FIXED Wheeled Mayo Surgical Tray — completely clear of OR table at (1.32, 0, 0.28)! */}
        <group position={[1.32, 0, 0.28]} rotation={[0, -0.45, 0]}>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.62, 0.56]} /><meshBasicMaterial map={assets.aoDecal} transparent opacity={0.62} depthWrite={false} /></mesh>
          <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.018, 0.02, 0.84, 14]} /><meshStandardMaterial color="#cfd8dc" roughness={0.2} metalness={0.96} /></mesh>
          <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.42, 0.04, 0.36]} /><meshStandardMaterial color="#68767c" roughness={0.36} metalness={0.85} /></mesh>
          <mesh geometry={assets.trayGeo} position={[0, 0.84, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#dce4e8" roughness={0.18} metalness={0.96} />
          </mesh>
          {[-0.14, -0.09, -0.04].map((ix, idx) => (
            <mesh key={ix} position={[ix, 0.86, 0.02]} rotation={[Math.PI / 2, 0, 0.08 * idx]} castShadow>
              <cylinderGeometry args={[0.004, 0.006, 0.17, 10]} />
              <meshStandardMaterial color="#e8eff4" roughness={0.14} metalness={0.98} />
            </mesh>
          ))}
          <mesh position={[0.09, 0.858, 0.0]} rotation={[-Math.PI / 2, 0, 0.12]}>
            <planeGeometry args={[0.16, 0.22]} />
            <meshStandardMaterial map={assets.clipboard} roughness={0.88} />
          </mesh>
        </group>

        {/* Overhead IV stand + plasma bottle + brass oxygen tank */}
        <group position={[-1.08, 0, -0.62]}>
          <mesh position={[0, 0.92, 0]} castShadow><cylinderGeometry args={[0.014, 0.016, 1.84, 14]} /><meshStandardMaterial color="#d2dce2" roughness={0.22} metalness={0.95} /></mesh>
          <mesh position={[0.12, 1.82, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 0.24, 10]} /><meshStandardMaterial color="#d2dce2" roughness={0.22} metalness={0.95} /></mesh>
          <mesh position={[0.18, 1.66, 0]}><cylinderGeometry args={[0.052, 0.052, 0.2, 20]} /><meshPhysicalMaterial color="#eef0dc" roughness={0.1} transparent opacity={0.68} clearcoat={1} /></mesh>
          <mesh position={[0.18, 1.61, 0]}><cylinderGeometry args={[0.044, 0.044, 0.11, 18]} /><meshStandardMaterial color="#dfb054" roughness={0.3} transparent opacity={0.78} /></mesh>
          <mesh position={[-0.22, 0.44, -0.18]} castShadow><cylinderGeometry args={[0.095, 0.095, 0.88, 20]} /><meshStandardMaterial color="#346e5e" roughness={0.44} metalness={0.48} /></mesh>
          <mesh position={[-0.22, 0.91, -0.18]}><cylinderGeometry args={[0.032, 0.032, 0.08, 14]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} /></mesh>
        </group>

        {/* Overhead articulated surgical dome lamp */}
        <group position={[0, 2.15, -0.45]}>
          <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.035, 0.045, 0.68, 16]} /><meshStandardMaterial color="#a6b6ba" roughness={0.3} metalness={0.9} /></mesh>
          <mesh geometry={assets.domeGeo} castShadow><meshStandardMaterial color="#d8e0e4" roughness={0.26} metalness={0.86} /></mesh>
          <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.16, 0.038, 12, 32]} /><meshBasicMaterial color="#fff9ee" /></mesh>
          <spotLight
            ref={spotRef}
            position={[0, 0, 0]}
            color="#f8fbf4"
            intensity={11.5}
            distance={5.6}
            angle={0.86}
            penumbra={0.62}
            decay={1.55}
            castShadow
            shadow-mapSize={SOFT_SHADOW_PRESET.mapSize}
            shadow-bias={SOFT_SHADOW_PRESET.bias}
            shadow-normalBias={SOFT_SHADOW_PRESET.normalBias}
            shadow-radius={SOFT_SHADOW_PRESET.radius}
          />
          <mesh position={[0, -0.68, 0]} material={assets.beamMat}><cylinderGeometry args={[0.3, 0.98, 1.38, 32, 1, true]} /></mesh>
        </group>
        <object3D ref={spotTargetRef} position={[0, 0.85, -0.45]} />

        <points geometry={assets.dustGeo} material={assets.dustMat} />
      </group>
    </>
  );
};
