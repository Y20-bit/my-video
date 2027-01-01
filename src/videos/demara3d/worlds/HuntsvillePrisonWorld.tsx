import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { WorldProps } from "./CayugaDeckWorld";
import { makeBrass1024, makeConcrete1024, makePropDocTex, makeWood1024, makeWorldEnvMap } from "../texturesPro";
import { applyCameraPreset, makeDustGeo, makeDustMaterial, makeVolumetricCone } from "../shadersPro";

const PRISON_CAMS = [
  { p0: [-0.4, 1.58, 4.4], p1: [-0.1, 1.48, 1.6], l0: [0.0, 1.45, -3.5], l1: [0.0, 1.25, -3.8] },
  { p0: [0.85, 1.28, 2.2], p1: [0.35, 1.18, 0.65], l0: [-0.35, 0.85, -0.6], l1: [-0.28, 0.8, -0.62] }, // Guard desk + LIFE mag!
  { p0: [-1.1, 0.92, 3.2], p1: [-0.65, 1.42, 0.8], l0: [0.65, 1.55, -2.8], l1: [0.85, 1.95, -2.5] }, // Low upward steel bars!
  { p0: [0.9, 2.65, 3.4], p1: [0.4, 2.45, 0.8], l0: [-0.3, 1.35, -3.0], l1: [-0.1, 1.0, -3.4] }, // Upper tier catwalk!
  { p0: [-0.2, 1.4, -0.8], p1: [-0.35, 1.42, 2.4], l0: [0.0, 1.45, 3.5], l1: [0.1, 1.5, 4.5] }, // Reverse corridor glide
  { p0: [0.28, 1.18, 0.15], p1: [-0.12, 1.14, -0.22], l0: [-0.26, 0.8, -0.62], l1: [-0.24, 0.78, -0.62] }, // Tight LIFE mag reveal!
];

export interface PrisonWorldProps extends WorldProps {
  demaraPhoto?: THREE.Texture;
}

export const HuntsvillePrisonWorld: React.FC<PrisonWorldProps> = ({ localFrame, durationFrames, globalSec, variantIdx, demaraPhoto }) => {
  const { camera, gl, scene } = useThree();
  const barRef = useRef<THREE.InstancedMesh>(null!);
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#4a4338", "#2d3238", "#16181a", "rgba(180,202,224,0.68)", "rgba(255,192,102,0.85)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const concrete = makeConcrete1024("#6a7076", 3, 2, 1955);
    const floor = makeConcrete1024("#42464b", 3, 4, 1956);
    const wood = makeWood1024(false, [68, 46, 28], 1, 1, 1957);
    const brass = makeBrass1024();
    const lifeMag = makePropDocTex("life_mag");
    const lampCone = makeVolumetricCone("#ffcb78", 0.18, 1.38);
    const dustMat = makeDustMaterial([0, 1.6, -1.2], "#ffdca0", 0.34);
    const dustGeo = makeDustGeo(80, [0, 1.8, -0.5], [2.4, 2.2, 5.2], 19558);

    const bars: THREE.Matrix4[] = [];
    const tmp = new THREE.Object3D();
    // Left & right barred cell walls across 2 stacked tiers (9.6m corridor!)
    for (const sideX of [-1.72, 1.72]) {
      for (const baseY of [1.28, 3.85]) {
        for (let z = -4.6; z <= 4.4; z += 0.22) {
          tmp.position.set(sideX, baseY, z);
          tmp.rotation.set(0, 0, 0);
          tmp.scale.set(1, 1, 1);
          tmp.updateMatrix();
          bars.push(tmp.matrix.clone());
        }
      }
    }
    return { concrete, floor, wood, brass, lifeMag, lampCone, dustMat, dustGeo, bars };
  }, []);

  useLayoutEffect(() => {
    if (barRef.current) {
      assets.bars.forEach((m, i) => barRef.current!.setMatrixAt(i, m));
      barRef.current.instanceMatrix.needsUpdate = true;
    }
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, [assets]);

  useEffect(() => {
    return () => {
      assets.concrete.dispose(); assets.floor.dispose(); assets.wood.dispose();
      assets.brass.dispose(); assets.lifeMag.dispose(); assets.lampCone.dispose();
      assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
  assets.lampCone.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;
  const sweepX = Math.sin(globalSec * 0.45) * 0.85;
  const cam = PRISON_CAMS[variantIdx % PRISON_CAMS.length];
  applyCameraPreset(camera, cam.p0 as [number, number, number], cam.p1 as [number, number, number], cam.l0 as [number, number, number], cam.l1 as [number, number, number], t, 0.018, variantIdx);

  return (
    <>
      <color attach="background" args={["#15181c"]} />
      <fog attach="fog" args={["#191d22", 4.5, 14]} />
      <hemisphereLight args={["#7a8d9e", "#2b2117", 0.72]} />

      {/* Scuffed poured concrete corridor floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[6.8, 0.1, 13.0]} />
        <meshStandardMaterial map={assets.floor.map} bumpMap={assets.floor.bumpMap} bumpScale={0.018} roughnessMap={assets.floor.roughnessMap} roughness={0.86} />
      </mesh>
      {/* Back & outer cellblock walls */}
      <mesh position={[0, 2.7, -5.6]} receiveShadow>
        <boxGeometry args={[6.8, 5.6, 0.2]} />
        <meshStandardMaterial map={assets.concrete.map} bumpMap={assets.concrete.bumpMap} bumpScale={0.02} roughness={0.94} />
      </mesh>
      {[-3.15, 3.15].map((wx) => (
        <mesh key={wx} position={[wx, 2.7, 0]} receiveShadow>
          <boxGeometry args={[0.2, 5.6, 13]} />
          <meshStandardMaterial map={assets.concrete.map} bumpMap={assets.concrete.bumpMap} bumpScale={0.02} roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 0]}>
        <boxGeometry args={[6.8, 0.16, 13]} />
        <meshStandardMaterial color="#202327" roughness={0.9} />
      </mesh>

      {/* Instanced steel cellblock bars (two full tiers, frustumCulled=false!) */}
      <instancedMesh ref={barRef} args={[undefined, undefined, assets.bars.length]} frustumCulled={false} castShadow receiveShadow>
        <cylinderGeometry args={[0.022, 0.022, 2.52, 8]} />
        <meshStandardMaterial color="#3c444c" roughness={0.4} metalness={0.86} envMapIntensity={1.8} />
      </instancedMesh>

      {/* Upper steel catwalk slabs & horizontal lock rails */}
      {[-2.35, 2.35].map((sx) => (
        <React.Fragment key={sx}>
          <mesh position={[sx, 2.55, 0]} receiveShadow>
            <boxGeometry args={[1.45, 0.14, 11.4]} />
            <meshStandardMaterial color="#2e343a" roughness={0.56} metalness={0.68} />
          </mesh>
          <mesh position={[sx > 0 ? 1.66 : -1.66, 3.45, 0]}>
            <boxGeometry args={[0.05, 0.05, 11.2]} />
            <meshStandardMaterial color="#3c444c" roughness={0.48} metalness={0.78} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Suspended glowing caged industrial bulbs casting crisp bar shadows */}
      {[-3.2, -0.4, 2.4].map((lz, idx) => (
        <group key={lz} position={[0, 4.35, lz]}>
          <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.012, 0.012, 1.1, 8]} /><meshStandardMaterial color="#25282c" /></mesh>
          <mesh><coneGeometry args={[0.24, 0.14, 20, 1, true]} /><meshStandardMaterial color="#3a3f46" roughness={0.4} metalness={0.7} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.05, 0]}><sphereGeometry args={[0.06, 12, 10]} /><meshBasicMaterial color="#ffe09e" /></mesh>
          <pointLight position={[0, -0.18, 0]} color="#ffc876" intensity={idx === 1 ? 8.5 : 5.5} distance={7.5} decay={1.6} />
          <mesh position={[0, -1.6, 0]} material={assets.lampCone}>
            <cylinderGeometry args={[0.22, 1.45, 3.1, 24, 1, true]} />
          </mesh>
        </group>
      ))}

      {/* Sweeping amber guard searchlight */}
      <spotLight
        ref={spotRef}
        position={[0.6, 4.2, 2.6]}
        color="#ffd088"
        intensity={9.0}
        distance={11}
        angle={0.48}
        penumbra={0.55}
        decay={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <object3D ref={spotTargetRef} position={[sweepX, 0.5, -1.2]} />

      {/* Wooden Lieutenant's desk displaying the incriminating 1952 LIFE MAGAZINE back issue */}
      <group position={[-0.26, 0, -0.62]} rotation={[0, 0.16, 0]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[0.88, 0.048, 0.54]} /><meshStandardMaterial map={assets.wood.map} roughness={0.62} /></mesh>
        {[-0.36, 0.36].map((lx) => [-0.2, 0.2].map((lz) => (
          <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]}><boxGeometry args={[0.06, 0.72, 0.06]} /><meshStandardMaterial map={assets.wood.map} roughness={0.64} /></mesh>
        )))}
        {/* Open 1952 LIFE magazine with real 1951 Demara photograph! */}
        <mesh position={[0.04, 0.774, 0.04]} rotation={[-Math.PI / 2, 0, -0.22]}>
          <planeGeometry args={[0.27, 0.34]} />
          <meshStandardMaterial map={assets.lifeMag} color="#dad0c0" roughness={0.78} envMapIntensity={0.14} />
        </mesh>
        {demaraPhoto && (
          <mesh position={[0.04, 0.775, 0.028]} rotation={[-Math.PI / 2, 0, -0.22]}>
            <planeGeometry args={[0.118, 0.168]} />
            <meshStandardMaterial map={demaraPhoto} color="#c8c2b8" roughness={0.84} envMapIntensity={0.08} />
          </mesh>
        )}
        {/* Lieutenant's brass whistle */}
        <mesh position={[-0.26, 0.78, 0.1]} rotation={[0, 0.4, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.012, 0.065, 14]} />
          <meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} />
        </mesh>
      </group>

      <points geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
};
