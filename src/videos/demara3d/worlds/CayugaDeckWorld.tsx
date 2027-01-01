import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import {
  makeBrass1024,
  makeSteelPlate1024,
  makeWetDeckPlate1024,
  makeWood1024,
  makeWorldEnvMap,
} from "../texturesPro";
import {
  applyCameraPreset,
  makeOceanMaterial,
  makeRainLines,
  makeSeaSkyMaterial,
  makeVolumetricCone,
} from "../shadersPro";

export interface WorldProps {
  localFrame: number;
  durationFrames: number;
  globalSec: number;
  variantIdx: number;
  isOutro?: boolean;
}

const CAYUGA_CAMS: Array<{
  p0: [number, number, number];
  p1: [number, number, number];
  l0: [number, number, number];
  l1: [number, number, number];
}> = [
  // 0: Clear wide view across wet deck catching superstructure, brass porthole, searchlight, lifebuoy & wooden sampan!
  { p0: [2.4, 2.25, 5.2], p1: [0.6, 1.85, 3.1], l0: [-0.8, 1.25, -1.5], l1: [0.4, 0.95, -2.4] },
  // 1: Low-angle water level looking up at curved wooden sampan pulling alongside hull
  { p0: [6.4, 0.95, 1.8], p1: [4.8, 1.15, -0.2], l0: [2.4, 0.4, -3.2], l1: [1.8, 0.8, -2.4] },
  // 2: Steel boarding ladder hero push
  { p0: [4.5, 2.1, 1.4], p1: [3.2, 1.55, -0.1], l0: [2.0, 0.75, -1.8], l1: [2.0, 0.35, -2.2] },
  // 3: Wet diamond-plate deck low skim catching amber & green reflections
  { p0: [3.8, 0.95, 3.8], p1: [1.2, 1.22, 1.6], l0: [-1.2, 1.4, -1.6], l1: [-0.2, 1.1, -2.6] },
  // 4: Searchlight tower dramatic upward push
  { p0: [1.6, 1.35, 3.6], p1: [0.2, 1.75, 2.2], l0: [-2.2, 2.6, -1.4], l1: [-1.6, 2.1, -2.2] },
  // 5: Lifebuoy & rail horizon view over stormy Yellow Sea
  { p0: [-0.2, 1.62, 1.8], p1: [1.2, 1.52, 1.2], l0: [0.8, 1.05, -3.8], l1: [3.2, 0.65, -4.8] },
  // 6: Tracking past supply crates toward glowing bridge porthole
  { p0: [3.6, 1.75, 2.4], p1: [0.4, 1.6, 2.2], l0: [-1.4, 1.35, -1.0], l1: [-2.2, 1.4, -0.9] },
  // 7: Slow high pull-back into storm fog (outro + end credits!)
  { p0: [1.6, 1.9, 2.8], p1: [4.2, 3.1, 6.8], l0: [-0.6, 1.15, -2.0], l1: [-0.8, 0.9, -2.6] },
];

export const CayugaDeckWorld: React.FC<WorldProps> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  isOutro = false,
}) => {
  const { camera, gl, scene } = useThree();
  const searchRef = useRef<THREE.Group>(null!);
  const boatRef = useRef<THREE.Group>(null!);
  const rainRef = useRef<THREE.LineSegments>(null!);
  const lampRef = useRef<THREE.SpotLight>(null!);
  const lampTargetRef = useRef<THREE.Object3D>(null!);
  const stanchionRef = useRef<THREE.InstancedMesh>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#2e465e", "#1c2d3f", "#0d1620", "rgba(155,198,232,0.92)", "rgba(255,188,92,0.75)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const deck = makeWetDeckPlate1024(4, 3);
    const hull = makeSteelPlate1024("#38516b", 3, 1.2, 1951);
    const crateWood = makeWood1024(true, [96, 68, 42], 1, 1, 3311);
    const boatWood = makeWood1024(true, [64, 44, 28], 2, 1, 9021);
    const brass = makeBrass1024();
    const oceanMat = makeOceanMaterial();
    const skyMat = makeSeaSkyMaterial();
    const searchCone = makeVolumetricCone("#dbeeff", 0.16, 1.25);
    const lampCone = makeVolumetricCone("#ffbe6b", 0.15, 1.45);
    const rainGeo = makeRainLines(460, 14, 7.5, 14, 19511);
    const crateGeo = new RoundedBoxGeometry(0.76, 0.56, 0.58, 2, 0.02);
    const buoyCanvas = document.createElement("canvas");
    buoyCanvas.width = 512;
    buoyCanvas.height = 512;
    const bctx = buoyCanvas.getContext("2d")!;
    bctx.fillStyle = "#c8522e";
    bctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = "#ebe6da";
    for (let i = 0; i < 4; i++) {
      bctx.fillRect(i * 128 + 20, 0, 28, 512);
    }
    const buoyTex = new THREE.CanvasTexture(buoyCanvas);
    buoyTex.colorSpace = THREE.SRGBColorSpace;
    const boatShape = new THREE.Shape();
    boatShape.moveTo(0, 2.15);
    boatShape.quadraticCurveTo(0.82, 0.9, 0.82, -0.4);
    boatShape.quadraticCurveTo(0.82, -1.75, 0, -2.15);
    boatShape.quadraticCurveTo(-0.82, -1.75, -0.82, -0.4);
    boatShape.quadraticCurveTo(-0.82, 0.9, 0, 2.15);
    const boatHullGeo = new THREE.ExtrudeGeometry(boatShape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2 });
    boatHullGeo.rotateX(Math.PI / 2);
    return { deck, hull, crateWood, boatWood, brass, oceanMat, skyMat, searchCone, lampCone, rainGeo, crateGeo, buoyTex, boatHullGeo };
  }, []);

  useLayoutEffect(() => {
    if (stanchionRef.current) {
      const m = new THREE.Object3D();
      for (let i = 0; i < 12; i++) {
        m.position.set(-5.5 + i * 1.0, 0.56, -2.02);
        m.updateMatrix();
        stanchionRef.current.setMatrixAt(i, m.matrix);
      }
      stanchionRef.current.instanceMatrix.needsUpdate = true;
    }
    if (lampRef.current && lampTargetRef.current) {
      lampRef.current.target = lampTargetRef.current;
    }
  }, []);

  useEffect(() => {
    return () => {
      assets.deck.dispose();
      assets.hull.dispose();
      assets.crateWood.dispose();
      assets.boatWood.dispose();
      assets.brass.dispose();
      assets.oceanMat.dispose();
      assets.skyMat.dispose();
      assets.searchCone.dispose();
      assets.lampCone.dispose();
      assets.rainGeo.dispose();
      assets.crateGeo.dispose();
      assets.buoyTex.dispose();
      assets.boatHullGeo.dispose();
    };
  }, [assets]);

  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
  assets.oceanMat.uniforms.uTime.value = globalSec;
  assets.skyMat.uniforms.uTime.value = globalSec;
  assets.searchCone.uniforms.uTime.value = globalSec;
  assets.lampCone.uniforms.uTime.value = globalSec;

  // Gentle searchlight sweep across dark foggy water
  const sweepYaw = Math.sin(globalSec * 0.42) * 0.46;
  const sampanBobY = -1.28 + Math.sin(globalSec * 1.35) * 0.14;
  const sampanRoll = Math.sin(globalSec * 1.15) * 0.08;
  const deckRoll = Math.sin(globalSec * 0.72) * 0.015;
  const rainFallY = -((globalSec * 8.5) % 4.0);

  const cam = isOutro ? CAYUGA_CAMS[7] : CAYUGA_CAMS[variantIdx % 7];
  applyCameraPreset(camera, cam.p0, cam.p1, cam.l0, cam.l1, t, 0.025, variantIdx);

  return (
    <>
      <color attach="background" args={["#13202e"]} />
      <fog attach="fog" args={["#182736", 7.5, 28]} />
      <hemisphereLight args={["#7fa8cc", "#152332", 0.95]} />
      <directionalLight position={[-6, 9, 6]} color="#9bc2e6" intensity={0.85} />

      {/* Rolling animated Yellow Sea ocean */}
      <mesh position={[0, -1.35, -6]} rotation={[-Math.PI / 2, 0, 0]} material={assets.oceanMat}>
        <planeGeometry args={[64, 64, 64, 64]} />
      </mesh>

      {/* Distant overcast twilight horizon sky dome panel (ultra-wide so zero edge ever shows!) */}
      <mesh position={[0, 6.2, -26]} material={assets.skyMat}>
        <planeGeometry args={[140, 34]} />
      </mesh>

      {/* Curved wooden guerrilla sampan bobbing alongside the starboard hull */}
      <group
        ref={boatRef}
        position={[3.2, sampanBobY, -4.1]}
        rotation={[Math.sin(globalSec * 0.9) * 0.03, -0.38, sampanRoll]}
      >
        <mesh geometry={assets.boatHullGeo} position={[0, 0.46, 0]} castShadow>
          <meshStandardMaterial
            map={assets.boatWood.map}
            bumpMap={assets.boatWood.bumpMap}
            bumpScale={0.02}
            roughness={0.78}
          />
        </mesh>
        {/* Cross wooden rowing thwarts */}
        {[-0.8, 0.0, 0.8].map((tz) => (
          <mesh key={tz} position={[0, 0.48, tz]}>
            <boxGeometry args={[1.38, 0.06, 0.24]} />
            <meshStandardMaterial map={assets.crateWood.map} roughness={0.82} />
          </mesh>
        ))}
        {/* Swaying warm bow lantern post */}
        <mesh position={[0, 0.68, -1.55]}><cylinderGeometry args={[0.025, 0.03, 0.52, 8]} /><meshStandardMaterial color="#2a1f16" /></mesh>
        <mesh position={[0, 0.96, -1.55]}>
          <sphereGeometry args={[0.11, 14, 12]} />
          <meshBasicMaterial color="#ffd58a" />
        </mesh>
        <pointLight position={[0, 1.0, -1.55]} color="#ffbe68" intensity={5.2} distance={8.5} decay={1.7} />
      </group>

      {/* HMCS Cayuga Destroyer Deck & Superstructure (gentle sea swell) */}
      <group rotation={[0, 0, deckRoll]}>
        {/* Wet diamond-plate steel main deck */}
        <mesh position={[0, -0.05, 2.0]} receiveShadow>
          <boxGeometry args={[14, 0.12, 8.2]} />
          <meshStandardMaterial
            map={assets.deck.map}
            bumpMap={assets.deck.bumpMap}
            bumpScale={0.018}
            roughnessMap={assets.deck.roughnessMap}
            roughness={0.62}
            metalness={0.62}
            envMapIntensity={1.45}
          />
        </mesh>

        {/* Vertical hull drop into the Yellow Sea */}
        <mesh position={[0, -1.25, -2.1]}>
          <boxGeometry args={[14, 2.4, 0.18]} />
          <meshStandardMaterial
            map={assets.hull.map}
            bumpMap={assets.hull.bumpMap}
            bumpScale={0.022}
            roughnessMap={assets.hull.roughnessMap}
            roughness={0.65}
            metalness={0.48}
          />
        </mesh>

        {/* Mid-left bridge superstructure bulkhead */}
        <mesh position={[-3.4, 1.75, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 3.5, 3.2]} />
          <meshStandardMaterial
            map={assets.hull.map}
            bumpMap={assets.hull.bumpMap}
            bumpScale={0.022}
            roughnessMap={assets.hull.roughnessMap}
            roughness={0.64}
            metalness={0.44}
          />
        </mesh>
        {/* Warm glowing circular bridge porthole on superstructure */}
        <mesh position={[-1.68, 1.65, -0.1]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.24, 28]} />
          <meshBasicMaterial color="#ffd58e" />
        </mesh>
        <mesh position={[-1.67, 1.65, -0.1]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.25, 0.04, 12, 28]} />
          <meshStandardMaterial map={assets.brass.map} roughness={0.35} metalness={0.92} envMapIntensity={2.0} />
        </mesh>

        {/* Overhead deck floodlight casting warm amber puddle reflections on wet treadplate */}
        <mesh position={[-1.65, 2.42, 0.65]}>
          <boxGeometry args={[0.3, 0.16, 0.22]} />
          <meshBasicMaterial color="#ffe1aa" />
        </mesh>
        <spotLight
          ref={lampRef}
          position={[-1.55, 2.38, 0.65]}
          color="#ffc572"
          intensity={14}
          distance={12}
          angle={0.9}
          penumbra={0.65}
          decay={1.5}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <object3D ref={lampTargetRef} position={[1.2, 0, 0.4]} />
        <mesh position={[-0.75, 1.45, 0.65]} rotation={[0, 0, -0.58]} material={assets.lampCone}>
          <cylinderGeometry args={[0.14, 1.45, 2.4, 28, 1, true]} />
        </mesh>

        {/* Sweeping bridge searchlight slicing through sea fog */}
        <group ref={searchRef} position={[-2.2, 3.35, -1.6]} rotation={[-0.22, sweepYaw, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.26, 0.46, 24]} />
            <meshStandardMaterial color="#1f2e3d" roughness={0.45} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0, -0.24]}>
            <circleGeometry args={[0.2, 24]} />
            <meshBasicMaterial color="#eef6ff" />
          </mesh>
          <mesh position={[0, 0, -5.2]} rotation={[Math.PI / 2, 0, 0]} material={assets.searchCone}>
            <cylinderGeometry args={[0.22, 2.6, 10.2, 32, 1, true]} />
          </mesh>
        </group>

        {/* Instanced lifeline stanchions + tensioned rails (frustumCulled=false!) */}
        <instancedMesh ref={stanchionRef} args={[undefined, undefined, 12]} frustumCulled={false}>
          <cylinderGeometry args={[0.028, 0.034, 1.12, 8]} />
          <meshStandardMaterial color="#587088" roughness={0.44} metalness={0.76} envMapIntensity={1.6} />
        </instancedMesh>
        {[0.48, 0.82, 1.1].map((ry) => (
          <mesh key={ry} position={[0, ry, -2.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 11.4, 8]} />
            <meshStandardMaterial color="#6e869c" roughness={0.42} metalness={0.78} />
          </mesh>
        ))}

        {/* Red port navigation lantern + green starboard lantern */}
        <mesh position={[-1.95, 3.55, -1.7]}>
          <sphereGeometry args={[0.09, 14, 12]} />
          <meshBasicMaterial color="#ff4a36" />
        </mesh>
        <pointLight position={[-1.95, 3.55, -1.5]} color="#ff4a36" intensity={2.6} distance={4.5} decay={2} />
        <mesh position={[4.6, 1.24, -2.02]}>
          <sphereGeometry args={[0.08, 14, 12]} />
          <meshBasicMaterial color="#3ee090" />
        </mesh>
        <pointLight position={[4.6, 1.24, -1.8]} color="#3ee090" intensity={2.2} distance={4.2} decay={2} />

        {/* Orange-white lifebuoy ring hung on rail */}
        <mesh position={[-0.1, 0.72, -1.93]}>
          <torusGeometry args={[0.32, 0.078, 14, 32]} />
          <meshStandardMaterial map={assets.buoyTex} roughness={0.56} metalness={0.04} />
        </mesh>

        {/* Steel boarding ladder descending toward sampan */}
        <group position={[2.25, -0.5, -2.2]} rotation={[0.16, 0, 0]}>
          {[-0.28, 0.28].map((lx) => (
            <mesh key={lx} position={[lx, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 2.8, 10]} />
              <meshStandardMaterial color="#465d73" roughness={0.45} metalness={0.8} />
            </mesh>
          ))}
          {Array.from({ length: 9 }).map((_, ri) => (
            <mesh key={ri} position={[0, -1.2 + ri * 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.015, 0.015, 0.56, 8]} />
              <meshStandardMaterial color="#5c7288" roughness={0.45} metalness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Wooden naval supply crates lashed on wet deck */}
        <mesh geometry={assets.crateGeo} position={[-0.85, 0.28, 0.4]} rotation={[0, 0.14, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={assets.crateWood.map} bumpMap={assets.crateWood.bumpMap} bumpScale={0.016} roughness={0.84} />
        </mesh>
        <mesh geometry={assets.crateGeo} position={[-0.1, 0.28, -0.15]} rotation={[0, -0.22, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={assets.crateWood.map} bumpMap={assets.crateWood.bumpMap} bumpScale={0.016} roughness={0.84} />
        </mesh>
      </group>

      {/* Slanted diagonal falling rain streaks */}
      <lineSegments ref={rainRef} geometry={assets.rainGeo} position={[0, 3.8 + rainFallY, -1]}>
        <lineBasicMaterial color="#b4cde4" transparent opacity={0.28} />
      </lineSegments>
    </>
  );
};
