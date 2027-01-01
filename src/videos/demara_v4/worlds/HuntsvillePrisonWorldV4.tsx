import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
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

const PRISON_CAMS_V4: CurvedCamPreset[] = [
  { posPts: [[-0.6, 1.62, 4.6], [-0.25, 1.5, 2.8], [0.05, 1.44, 1.35]], lookPts: [[0.0, 1.45, -3.5], [0.0, 1.35, -3.8], [0.0, 1.25, -4.0]], fovStart: 44, fovEnd: 38, easing: "carry_momentum" },
  { posPts: [[1.05, 1.36, 2.45], [0.65, 1.24, 1.4], [0.25, 1.18, 0.55]], lookPts: [[-0.3, 0.88, -0.62], [-0.28, 0.84, -0.62], [-0.26, 0.8, -0.62]], fovStart: 40, fovEnd: 34, easing: "easeOutCubic" },
  { posPts: [[-1.18, 0.96, 3.3], [-0.85, 1.28, 1.8], [-0.52, 1.52, 0.65]], lookPts: [[0.65, 1.55, -2.8], [0.8, 1.85, -2.5], [0.95, 2.1, -2.2]], fovStart: 44, fovEnd: 38, easing: "easeInCubic" },
  { posPts: [[1.0, 2.75, 3.5], [0.55, 2.55, 2.0], [0.15, 2.42, 0.65]], lookPts: [[-0.25, 1.45, -2.8], [-0.15, 1.25, -3.2], [-0.05, 1.05, -3.5]], fovStart: 44, fovEnd: 38, easing: "steady_doc" },
  // Reverse corridor glide — now faces FULLY ENCLOSED +z wall w/ barred doorway! (fixes void bug!)
  { posPts: [[-0.45, 1.48, -1.2], [-0.15, 1.46, 0.65], [0.15, 1.44, 2.2]], lookPts: [[0.0, 1.55, 6.2], [0.05, 1.5, 6.4], [0.0, 1.42, 6.4]], fovStart: 43, fovEnd: 37, easing: "carry_momentum" },
  { posPts: [[0.42, 1.26, 0.35], [0.12, 1.18, 0.0], [-0.14, 1.14, -0.26]], lookPts: [[-0.26, 0.8, -0.62], [-0.25, 0.79, -0.62], [-0.24, 0.78, -0.62]], fovStart: 38, fovEnd: 33, easing: "whip_settle" },
];

export interface PrisonWorldV4Props extends WorldV4Props {
  demaraPhoto?: THREE.Texture;
}

export const HuntsvillePrisonWorldV4: React.FC<PrisonWorldV4Props> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  demaraPhoto,
  onVelocity,
}) => {
  const { camera, gl, scene } = useThree();
  const barRef = useRef<THREE.InstancedMesh>(null!);
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#6c6458", "#485058", "#2b2f33", "rgba(212,228,244,0.82)", "rgba(255,208,128,0.88)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const concPBR = makeFullPBRMaps("aged_concrete", 256, 3, 2, 1955);
    const floorPBR = makeFullPBRMaps("aged_concrete", 256, 3, 4, 1956);
    const oakPBR = makeFullPBRMaps("oiled_oak", 256, 1, 1, 1957);
    const brass = makeBrass1024();
    const aoDecal = makeContactAODecalTexture(128);
    const lifeMag = makePropDocTex("life_mag");
    const lampCone = makeVolumetricCone("#ffd288", 0.18, 1.38);
    const dustMat = makeDustMaterial([0, 1.6, -1.2], "#ffe0a8", 0.34);
    const dustGeo = makeDustGeo(85, [0, 1.8, -0.5], [2.6, 2.2, 5.4], 19558);

    const bars: THREE.Matrix4[] = [];
    const tmp = new THREE.Object3D();
    for (const sideX of [-1.72, 1.72]) {
      for (const baseY of [1.28, 3.85]) {
        for (let z = -4.8; z <= 5.2; z += 0.22) {
          tmp.position.set(sideX, baseY, z);
          tmp.updateMatrix();
          bars.push(tmp.matrix.clone());
        }
      }
    }
    return { concPBR, floorPBR, oakPBR, brass, aoDecal, lifeMag, lampCone, dustMat, dustGeo, bars };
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
      assets.concPBR.dispose(); assets.floorPBR.dispose(); assets.oakPBR.dispose();
      assets.brass.dispose(); assets.aoDecal.dispose(); assets.lifeMag.dispose();
      assets.lampCone.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  assets.lampCone.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;

  const cam = PRISON_CAMS_V4[variantIdx % PRISON_CAMS_V4.length];
  const { velocityPxPerSec } = applyCurvedCameraV4(camera, cam, localFrame, durationFrames, globalSec, variantIdx + 67);
  if (onVelocity) onVelocity(velocityPxPerSec);

  const sweepX = Math.sin(globalSec * 0.45) * 0.85;

  return (
    <>
      <color attach="background" args={["#464e56"]} />
      <fog attach="fog" args={["#4e565e", 8.0, 22]} />
      <hemisphereLight args={["#d6e0ea", "#7c7062", 3.1]} />
      <directionalLight position={[1.8, 4.4, 3.6]} color="#ebf0f5" intensity={1.9} />
      <pointLight position={[0.0, 3.4, 4.8]} color="#ffe4b8" intensity={15.0} distance={11.0} decay={1.4} />

      {/* Floor */}
      <mesh position={[0, -0.05, 0.4]} receiveShadow>
        <boxGeometry args={[7.0, 0.1, 13.8]} />
        <meshStandardMaterial map={assets.floorPBR.map} normalMap={assets.floorPBR.normalMap} normalScale={new THREE.Vector2(0.1, 0.1)} roughnessMap={assets.floorPBR.roughnessMap} color="#7c8186" roughness={0.86} />
      </mesh>
      {/* -Z back wall */}
      <mesh position={[0, 2.7, -5.6]} receiveShadow>
        <boxGeometry args={[7.0, 5.6, 0.22]} />
        <meshStandardMaterial map={assets.concPBR.map} normalMap={assets.concPBR.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)} color="#9aa0a6" roughness={0.94} />
      </mesh>
      {/* FIXED +Z end wall with steel barred security exit door (NO void!) */}
      <mesh position={[0, 2.7, 6.4]} receiveShadow>
        <boxGeometry args={[7.0, 5.6, 0.22]} />
        <meshStandardMaterial map={assets.concPBR.map} normalMap={assets.concPBR.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)} color="#969ca2" roughness={0.94} />
      </mesh>
      <group position={[0, 1.32, 6.26]}>
        <mesh><boxGeometry args={[1.45, 2.65, 0.1]} /><meshStandardMaterial color="#3c444c" roughness={0.48} metalness={0.78} /></mesh>
        {[-0.4, -0.2, 0.0, 0.2, 0.4].map((bx) => (
          <mesh key={bx} position={[bx, 0.25, -0.06]}><cylinderGeometry args={[0.02, 0.02, 1.85, 8]} /><meshStandardMaterial color="#252a30" roughness={0.4} metalness={0.86} /></mesh>
        ))}
        {/* Illuminated exit transom */}
        <mesh position={[0, 1.52, -0.06]}><boxGeometry args={[0.68, 0.24, 0.06]} /><meshBasicMaterial color="#ffdca0" /></mesh>
      </group>
      {/* Left & right outer walls + ceiling */}
      {[-3.2, 3.2].map((wx) => (
        <mesh key={wx} position={[wx, 2.7, 0.4]} receiveShadow>
          <boxGeometry args={[0.2, 5.6, 13.8]} />
          <meshStandardMaterial map={assets.concPBR.map} normalMap={assets.concPBR.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)} color="#9aa0a6" roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 0.4]}><boxGeometry args={[7.0, 0.16, 13.8]} /><meshStandardMaterial color="#42484f" roughness={0.9} /></mesh>

      {/* Instanced steel bars (useLayoutEffect + frustumCulled=false!) */}
      <instancedMesh ref={barRef} args={[undefined, undefined, assets.bars.length]} frustumCulled={false} castShadow receiveShadow>
        <cylinderGeometry args={[0.022, 0.022, 2.52, 8]} />
        <meshStandardMaterial color="#4a535c" roughness={0.38} metalness={0.84} />
      </instancedMesh>

      {/* Upper steel catwalks + diagonal support brackets + stairs! */}
      {[-2.35, 2.35].map((sx) => (
        <React.Fragment key={sx}>
          <mesh position={[sx, 2.55, 0.2]} receiveShadow><boxGeometry args={[1.45, 0.14, 12.2]} /><meshStandardMaterial color="#3c434a" roughness={0.54} metalness={0.68} /></mesh>
          <mesh position={[sx > 0 ? 1.66 : -1.66, 3.45, 0.2]}><boxGeometry args={[0.05, 0.05, 12.0]} /><meshStandardMaterial color="#4e5862" roughness={0.46} metalness={0.78} /></mesh>
          {[-3.6, -1.2, 1.2, 3.6].map((bz) => (
            <mesh key={bz} position={[sx > 0 ? 2.55 : -2.55, 2.15, bz]} rotation={[0, 0, sx > 0 ? 0.65 : -0.65]}>
              <boxGeometry args={[0.08, 0.95, 0.08]} />
              <meshStandardMaterial color="#353b42" roughness={0.5} metalness={0.72} />
            </mesh>
          ))}
        </React.Fragment>
      ))}
      {/* Access stairs at far end rising to tier 2 WITH angled steel stringer rails! */}
      {Array.from({ length: 10 }).map((_, si) => (
        <mesh key={si} position={[1.15, 0.24 + si * 0.24, -4.95 + si * 0.26]}>
          <boxGeometry args={[0.78, 0.05, 0.24]} />
          <meshStandardMaterial color="#404850" roughness={0.5} metalness={0.72} />
        </mesh>
      ))}
      {[0.74, 1.56].map((sx) => (
        <mesh key={sx} position={[sx, 1.32, -3.78]} rotation={[0.825, 0, 0]}>
          <boxGeometry args={[0.06, 3.3, 0.14]} />
          <meshStandardMaterial color="#323940" roughness={0.48} metalness={0.78} />
        </mesh>
      ))}

      {/* Active Guards positioned cleanly clear of desk & camera */}
      <StylizedFigureV4 role="guard" position={[-1.08, 0, -1.6]} rotationY={0.75} globalSec={globalSec} seed={42} />
      <StylizedFigureV4 role="guard" position={[-2.15, 2.62, -1.6]} rotationY={1.4} globalSec={globalSec} seed={49} scale={0.96} />

      {/* Suspended glowing caged bulbs (covers +Z door too!) */}
      {[-3.2, -0.4, 2.4, 4.8].map((lz, idx) => (
        <group key={lz} position={[0, 4.35, lz]}>
          <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.012, 0.012, 1.1, 8]} /><meshStandardMaterial color="#25282c" /></mesh>
          <mesh><coneGeometry args={[0.24, 0.14, 20, 1, true]} /><meshStandardMaterial color="#484f58" roughness={0.4} metalness={0.7} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.05, 0]}><sphereGeometry args={[0.065, 12, 10]} /><meshBasicMaterial color="#ffe5aa" /></mesh>
          <pointLight position={[0, -0.18, 0]} color="#ffd084" intensity={idx === 1 ? 10.5 : 7.5} distance={9.5} decay={1.55} />
          <mesh position={[0, -1.6, 0]} material={assets.lampCone}><cylinderGeometry args={[0.22, 1.45, 3.1, 24, 1, true]} /></mesh>
        </group>
      ))}

      <spotLight
        ref={spotRef}
        position={[0.6, 4.2, 2.6]}
        color="#ffd490"
        intensity={10.5}
        distance={13}
        angle={0.54}
        penumbra={0.58}
        decay={1.45}
        castShadow
        shadow-mapSize={SOFT_SHADOW_PRESET.mapSize}
        shadow-bias={SOFT_SHADOW_PRESET.bias}
        shadow-normalBias={SOFT_SHADOW_PRESET.normalBias}
        shadow-radius={SOFT_SHADOW_PRESET.radius}
      />
      <object3D ref={spotTargetRef} position={[sweepX, 0.5, -1.2]} />

      {/* Lieutenant's wooden desk + Contact AO + 1952 LIFE Magazine */}
      <group position={[-0.26, 0, -0.62]} rotation={[0, 0.16, 0]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.85]} /><meshBasicMaterial map={assets.aoDecal} transparent opacity={0.72} depthWrite={false} /></mesh>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[0.88, 0.048, 0.54]} /><meshStandardMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)} roughness={0.68} /></mesh>
        {[-0.36, 0.36].map((lx) => [-0.2, 0.2].map((lz) => (
          <mesh key={`${lx}_${lz}`} position={[lx, 0.36, lz]}><boxGeometry args={[0.06, 0.72, 0.06]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.62} /></mesh>
        )))}
        <mesh position={[0.04, 0.774, 0.04]} rotation={[-Math.PI / 2, 0, -0.22]}><planeGeometry args={[0.27, 0.34]} /><meshStandardMaterial map={assets.lifeMag} color="#e2d9c8" roughness={0.78} /></mesh>
        {demaraPhoto && (
          <mesh position={[0.04, 0.775, 0.028]} rotation={[-Math.PI / 2, 0, -0.22]}><planeGeometry args={[0.118, 0.168]} /><meshStandardMaterial map={demaraPhoto} color="#d4cec4" roughness={0.84} /></mesh>
        )}
        <mesh position={[-0.26, 0.78, 0.1]} rotation={[0, 0.4, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.012, 0.065, 14]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
      </group>

      <points geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
};
