import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import type { WorldProps } from "./CayugaDeckWorld";
import {
  makeBrass1024,
  makeConcrete1024,
  makePropDocTex,
  makeWood1024,
  makeWorldEnvMap,
} from "../texturesPro";
import { applyCameraPreset, makeDustGeo, makeDustMaterial, makeVolumetricCone } from "../shadersPro";

const OFFICE_CAMS = [
  { p0: [-1.45, 1.52, 1.35], p1: [-0.35, 1.35, 0.05], l0: [0.0, 1.05, -1.2], l1: [0.0, 0.92, -1.18] },
  { p0: [0.9, 1.4, 0.25], p1: [0.25, 1.24, -0.58], l0: [-0.15, 0.86, -1.18], l1: [-0.18, 0.79, -1.14] }, // Cyr dossier APPROVED hero!
  { p0: [-0.95, 1.32, 0.08], p1: [-0.45, 1.22, -0.55], l0: [0.28, 0.88, -1.22], l1: [0.34, 0.86, -1.2] }, // typewriter hero!
  { p0: [1.35, 1.58, 0.85], p1: [0.85, 1.48, 0.0], l0: [-1.15, 1.32, -1.88], l1: [-1.1, 1.3, -1.9] }, // frosted RCN door!
  { p0: [0.0, 1.85, 0.75], p1: [-0.1, 1.48, -0.35], l0: [0.05, 0.8, -1.2], l1: [-0.12, 0.78, -1.16] }, // high overhead desk sweep
  { p0: [-1.55, 1.44, 0.55], p1: [-0.8, 1.34, -0.35], l0: [0.42, 0.88, -1.2], l1: [0.5, 0.84, -1.18] }, // rotary phone push
  { p0: [0.4, 1.26, -0.38], p1: [-0.08, 1.24, -0.56], l0: [-0.18, 0.78, -1.16], l1: [-0.1, 0.78, -1.16] },
  { p0: [-0.65, 1.42, 0.55], p1: [0.65, 1.5, 0.95], l0: [0.0, 1.0, -1.3], l1: [-0.2, 1.15, -1.5] },
];

export const RecruitingDeskWorld: React.FC<WorldProps> = ({ localFrame, durationFrames, globalSec, variantIdx }) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#4b3e30", "#3a3026", "#1d1610", "rgba(255,222,162,0.88)", "rgba(255,190,108,0.82)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const walnut = makeWood1024(false, [72, 42, 24], 1.2, 1, 5151);
    const floor = makeWood1024(true, [64, 38, 22], 3, 2, 5152);
    const plaster = makeConcrete1024("#a49b8c", 1.5, 1.2, 5153);
    const brass = makeBrass1024();
    const dossier = makePropDocTex("dossier");
    const doorGlass = makePropDocTex("frosted_door");
    const typedSheet = makePropDocTex("typewriter");
    const deskTopGeo = new RoundedBoxGeometry(1.62, 0.052, 0.82, 4, 0.01);
    const shadeGeo = new RoundedBoxGeometry(0.28, 0.08, 0.14, 3, 0.025);
    const blindBeam = makeVolumetricCone("#ffdda0", 0.14, 1.5);
    const lampBeam = makeVolumetricCone("#ffc878", 0.22, 1.3);
    const dustMat = makeDustMaterial([0.05, 1.0, -1.1], "#ffe4ad", 0.42);
    const dustGeo = makeDustGeo(90, [0, 1.15, -1.0], [1.8, 0.9, 1.1], 19514);
    return { walnut, floor, plaster, brass, dossier, doorGlass, typedSheet, deskTopGeo, shadeGeo, blindBeam, lampBeam, dustMat, dustGeo };
  }, []);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, []);

  useEffect(() => {
    return () => {
      assets.walnut.dispose(); assets.floor.dispose(); assets.plaster.dispose(); assets.brass.dispose();
      assets.dossier.dispose(); assets.doorGlass.dispose(); assets.typedSheet.dispose();
      assets.deskTopGeo.dispose(); assets.shadeGeo.dispose();
      assets.blindBeam.dispose(); assets.lampBeam.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
  assets.blindBeam.uniforms.uTime.value = globalSec;
  assets.lampBeam.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;
  const cam = OFFICE_CAMS[variantIdx % OFFICE_CAMS.length];
  applyCameraPreset(camera, cam.p0 as [number, number, number], cam.p1 as [number, number, number], cam.l0 as [number, number, number], cam.l1 as [number, number, number], t, 0.012, variantIdx);

  return (
    <>
      <color attach="background" args={["#18120e"]} />
      <fog attach="fog" args={["#1e1712", 5.5, 13]} />
      <hemisphereLight args={["#d2b086", "#2a1c12", 0.85]} />
      <directionalLight position={[2.2, 2.8, 1.8]} color="#f5cf98" intensity={0.75} />

      {/* Hardwood plank floor */}
      <mesh position={[0, -0.04, -0.2]} receiveShadow>
        <boxGeometry args={[5.2, 0.08, 4.8]} />
        <meshStandardMaterial map={assets.floor.map} bumpMap={assets.floor.bumpMap} bumpScale={0.015} roughnessMap={assets.floor.roughnessMap} roughness={0.68} />
      </mesh>
      {/* Back wall: aged warm cream plaster upper + dark walnut wainscoting lower */}
      <mesh position={[0, 1.35, -1.96]} receiveShadow>
        <boxGeometry args={[5.2, 2.8, 0.12]} />
        <meshStandardMaterial map={assets.plaster.map} bumpMap={assets.plaster.bumpMap} bumpScale={0.004} roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.54, -1.89]} receiveShadow>
        <boxGeometry args={[5.2, 1.08, 0.06]} />
        <meshStandardMaterial map={assets.walnut.map} bumpMap={assets.walnut.bumpMap} bumpScale={0.014} roughness={0.58} />
      </mesh>
      {[-2.55, 2.55].map((wx) => (
        <mesh key={wx} position={[wx, 1.35, -0.2]} receiveShadow>
          <boxGeometry args={[0.12, 2.8, 4.8]} />
          <meshStandardMaterial map={assets.plaster.map} roughness={0.9} />
        </mesh>
      ))}

      {/* Frosted glass office door ("ROYAL CANADIAN NAVY · RECRUITING OFFICE") */}
      <group position={[-1.12, 1.06, -1.86]}>
        <mesh castShadow><boxGeometry args={[0.96, 2.12, 0.08]} /><meshStandardMaterial map={assets.walnut.map} roughness={0.56} /></mesh>
        <mesh position={[0, 0.34, 0.044]}>
          <planeGeometry args={[0.68, 0.96]} />
          <meshStandardMaterial map={assets.doorGlass} emissive="#7b94a8" emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0.36, -0.06, 0.07]}><sphereGeometry args={[0.03, 14, 12]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
      </group>

      {/* Soft diffused Venetian blind window casting warm muted daylight shaft */}
      <group position={[1.1, 1.52, -1.86]}>
        <mesh><planeGeometry args={[1.16, 1.18]} /><meshBasicMaterial color="#9eb4c4" /></mesh>
        {Array.from({ length: 12 }).map((_, bi) => (
          <mesh key={bi} position={[0, -0.52 + bi * 0.095, 0.03]} rotation={[0.42, 0, 0]}>
            <boxGeometry args={[1.14, 0.052, 0.01]} />
            <meshStandardMaterial color="#8d8272" roughness={0.78} />
          </mesh>
        ))}
        <mesh position={[-0.28, -0.45, 0.95]} rotation={[-0.95, 0, 0.25]} material={assets.blindBeam}>
          <cylinderGeometry args={[0.32, 0.95, 2.1, 24, 1, true]} />
        </mesh>
      </group>

      {/* Walnut wooden filing cabinet */}
      <group position={[2.02, 0.68, -1.56]}>
        <mesh castShadow receiveShadow><boxGeometry args={[0.52, 1.36, 0.56]} /><meshStandardMaterial map={assets.walnut.map} roughness={0.58} /></mesh>
        {[-0.4, 0, 0.4].map((dy) => (
          <mesh key={dy} position={[0, dy, 0.29]}>
            <boxGeometry args={[0.12, 0.035, 0.025]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} />
          </mesh>
        ))}
      </group>

      {/* Hero walnut recruiting desk (top y=0.760) */}
      <group position={[0, 0, -1.2]}>
        <mesh geometry={assets.deskTopGeo} position={[0, 0.734, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial map={assets.walnut.map} bumpMap={assets.walnut.bumpMap} bumpScale={0.014} roughnessMap={assets.walnut.roughnessMap} roughness={0.52} clearcoat={0.38} clearcoatRoughness={0.26} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0.64, 0]}><boxGeometry args={[1.46, 0.14, 0.7]} /><meshStandardMaterial map={assets.walnut.map} roughness={0.58} /></mesh>
        {[-0.7, 0.7].map((lx) => [-0.32, 0.32].map((lz) => (
          <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]} castShadow><boxGeometry args={[0.072, 0.68, 0.072]} /><meshStandardMaterial map={assets.walnut.map} roughness={0.56} /></mesh>
        )))}
      </group>

      {/* Hero DR. JOSEPH C. CYR Dossier + red rubber APPROVED stamp + ink pad */}
      <group position={[-0.2, 0.762, -1.16]} rotation={[0, 0.1, 0]}>
        <mesh position={[0, 0.004, 0]} castShadow receiveShadow><boxGeometry args={[0.3, 0.008, 0.38]} /><meshStandardMaterial color="#b99c6d" roughness={0.9} /></mesh>
        <mesh position={[0.01, 0.009, 0.006]} rotation={[-Math.PI / 2, 0, -0.04]}>
          <planeGeometry args={[0.25, 0.33]} />
          <meshStandardMaterial map={assets.dossier} color="#dad2c2" roughness={0.95} envMapIntensity={0.06} />
        </mesh>
        {/* Wooden rubber stamp & red ink pad */}
        <mesh position={[0.2, 0.01, 0.09]}><boxGeometry args={[0.095, 0.018, 0.065]} /><meshStandardMaterial color="#2a1d1c" roughness={0.75} /></mesh>
        <mesh position={[0.2, 0.02, 0.09]}><boxGeometry args={[0.08, 0.004, 0.05]} /><meshStandardMaterial color="#8c1d19" roughness={0.85} /></mesh>
        <group position={[0.21, 0.02, -0.03]}>
          <mesh position={[0, 0.012, 0]} castShadow><boxGeometry args={[0.068, 0.024, 0.036]} /><meshStandardMaterial color="#462b1c" roughness={0.62} /></mesh>
          <mesh position={[0, 0.055, 0]} castShadow><cylinderGeometry args={[0.014, 0.011, 0.072, 14]} /><meshStandardMaterial color="#583420" roughness={0.5} /></mesh>
        </group>
      </group>

      {/* Vintage 1951 cast-iron Underwood typewriter + typed sheet */}
      <group position={[0.34, 0.76, -1.24]} rotation={[0, -0.34, 0]}>
        <mesh position={[0, 0.048, 0]} castShadow><boxGeometry args={[0.3, 0.096, 0.28]} /><meshStandardMaterial color="#181b1e" roughness={0.38} metalness={0.72} envMapIntensity={1.4} /></mesh>
        <mesh position={[0, 0.125, -0.06]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.026, 0.026, 0.34, 18]} /><meshStandardMaterial color="#24272b" roughness={0.44} metalness={0.75} /></mesh>
        <mesh position={[0, 0.205, -0.08]} rotation={[-0.28, 0, 0]}>
          <planeGeometry args={[0.21, 0.24]} />
          <meshStandardMaterial map={assets.typedSheet} color="#dcd4c4" roughness={0.94} side={THREE.DoubleSide} />
        </mesh>
        {/* Brass & black key bank */}
        {Array.from({ length: 4 }).map((_, row) => Array.from({ length: 7 }).map((__, col) => (
          <mesh key={`${row}_${col}`} position={[-0.105 + col * 0.035, 0.082 - row * 0.012, 0.04 + row * 0.028]}>
            <cylinderGeometry args={[0.009, 0.009, 0.014, 10]} />
            <meshStandardMaterial color="#c9b48d" roughness={0.35} metalness={0.6} />
          </mesh>
        )))}
      </group>

      {/* Black bakelite rotary telephone */}
      <group position={[-0.58, 0.76, -1.22]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.042, 0]} castShadow><boxGeometry args={[0.14, 0.084, 0.16]} /><meshStandardMaterial color="#141518" roughness={0.22} metalness={0.18} envMapIntensity={1.6} /></mesh>
        <mesh position={[0, 0.068, 0.06]} rotation={[Math.PI * 0.35, 0, 0]}><cylinderGeometry args={[0.042, 0.042, 0.012, 22]} /><meshStandardMaterial color="#d2c8b2" roughness={0.4} /></mesh>
        <mesh position={[0, 0.105, -0.01]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.018, 0.018, 0.22, 14]} /><meshStandardMaterial color="#141518" roughness={0.2} envMapIntensity={1.6} /></mesh>
      </group>

      {/* Classic green-enamel banker lamp + warm shadow spotlight */}
      <group position={[-0.42, 0.76, -1.46]}>
        <mesh position={[0, 0.014, 0]} castShadow><cylinderGeometry args={[0.075, 0.088, 0.028, 24]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.94} envMapIntensity={1.8} /></mesh>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.01, 0.011, 0.34, 14]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
        <mesh geometry={assets.shadeGeo} position={[0, 0.34, 0.04]} rotation={[0.25, 0, 0]} castShadow>
          <meshPhysicalMaterial color="#1d5f41" roughness={0.18} clearcoat={0.9} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0, 0.305, 0.04]}><sphereGeometry args={[0.024, 14, 12]} /><meshBasicMaterial color="#ffe2a2" /></mesh>
        <spotLight
          ref={spotRef}
          position={[0, 0.29, 0.06]}
          color="#ffcb7c"
          intensity={3.4}
          distance={3.2}
          angle={0.9}
          penumbra={0.68}
          decay={1.8}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <mesh position={[0.06, 0.08, 0.14]} rotation={[0.22, 0, -0.15]} material={assets.lampBeam}>
          <cylinderGeometry args={[0.1, 0.42, 0.52, 28, 1, true]} />
        </mesh>
      </group>
      <object3D ref={spotTargetRef} position={[-0.08, 0.78, -1.18]} />

      <points geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
};
