import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import type { WorldProps } from "./CayugaDeckWorld";
import {
  makeBrass1024,
  makeCloth512,
  makeHospitalTile1024,
  makePropDocTex,
  makeWetDeckPlate1024,
  makeWorldEnvMap,
} from "../texturesPro";
import { applyCameraPreset, makeDustGeo, makeDustMaterial, makeVolumetricCone } from "../shadersPro";

const OR_CAMS = [
  { p0: [-2.1, 1.62, 1.85], p1: [-1.15, 1.48, 0.6], l0: [0.0, 1.05, -0.55], l1: [0.0, 0.98, -0.45] },
  { p0: [1.85, 1.55, 1.2], p1: [0.85, 1.38, 0.3], l0: [0.0, 0.92, -0.4], l1: [-0.25, 0.95, -0.45] },
  { p0: [-0.55, 1.48, 0.72], p1: [-0.22, 1.26, 0.12], l0: [0.58, 0.88, -0.35], l1: [0.74, 0.86, -0.25] }, // Mayo surgical tray hero!
  { p0: [-0.2, 1.58, 0.95], p1: [-0.4, 1.55, -0.15], l0: [-1.25, 1.52, -1.9], l1: [-1.25, 1.48, -1.95] }, // X-ray lightbox push!
  { p0: [0.0, 2.25, 1.2], p1: [0.0, 2.02, 0.35], l0: [0.0, 0.85, -0.45], l1: [0.15, 0.82, -0.35] }, // high overhead drama
  { p0: [1.55, 1.32, 0.55], p1: [0.95, 1.25, -0.12], l0: [-0.35, 1.38, -0.35], l1: [-0.55, 1.48, -0.4] }, // IV bottle + lamp
  { p0: [-1.55, 1.35, 1.45], p1: [-0.35, 1.35, 1.15], l0: [0.2, 1.15, -0.8], l1: [-0.1, 1.05, -0.5] },
  { p0: [0.5, 1.42, 0.55], p1: [1.65, 1.65, 1.85], l0: [0.0, 0.95, -0.4], l1: [-0.2, 1.15, -0.75] },
];

export const SickbayORWorld: React.FC<WorldProps> = ({ localFrame, durationFrames, globalSec, variantIdx }) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#4c6c68", "#2d4240", "#161d1c", "rgba(218,244,242,0.95)", "rgba(255,212,150,0.68)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const tile = makeHospitalTile1024(4, 2);
    const floor = makeWetDeckPlate1024(3, 3);
    const sheet = makeCloth512("#d2cec2", 3, 3);
    const drape = makeCloth512("#3b6458", 4, 4); // classic surgical green-teal cloth
    const brass = makeBrass1024();
    const xray = makePropDocTex("xray");
    const clipboard = makePropDocTex("clipboard");
    const tableGeo = new RoundedBoxGeometry(1.92, 0.1, 0.72, 3, 0.025);
    const trayGeo = new RoundedBoxGeometry(0.46, 0.024, 0.32, 3, 0.008);
    const domeGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.05, 0.19),
      new THREE.Vector2(0.18, 0.16),
      new THREE.Vector2(0.32, 0.06),
      new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.34, -0.01),
      new THREE.Vector2(0.3, 0.06),
      new THREE.Vector2(0.16, 0.15),
    ], 36);
    const beamMat = makeVolumetricCone("#dff4ea", 0.18, 1.35);
    const dustMat = makeDustMaterial([0, 1.35, -0.4], "#e0f6f0", 0.32);
    const dustGeo = makeDustGeo(75, [0, 1.35, -0.4], [1.6, 1.1, 1.2], 19518);
    return { tile, floor, sheet, drape, brass, xray, clipboard, tableGeo, trayGeo, domeGeo, beamMat, dustMat, dustGeo };
  }, []);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, []);

  useEffect(() => {
    return () => {
      assets.tile.dispose(); assets.floor.dispose(); assets.sheet.dispose(); assets.drape.dispose();
      assets.brass.dispose(); assets.xray.dispose(); assets.clipboard.dispose();
      assets.tableGeo.dispose(); assets.trayGeo.dispose(); assets.domeGeo.dispose();
      assets.beamMat.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
  assets.beamMat.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;
  const roll = Math.sin(globalSec * 0.85) * 0.012;
  const cam = OR_CAMS[variantIdx % OR_CAMS.length];
  applyCameraPreset(camera, cam.p0 as [number, number, number], cam.p1 as [number, number, number], cam.l0 as [number, number, number], cam.l1 as [number, number, number], t, 0.016, variantIdx);

  return (
    <>
      <color attach="background" args={["#0f1c1d"]} />
      <fog attach="fog" args={["#142425", 5.5, 13]} />
      <hemisphereLight args={["#9ac8c4", "#232a28", 0.92]} />
      <directionalLight position={[-2.2, 2.6, 2.0]} color="#b4dcd8" intensity={0.75} />

      <group rotation={[0, 0, roll]}>
        {/* Glazed ceramic seafoam surgical tiles */}
        <mesh position={[0, 1.35, -2.0]} receiveShadow>
          <boxGeometry args={[5.4, 2.8, 0.12]} />
          <meshStandardMaterial map={assets.tile.map} bumpMap={assets.tile.bumpMap} bumpScale={0.015} roughnessMap={assets.tile.roughnessMap} roughness={0.44} metalness={0.04} />
        </mesh>
        {[-2.65, 2.65].map((wx) => (
          <mesh key={wx} position={[wx, 1.35, 0]} receiveShadow>
            <boxGeometry args={[0.12, 2.8, 5.2]} />
            <meshStandardMaterial map={assets.tile.map} bumpMap={assets.tile.bumpMap} bumpScale={0.015} roughnessMap={assets.tile.roughnessMap} roughness={0.44} />
          </mesh>
        ))}
        {/* Dark steel wet deck floor */}
        <mesh position={[0, -0.04, 0]} receiveShadow>
          <boxGeometry args={[5.6, 0.08, 5.4]} />
          <meshStandardMaterial map={assets.floor.map} bumpMap={assets.floor.bumpMap} bumpScale={0.014} roughnessMap={assets.floor.roughnessMap} roughness={0.56} metalness={0.58} />
        </mesh>
        {/* Overhead steel ceiling beams */}
        <mesh position={[0, 2.75, 0]}>
          <boxGeometry args={[5.6, 0.08, 5.4]} />
          <meshStandardMaterial color="#1f2d2e" roughness={0.68} metalness={0.42} />
        </mesh>

        {/* Glowing X-Ray wall lightbox showing thoracic ribcage + bullet frag circled in red! */}
        <group position={[-1.25, 1.52, -1.91]}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 0.94, 0.06]} />
            <meshStandardMaterial color="#8fa0a4" roughness={0.32} metalness={0.85} envMapIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0, 0.034]}>
            <planeGeometry args={[0.68, 0.84]} />
            <meshBasicMaterial map={assets.xray} />
          </mesh>
          <pointLight position={[0, 0, 0.25]} color="#88d0ec" intensity={2.2} distance={3.2} decay={2} />
        </group>

        {/* Steel wall supply cabinet + clipboard log */}
        <group position={[1.18, 1.48, -1.86]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.86, 0.24]} />
            <meshStandardMaterial color="#9eb0ac" roughness={0.36} metalness={0.65} envMapIntensity={1.3} />
          </mesh>
          <mesh position={[-0.22, 0, 0.13]}><planeGeometry args={[0.36, 0.72]} /><meshPhysicalMaterial color="#b4d0cc" transparent opacity={0.36} roughness={0.12} clearcoat={1} /></mesh>
          <mesh position={[0.22, 0, 0.13]}><planeGeometry args={[0.36, 0.72]} /><meshPhysicalMaterial color="#b4d0cc" transparent opacity={0.36} roughness={0.12} clearcoat={1} /></mesh>
        </group>

        {/* Center hero stainless-steel operating table */}
        <group position={[0, 0, -0.45]}>
          <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.16, 0.26, 0.84, 24]} /><meshStandardMaterial color="#9ba8ac" roughness={0.28} metalness={0.9} envMapIntensity={1.7} /></mesh>
          <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.42, 0.46, 0.08, 28]} /><meshStandardMaterial color="#727f84" roughness={0.34} metalness={0.86} /></mesh>
          <mesh geometry={assets.tableGeo} position={[0, 0.86, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#c4cfd2" roughness={0.24} metalness={0.92} envMapIntensity={1.8} />
          </mesh>
          {/* Draped soft surgical teal-green & cream sheets */}
          <mesh position={[0, 0.916, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.76, 0.032, 0.66]} />
            <meshStandardMaterial map={assets.sheet.map} bumpMap={assets.sheet.bumpMap} bumpScale={0.008} roughness={0.94} />
          </mesh>
          <mesh position={[-0.12, 0.938, 0.0]} castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.022, 0.62]} />
            <meshStandardMaterial map={assets.drape.map} bumpMap={assets.drape.bumpMap} bumpScale={0.01} roughness={0.95} />
          </mesh>
          {/* Leather torso restraint straps */}
          {[-0.45, 0.42].map((sx) => (
            <mesh key={sx} position={[sx, 0.93, 0]}>
              <boxGeometry args={[0.055, 0.055, 0.72]} />
              <meshStandardMaterial color="#2b1e16" roughness={0.78} />
            </mesh>
          ))}
        </group>

        {/* Wheeled Mayo stainless surgical tray + scalpels, clamps, gauze, clipboard */}
        <group position={[0.74, 0, -0.18]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow><cylinderGeometry args={[0.018, 0.02, 0.84, 14]} /><meshStandardMaterial color="#c4cfd4" roughness={0.22} metalness={0.96} envMapIntensity={2.0} /></mesh>
          <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.42, 0.04, 0.36]} /><meshStandardMaterial color="#58646a" roughness={0.38} metalness={0.85} /></mesh>
          <mesh geometry={assets.trayGeo} position={[0, 0.84, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#cfd9de" roughness={0.2} metalness={0.96} envMapIntensity={2.1} />
          </mesh>
          {/* Chrome scalpels & hemostat forceps */}
          {[-0.14, -0.09, -0.04].map((ix, idx) => (
            <mesh key={ix} position={[ix, 0.86, 0.02]} rotation={[Math.PI / 2, 0, 0.08 * idx]} castShadow>
              <cylinderGeometry args={[0.004, 0.006, 0.17, 10]} />
              <meshStandardMaterial color="#dce4ea" roughness={0.14} metalness={0.98} envMapIntensity={2.2} />
            </mesh>
          ))}
          {/* Sickbay 16/16 clipboard log */}
          <mesh position={[0.09, 0.858, 0.0]} rotation={[-Math.PI / 2, 0, 0.12]}>
            <planeGeometry args={[0.16, 0.22]} />
            <meshStandardMaterial map={assets.clipboard} roughness={0.88} />
          </mesh>
        </group>

        {/* Overhead IV chrome stand + hanging plasma bottle */}
        <group position={[-0.78, 0, -0.62]}>
          <mesh position={[0, 0.92, 0]} castShadow><cylinderGeometry args={[0.014, 0.016, 1.84, 14]} /><meshStandardMaterial color="#cad4da" roughness={0.22} metalness={0.96} envMapIntensity={1.9} /></mesh>
          <mesh position={[0.12, 1.82, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 0.24, 10]} /><meshStandardMaterial color="#cad4da" roughness={0.22} metalness={0.96} /></mesh>
          <mesh position={[0.18, 1.66, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.2, 20]} />
            <meshPhysicalMaterial color="#e6e8d4" roughness={0.1} transparent opacity={0.62} clearcoat={1} envMapIntensity={2.0} />
          </mesh>
          <mesh position={[0.18, 1.61, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.11, 18]} />
            <meshStandardMaterial color="#d8a84e" roughness={0.3} transparent opacity={0.72} />
          </mesh>
          {/* Brass anesthesia tank beside IV stand */}
          <mesh position={[-0.18, 0.44, -0.15]} castShadow><cylinderGeometry args={[0.095, 0.095, 0.88, 22]} /><meshStandardMaterial color="#2a5d4e" roughness={0.44} metalness={0.48} /></mesh>
          <mesh position={[-0.18, 0.91, -0.15]}><cylinderGeometry args={[0.032, 0.032, 0.08, 14]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} /></mesh>
        </group>

        {/* Overhead articulated surgical dome lamp + volumetric light cone! */}
        <group position={[0, 2.15, -0.45]}>
          <mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.035, 0.045, 0.68, 18]} /><meshStandardMaterial color="#8fa0a4" roughness={0.3} metalness={0.9} /></mesh>
          <mesh geometry={assets.domeGeo} castShadow>
            <meshStandardMaterial color="#cfd8dc" roughness={0.28} metalness={0.88} envMapIntensity={1.9} />
          </mesh>
          {/* Glowing surgical bulb cluster ring */}
          <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.038, 12, 32]} />
            <meshBasicMaterial color="#fff8e8" />
          </mesh>
          <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.12, 24]} />
            <meshBasicMaterial color="#fffaf0" />
          </mesh>
          <spotLight
            ref={spotRef}
            position={[0, 0, 0]}
            color="#f5f8f0"
            intensity={9.5}
            distance={4.8}
            angle={0.78}
            penumbra={0.62}
            decay={1.65}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <mesh position={[0, -0.68, 0]} material={assets.beamMat}>
            <cylinderGeometry args={[0.3, 0.96, 1.38, 36, 1, true]} />
          </mesh>
        </group>
        <object3D ref={spotTargetRef} position={[0, 0.85, -0.45]} />

        <points geometry={assets.dustGeo} material={assets.dustMat} />
      </group>
    </>
  );
};
