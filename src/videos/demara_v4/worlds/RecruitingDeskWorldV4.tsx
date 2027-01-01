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
import { makeBrass1024, makePropDocTex, makeWorldEnvMap } from "../../demara3d/texturesPro";
import { applyCurvedCameraV4, type CurvedCamPreset } from "../cameraRigV4";
import { StylizedFigureV4 } from "../charactersV4";

const OFFICE_CAMS_V4: CurvedCamPreset[] = [
  { posPts: [[-1.65, 1.56, 1.65], [-0.9, 1.42, 0.72], [-0.2, 1.3, -0.05]], lookPts: [[0.0, 1.05, -1.2], [0.0, 0.96, -1.18], [-0.08, 0.88, -1.16]], fovStart: 43, fovEnd: 37, easing: "carry_momentum", rollDeg: 0.6 },
  { posPts: [[1.1, 1.45, 0.45], [0.6, 1.3, -0.2], [0.18, 1.2, -0.62]], lookPts: [[-0.14, 0.88, -1.18], [-0.18, 0.82, -1.16], [-0.2, 0.79, -1.14]], fovStart: 40, fovEnd: 34, easing: "easeOutCubic" },
  { posPts: [[-1.08, 1.38, 0.25], [-0.68, 1.28, -0.25], [-0.32, 1.22, -0.62]], lookPts: [[0.24, 0.88, -1.22], [0.3, 0.86, -1.2], [0.36, 0.84, -1.18]], fovStart: 39, fovEnd: 35, easing: "steady_doc" },
  { posPts: [[1.48, 1.62, 1.1], [1.05, 1.52, 0.35], [0.62, 1.46, -0.25]], lookPts: [[-1.15, 1.3, -1.86], [-1.1, 1.3, -1.88], [-1.05, 1.32, -1.9]], fovStart: 43, fovEnd: 38, easing: "easeInOut" },
  { posPts: [[-0.55, 1.92, 0.95], [0.0, 1.68, 0.15], [0.42, 1.45, -0.45]], lookPts: [[0.0, 0.84, -1.2], [-0.1, 0.8, -1.18], [-0.16, 0.78, -1.16]], fovStart: 44, fovEnd: 38, easing: "whip_settle" },
  { posPts: [[-1.75, 1.48, 0.72], [-1.15, 1.38, 0.0], [-0.62, 1.3, -0.45]], lookPts: [[0.38, 0.88, -1.2], [0.44, 0.86, -1.18], [0.5, 0.84, -1.18]], fovStart: 42, fovEnd: 36, easing: "carry_momentum" },
];

export const RecruitingDeskWorldV4: React.FC<WorldV4Props> = ({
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
    const env = makeWorldEnvMap(gl, "#76624d", "#5a4938", "#2d231a", "rgba(255,230,178,0.92)", "rgba(255,204,124,0.88)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const oakPBR = makeFullPBRMaps("oiled_oak", 256, 2, 1, 5151);
    const plasterPBR = makeFullPBRMaps("aged_concrete", 256, 2, 1.2, 5153);
    const brass = makeBrass1024();
    const aoDecal = makeContactAODecalTexture(128);
    const dossier = makePropDocTex("dossier");
    const doorGlass = makePropDocTex("frosted_door");
    const typedSheet = makePropDocTex("typewriter");
    const deskTopGeo = new RoundedBoxGeometry(1.62, 0.052, 0.82, 4, 0.01);
    const handsetGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.095, 0.098, -0.01),
        new THREE.Vector3(-0.05, 0.128, -0.01),
        new THREE.Vector3(0.05, 0.128, -0.01),
        new THREE.Vector3(0.095, 0.098, -0.01),
      ]),
      24,
      0.016,
      10,
      false,
    );
    const blindBeam = makeVolumetricCone("#ffe4a8", 0.16, 1.48);
    const lampBeam = makeVolumetricCone("#ffd082", 0.2, 1.3);
    const dustMat = makeDustMaterial([0.05, 1.0, -1.1], "#ffe6b8", 0.4);
    const dustGeo = makeDustGeo(90, [0, 1.15, -1.0], [1.9, 0.9, 1.2], 19514);
    return { oakPBR, plasterPBR, brass, aoDecal, dossier, doorGlass, typedSheet, deskTopGeo, handsetGeo, blindBeam, lampBeam, dustMat, dustGeo };
  }, []);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, []);

  useEffect(() => {
    return () => {
      assets.oakPBR.dispose(); assets.plasterPBR.dispose(); assets.brass.dispose();
      assets.aoDecal.dispose(); assets.dossier.dispose(); assets.doorGlass.dispose();
      assets.typedSheet.dispose(); assets.deskTopGeo.dispose(); assets.handsetGeo.dispose();
      assets.blindBeam.dispose(); assets.lampBeam.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  assets.blindBeam.uniforms.uTime.value = globalSec;
  assets.lampBeam.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;

  const cam = OFFICE_CAMS_V4[variantIdx % OFFICE_CAMS_V4.length];
  const { velocityPxPerSec } = applyCurvedCameraV4(camera, cam, localFrame, durationFrames, globalSec, variantIdx + 41);
  if (onVelocity) onVelocity(velocityPxPerSec);

  return (
    <>
      <color attach="background" args={["#524436"]} />
      <fog attach="fog" args={["#58493a", 7.5, 18]} />
      <hemisphereLight args={["#f8e4c4", "#7e6044", 2.75]} />
      <directionalLight position={[2.4, 3.0, 2.2]} color="#ffe8c4" intensity={2.15} />
      <pointLight position={[-1.2, 2.2, 1.2]} color="#fae6ca" intensity={6.5} distance={9.0} decay={1.45} />

      {/* Full 4-wall + floor + ceiling enclosure */}
      <mesh position={[0, -0.04, 0.2]} receiveShadow>
        <boxGeometry args={[5.6, 0.08, 5.2]} />
        <meshStandardMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} roughnessMap={assets.oakPBR.roughnessMap} roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.35, -1.96]} receiveShadow>
        <boxGeometry args={[5.6, 2.8, 0.12]} />
        <meshStandardMaterial map={assets.plasterPBR.map} normalMap={assets.plasterPBR.normalMap} normalScale={new THREE.Vector2(0.06, 0.06)} color="#cdc2b0" roughness={0.94} />
      </mesh>
      <mesh position={[0, 1.35, 2.75]}><boxGeometry args={[5.6, 2.8, 0.12]} /><meshStandardMaterial map={assets.plasterPBR.map} color="#bfb4a0" roughness={0.92} /></mesh>
      <mesh position={[0, 0.54, -1.89]} receiveShadow>
        <boxGeometry args={[5.6, 1.08, 0.06]} />
        <meshStandardMaterial map={assets.oakPBR.map} roughness={0.58} />
      </mesh>
      {[-2.75, 2.75].map((wx) => (
        <mesh key={wx} position={[wx, 1.35, 0.2]} receiveShadow>
          <boxGeometry args={[0.12, 2.8, 5.2]} />
          <meshStandardMaterial map={assets.plasterPBR.map} normalMap={assets.plasterPBR.normalMap} normalScale={new THREE.Vector2(0.06, 0.06)} color="#c6baa6" roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[0, 2.74, 0.2]}><boxGeometry args={[5.6, 0.08, 5.2]} /><meshStandardMaterial color="#8f8370" roughness={0.88} /></mesh>

      {/* Molded Door Casing + Frosted RCN Recruiting Door */}
      <group position={[-1.12, 1.06, -1.86]}>
        <mesh><boxGeometry args={[1.14, 2.24, 0.06]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.54} /></mesh>
        <mesh castShadow><boxGeometry args={[0.96, 2.12, 0.08]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
        <mesh position={[0, 0.34, 0.044]}>
          <planeGeometry args={[0.68, 0.96]} />
          <meshStandardMaterial map={assets.doorGlass} emissive="#9cb8cc" emissiveIntensity={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0.36, -0.06, 0.07]}><sphereGeometry args={[0.032, 14, 12]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
      </group>

      {/* Framed Venetian Blind Window with wooden sill & soft daylight shaft */}
      <group position={[1.1, 1.52, -1.86]}>
        <mesh position={[0, 0, -0.02]}><planeGeometry args={[1.18, 1.2]} /><meshBasicMaterial color="#bfd4e2" /></mesh>
        {/* Window casing & deep sill */}
        <mesh position={[0, 0.63, 0.04]}><boxGeometry args={[1.32, 0.08, 0.1]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
        <mesh position={[0, -0.63, 0.06]}><boxGeometry args={[1.36, 0.09, 0.16]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
        {[-0.62, 0.62].map((fx) => (
          <mesh key={fx} position={[fx, 0, 0.04]}><boxGeometry args={[0.08, 1.28, 0.1]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
        ))}
        {Array.from({ length: 12 }).map((_, bi) => (
          <mesh key={bi} position={[0, -0.52 + bi * 0.095, 0.03]} rotation={[0.42, 0, 0]}>
            <boxGeometry args={[1.14, 0.05, 0.01]} />
            <meshStandardMaterial color="#aea28e" roughness={0.76} />
          </mesh>
        ))}
        <mesh position={[-0.28, -0.45, 0.95]} rotation={[-0.95, 0, 0.25]} material={assets.blindBeam}>
          <cylinderGeometry args={[0.32, 0.95, 2.1, 24, 1, true]} />
        </mesh>
      </group>

      {/* Standing Demara silhouette positioned cleanly left of desk (NEVER blocks camera-to-desk sightline!) */}
      <StylizedFigureV4 role="recruiter" position={[0.18, 0, -1.62]} rotationY={0} globalSec={globalSec} seed={14} scale={0.96} />
      <StylizedFigureV4 role="officer" position={[-1.18, 0, -0.55]} rotationY={2.05} globalSec={globalSec} seed={21} scale={0.96} />

      {/* Walnut filing cabinet */}
      <group position={[2.12, 0.68, -1.56]}>
        <mesh castShadow receiveShadow><boxGeometry args={[0.52, 1.36, 0.56]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.58} /></mesh>
        {[-0.4, 0, 0.4].map((dy) => (
          <mesh key={dy} position={[0, dy, 0.29]}><boxGeometry args={[0.12, 0.035, 0.025]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} /></mesh>
        ))}
      </group>

      {/* Hero walnut recruiting desk + Contact AO */}
      <group position={[0, 0, -1.2]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.0, 1.2]} /><meshBasicMaterial map={assets.aoDecal} transparent opacity={0.72} depthWrite={false} /></mesh>
        <mesh geometry={assets.deskTopGeo} position={[0, 0.734, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)} roughnessMap={assets.oakPBR.roughnessMap} roughness={0.62} clearcoat={0.28} clearcoatRoughness={0.36} />
        </mesh>
        <mesh position={[0, 0.64, 0]}><boxGeometry args={[1.46, 0.14, 0.7]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.58} /></mesh>
        {[-0.7, 0.7].map((lx) => [-0.32, 0.32].map((lz) => (
          <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]} castShadow><boxGeometry args={[0.072, 0.68, 0.072]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
        )))}
      </group>

      {/* DR. JOSEPH C. CYR Dossier + red rubber stamp */}
      <group position={[-0.2, 0.762, -1.16]} rotation={[0, 0.1, 0]}>
        <mesh position={[0, 0.004, 0]} castShadow><boxGeometry args={[0.3, 0.008, 0.38]} /><meshStandardMaterial color="#c4a678" roughness={0.9} /></mesh>
        <mesh position={[0.01, 0.009, 0.006]} rotation={[-Math.PI / 2, 0, -0.04]}><planeGeometry args={[0.25, 0.33]} /><meshStandardMaterial map={assets.dossier} color="#e2dacb" roughness={0.95} /></mesh>
        <mesh position={[0.2, 0.01, 0.09]}><boxGeometry args={[0.095, 0.018, 0.065]} /><meshStandardMaterial color="#342322" roughness={0.75} /></mesh>
        <mesh position={[0.2, 0.02, 0.09]}><boxGeometry args={[0.08, 0.004, 0.05]} /><meshStandardMaterial color="#9c2420" roughness={0.85} /></mesh>
      </group>

      {/* Vintage Underwood typewriter */}
      <group position={[0.34, 0.76, -1.24]} rotation={[0, -0.34, 0]}>
        <mesh position={[0, 0.048, 0]} castShadow><boxGeometry args={[0.3, 0.096, 0.28]} /><meshStandardMaterial color="#202428" roughness={0.36} metalness={0.72} /></mesh>
        <mesh position={[0, 0.125, -0.06]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.026, 0.026, 0.34, 18]} /><meshStandardMaterial color="#2e3236" roughness={0.44} metalness={0.75} /></mesh>
        <mesh position={[0, 0.205, -0.08]} rotation={[-0.28, 0, 0]}><planeGeometry args={[0.21, 0.24]} /><meshStandardMaterial map={assets.typedSheet} color="#e4dccb" roughness={0.94} side={THREE.DoubleSide} /></mesh>
      </group>

      {/* Compound Bakelite Rotary Telephone (curved TubeGeometry handset + cradle!) */}
      <group position={[-0.58, 0.76, -1.22]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.036, 0]} castShadow><cylinderGeometry args={[0.072, 0.088, 0.072, 16]} /><meshStandardMaterial color="#1d1e22" roughness={0.2} metalness={0.15} /></mesh>
        <mesh position={[0, 0.068, 0.06]} rotation={[Math.PI * 0.35, 0, 0]}><cylinderGeometry args={[0.042, 0.042, 0.012, 22]} /><meshStandardMaterial color="#dfd4be" roughness={0.4} /></mesh>
        <mesh geometry={assets.handsetGeo} castShadow><meshStandardMaterial color="#1d1e22" roughness={0.18} metalness={0.16} /></mesh>
      </group>

      {/* Green-enamel banker lamp */}
      <group position={[-0.42, 0.76, -1.46]}>
        <mesh position={[0, 0.014, 0]} castShadow><cylinderGeometry args={[0.075, 0.088, 0.028, 24]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.94} /></mesh>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.01, 0.011, 0.34, 14]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
        <mesh position={[0, 0.34, 0.04]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.28, 0.08, 0.14]} /><meshPhysicalMaterial color="#1f6e4b" roughness={0.18} clearcoat={0.9} /></mesh>
        <spotLight
          ref={spotRef}
          position={[0, 0.29, 0.06]}
          color="#ffd28a"
          intensity={4.5}
          distance={4.2}
          angle={0.95}
          penumbra={0.68}
          decay={1.6}
          castShadow
          shadow-mapSize={SOFT_SHADOW_PRESET.mapSize}
          shadow-bias={SOFT_SHADOW_PRESET.bias}
          shadow-normalBias={SOFT_SHADOW_PRESET.normalBias}
          shadow-radius={SOFT_SHADOW_PRESET.radius}
        />
        <mesh position={[0.06, 0.08, 0.14]} rotation={[0.22, 0, -0.15]} material={assets.lampBeam}>
          <cylinderGeometry args={[0.1, 0.42, 0.52, 24, 1, true]} />
        </mesh>
      </group>
      <object3D ref={spotTargetRef} position={[-0.08, 0.78, -1.18]} />

      <points geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
};
