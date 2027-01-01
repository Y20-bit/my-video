import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import {
  SOFT_SHADOW_PRESET,
  makeContactAODecalTexture,
  makeFullPBRMaps,
  makeProceduralHdriSkyDomeMaterial,
  makeRainLines,
  makeVolumetricCone,
} from "../../demara3d/realismStack";
import { makeBrass1024, makeWorldEnvMap } from "../../demara3d/texturesPro";
import { makeOceanMaterial } from "../../demara3d/shadersPro";
import { applyCurvedCameraV4, type CurvedCamPreset } from "../cameraRigV4";
import { StylizedFigureV4 } from "../charactersV4";

export interface WorldV4Props {
  localFrame: number;
  durationFrames: number;
  globalSec: number;
  variantIdx: number;
  isOutro?: boolean;
  onVelocity?: (pxPerSec: number) => void;
}

// 9 distinct curved CatmullRomCurve3 camera paths (zero linear sliders, dynamic FOV!)
const CAYUGA_CAMS_V4: CurvedCamPreset[] = [
  // 0: Clean establishing deck framing clear of sailors & crates; caged floodlight hood!
  { posPts: [[3.9, 2.35, 6.2], [2.2, 1.95, 4.3], [0.75, 1.65, 2.55]], lookPts: [[-0.5, 1.35, -1.5], [0.25, 1.15, -2.0], [0.55, 0.9, -2.4]], fovStart: 44, fovEnd: 38, easing: "carry_momentum", rollDeg: 0.9 },
  { posPts: [[7.2, 1.15, 2.4], [5.4, 0.92, 0.4], [3.9, 1.25, -1.4]], lookPts: [[2.6, 0.35, -3.5], [2.2, 0.55, -3.2], [1.6, 0.9, -2.2]], fovStart: 42, fovEnd: 36, easing: "easeOutCubic", rollDeg: -1.1 },
  { posPts: [[4.8, 2.35, 1.9], [3.6, 1.82, 0.4], [2.4, 1.45, -0.5]], lookPts: [[2.1, 0.72, -1.9], [2.0, 0.45, -2.1], [1.85, 0.25, -2.4]], fovStart: 40, fovEnd: 35, easing: "easeInOut" },
  { posPts: [[4.6, 1.18, 4.6], [2.3, 1.05, 2.8], [0.25, 1.35, 1.3]], lookPts: [[-1.0, 1.45, -1.5], [-0.4, 1.35, -1.8], [0.2, 1.15, -2.3]], fovStart: 45, fovEnd: 39, easing: "carry_momentum", rollDeg: 0.9 },
  { posPts: [[2.2, 1.25, 4.1], [0.9, 1.72, 2.8], [-0.4, 2.15, 1.7]], lookPts: [[-2.0, 2.75, -1.5], [-1.8, 2.45, -1.8], [-1.4, 2.1, -2.2]], fovStart: 43, fovEnd: 37, easing: "easeInCubic" },
  { posPts: [[-0.8, 1.72, 2.5], [0.5, 1.62, 1.8], [1.9, 1.48, 1.15]], lookPts: [[0.5, 1.15, -3.4], [1.8, 0.85, -4.4], [3.2, 0.65, -4.8]], fovStart: 42, fovEnd: 38, easing: "steady_doc" },
  { posPts: [[4.4, 1.9, 3.0], [2.4, 1.65, 2.5], [0.1, 1.55, 1.95]], lookPts: [[-1.2, 1.35, -0.9], [-1.8, 1.42, -0.95], [-2.1, 1.45, -1.1]], fovStart: 40, fovEnd: 35, easing: "whip_settle" },
  { posPts: [[-1.9, 2.6, 5.1], [0.1, 2.25, 4.6], [2.1, 1.85, 3.6]], lookPts: [[-1.5, 1.55, -0.8], [-0.2, 1.15, -1.6], [1.4, 0.85, -2.4]], fovStart: 46, fovEnd: 40, easing: "carry_momentum" },
  // 8: Single continuous sweeping outro pull-back into stormy dusk fog (b146_outro_credits!)
  { posPts: [[0.6, 1.55, 2.2], [2.8, 2.45, 5.0], [6.4, 3.9, 9.2]], lookPts: [[-0.8, 1.25, -1.8], [-1.0, 1.15, -2.2], [-1.2, 1.0, -2.6]], fovStart: 38, fovEnd: 46, easing: "steady_doc" },
];

export const CayugaDeckWorldV4: React.FC<WorldV4Props> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  isOutro = false,
  onVelocity,
}) => {
  const { camera, gl, scene } = useThree();
  const lampRef = useRef<THREE.SpotLight>(null!);
  const lampTargetRef = useRef<THREE.Object3D>(null!);
  const stanchionRef = useRef<THREE.InstancedMesh>(null!);
  const fgRef = useRef<THREE.InstancedMesh>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#426382", "#2b4258", "#162433", "rgba(182,216,244,0.95)", "rgba(255,198,108,0.85)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    // Full 4-map PBR (Procedural fBm + RGB Sobel Normal + Roughness + Crevice AO!)
    const deckPBR = makeFullPBRMaps("wet_steel", 256, 5, 3, 1951);
    const hullPBR = makeFullPBRMaps("painted_hull", 256, 3, 1.4, 1952);
    const oakPBR = makeFullPBRMaps("oiled_oak", 256, 1, 1, 3311);
    const brass = makeBrass1024();
    const aoDecal = makeContactAODecalTexture(128);
    // HDRI Procedural Overcast Dusk Sky Dome (zero plane corners!)
    const skyDomeMat = makeProceduralHdriSkyDomeMaterial("#4d6e8c", "#b2c8da", "#223446", [-0.55, 0.25, -0.78], "#ffe2b0");
    const oceanMat = makeOceanMaterial();
    oceanMat.uniforms.uDeep.value.set("#112636");
    oceanMat.uniforms.uShallow.value.set("#284a62");
    oceanMat.uniforms.uSky.value.set("#7d9db5");

    const searchCone = makeVolumetricCone("#e6f2ff", 0.17, 1.2);
    const lampCone = makeVolumetricCone("#ffc878", 0.18, 1.38);
    const rainGeo = makeRainLines(520, 18, 8.5, 18, 19519);
    const crateGeo = new RoundedBoxGeometry(0.76, 0.56, 0.58, 2, 0.025);
    const bollardGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.14, 0.0), new THREE.Vector2(0.12, 0.05),
      new THREE.Vector2(0.075, 0.08), new THREE.Vector2(0.075, 0.34), new THREE.Vector2(0.115, 0.38),
      new THREE.Vector2(0.11, 0.42), new THREE.Vector2(0.0, 0.43),
    ], 20);

    // Lifebuoy texture
    const bc = document.createElement("canvas");
    bc.width = 512; bc.height = 512;
    const bctx = bc.getContext("2d")!;
    bctx.fillStyle = "#c84e2c"; bctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = "#ece7db";
    for (let i = 0; i < 4; i++) bctx.fillRect(i * 128 + 20, 0, 28, 512);
    const buoyTex = new THREE.CanvasTexture(bc);
    buoyTex.colorSpace = THREE.SRGBColorSpace;

    // Hollow curved sampan outer shell + inner floor (fix solid extruded box!)
    const boatShape = new THREE.Shape();
    boatShape.moveTo(0, 2.2);
    boatShape.quadraticCurveTo(0.86, 0.9, 0.86, -0.4);
    boatShape.quadraticCurveTo(0.86, -1.8, 0, -2.2);
    boatShape.quadraticCurveTo(-0.86, -1.8, -0.86, -0.4);
    boatShape.quadraticCurveTo(-0.86, 0.9, 0, 2.2);
    const hole = new THREE.Path();
    hole.moveTo(0, 1.85);
    hole.quadraticCurveTo(0.68, 0.75, 0.68, -0.4);
    hole.quadraticCurveTo(0.68, -1.5, 0, -1.85);
    hole.quadraticCurveTo(-0.68, -1.5, -0.68, -0.4);
    hole.quadraticCurveTo(-0.68, 0.75, 0, 1.85);
    boatShape.holes.push(hole);
    const boatRimGeo = new THREE.ExtrudeGeometry(boatShape, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
    boatRimGeo.rotateX(Math.PI / 2);

    return { deckPBR, hullPBR, oakPBR, brass, aoDecal, skyDomeMat, oceanMat, searchCone, lampCone, rainGeo, crateGeo, bollardGeo, buoyTex, boatRimGeo };
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    if (stanchionRef.current) {
      for (let i = 0; i < 16; i++) {
        m.position.set(-7.2 + i * 0.96, 0.56, -2.02);
        m.updateMatrix();
        stanchionRef.current.setMatrixAt(i, m.matrix);
      }
      stanchionRef.current.instanceMatrix.needsUpdate = true;
    }
    if (fgRef.current) {
      for (let i = 0; i < 6; i++) {
        m.position.set(-4.5 + i * 2.1, 0.56, 3.85);
        m.updateMatrix();
        fgRef.current.setMatrixAt(i, m.matrix);
      }
      fgRef.current.instanceMatrix.needsUpdate = true;
    }
    if (lampRef.current && lampTargetRef.current) {
      lampRef.current.target = lampTargetRef.current;
    }
  }, []);

  useEffect(() => {
    return () => {
      assets.deckPBR.dispose(); assets.hullPBR.dispose(); assets.oakPBR.dispose();
      assets.brass.dispose(); assets.aoDecal.dispose(); assets.skyDomeMat.dispose();
      assets.oceanMat.dispose(); assets.searchCone.dispose(); assets.lampCone.dispose();
      assets.rainGeo.dispose(); assets.crateGeo.dispose(); assets.bollardGeo.dispose();
      assets.buoyTex.dispose(); assets.boatRimGeo.dispose();
    };
  }, [assets]);

  assets.oceanMat.uniforms.uTime.value = globalSec;
  assets.skyDomeMat.uniforms.uTime.value = globalSec;
  assets.searchCone.uniforms.uTime.value = globalSec;
  assets.lampCone.uniforms.uTime.value = globalSec;

  const cam = isOutro ? CAYUGA_CAMS_V4[8] : CAYUGA_CAMS_V4[variantIdx % 8];
  const { velocityPxPerSec } = applyCurvedCameraV4(camera, cam, localFrame, durationFrames, globalSec, variantIdx + 1);
  if (onVelocity) onVelocity(velocityPxPerSec);

  const sweepYaw = Math.sin(globalSec * 0.45) * 0.48;
  const sampanBobY = -1.32 + Math.sin(globalSec * 1.35) * 0.14;
  const sampanRoll = Math.sin(globalSec * 1.15) * 0.075;
  const deckRoll = Math.sin(globalSec * 0.72) * 0.015;
  const rainFallY = -((globalSec * 8.5) % 4.0);

  return (
    <>
      <color attach="background" args={["#3c5670"]} />
      <fog attach="fog" args={["#526d85", 10, 44]} />
      <hemisphereLight args={["#cbe0f2", "#4c6882", 2.55]} />
      <directionalLight position={[-9, 12, 8]} color="#d4e6f8" intensity={2.2} />
      <directionalLight position={[8, 5, -4]} color="#ffdca8" intensity={1.15} />

      {/* Point 5: Seamless HDRI Procedural Sky Dome */}
      <mesh material={assets.skyDomeMat}>
        <sphereGeometry args={[72, 32, 20]} />
      </mesh>

      {/* Huge 280x280 ocean plane — ZERO exposed corner seams from ANY angle! */}
      <mesh position={[0, -1.35, -10]} rotation={[-Math.PI / 2, 0, 0]} material={assets.oceanMat}>
        <planeGeometry args={[280, 280, 96, 96]} />
      </mesh>

      {/* Hollow wooden sampan with oars, thwarts & rowing figure */}
      <group position={[3.35, sampanBobY, -4.15]} rotation={[Math.sin(globalSec * 0.9) * 0.03, -0.36, sampanRoll]}>
        <mesh geometry={assets.boatRimGeo} position={[0, 0.56, 0]} castShadow>
          <meshStandardMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} roughnessMap={assets.oakPBR.roughnessMap} aoMap={assets.oakPBR.aoMap} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[1.3, 0.08, 3.3]} />
          <meshStandardMaterial map={assets.oakPBR.map} roughness={0.85} />
        </mesh>
        {[-0.8, 0.0, 0.8].map((tz) => (
          <mesh key={tz} position={[0, 0.44, tz]}>
            <boxGeometry args={[1.38, 0.06, 0.24]} />
            <meshStandardMaterial map={assets.oakPBR.map} roughness={0.82} />
          </mesh>
        ))}
        {/* Rowing sailor silhouette inside sampan */}
        <StylizedFigureV4 role="sailor" position={[0, 0.02, 0.1]} rotationY={Math.PI} globalSec={globalSec} seed={11} scale={0.92} />
        {/* Wooden oars */}
        {[-0.95, 0.95].map((ox) => (
          <mesh key={ox} position={[ox, 0.58, 0.1]} rotation={[0.1, 0, ox > 0 ? -0.32 : 0.32]}>
            <cylinderGeometry args={[0.02, 0.022, 1.9, 8]} />
            <meshStandardMaterial color="#6e5034" roughness={0.82} />
          </mesh>
        ))}
        <mesh position={[0, 0.72, -1.55]}><cylinderGeometry args={[0.025, 0.03, 0.54, 8]} /><meshStandardMaterial color="#2a1f16" /></mesh>
        <mesh position={[0, 1.0, -1.55]}><sphereGeometry args={[0.12, 14, 12]} /><meshBasicMaterial color="#ffe09c" /></mesh>
        <pointLight position={[0, 1.05, -1.55]} color="#ffc872" intensity={8.0} distance={11} decay={1.6} />
      </group>

      {/* HMCS Cayuga Destroyer Deck & Superstructure */}
      <group rotation={[0, 0, deckRoll]}>
        <mesh position={[0, -0.06, 2.0]} receiveShadow>
          <boxGeometry args={[18, 0.12, 8.8]} />
          <meshStandardMaterial
            map={assets.deckPBR.map}
            normalMap={assets.deckPBR.normalMap}
            normalScale={new THREE.Vector2(0.28, 0.28)}
            roughnessMap={assets.deckPBR.roughnessMap}
            aoMap={assets.deckPBR.aoMap}
            aoMapIntensity={0.5}
            roughness={0.8}
            metalness={0.46}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Hull drop & rub rail */}
        <mesh position={[0, -1.25, -2.1]}>
          <boxGeometry args={[18, 2.4, 0.22]} />
          <meshStandardMaterial map={assets.hullPBR.map} normalMap={assets.hullPBR.normalMap} normalScale={new THREE.Vector2(0.2, 0.2)} roughnessMap={assets.hullPBR.roughnessMap} roughness={0.72} metalness={0.36} />
        </mesh>
        <mesh position={[0, 0.06, -2.18]}>
          <boxGeometry args={[18, 0.14, 0.12]} />
          <meshStandardMaterial color="#2d4256" roughness={0.55} metalness={0.6} />
        </mesh>

        {/* Main bridge superstructure + funnel + mast + radar */}
        <mesh position={[-3.5, 1.8, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 3.6, 3.2]} />
          <meshStandardMaterial map={assets.hullPBR.map} normalMap={assets.hullPBR.normalMap} normalScale={new THREE.Vector2(0.18, 0.18)} roughnessMap={assets.hullPBR.roughnessMap} roughness={0.72} metalness={0.34} />
        </mesh>
        {/* Bridge upper pilothouse + glowing brass windows */}
        <mesh position={[-3.4, 3.85, -0.55]} castShadow>
          <boxGeometry args={[2.9, 0.85, 2.2]} />
          <meshStandardMaterial map={assets.hullPBR.map} roughness={0.6} metalness={0.45} />
        </mesh>
        {[-4.2, -3.5, -2.8].map((wx) => (
          <mesh key={wx} position={[wx, 3.92, 0.56]}>
            <boxGeometry args={[0.42, 0.28, 0.04]} />
            <meshBasicMaterial color="#ffe0a0" />
          </mesh>
        ))}
        {/* Raked Naval Funnel */}
        <group position={[-4.5, 4.4, -0.6]} rotation={[0, 0, 0.14]}>
          <mesh castShadow><cylinderGeometry args={[0.42, 0.52, 2.1, 20]} /><meshStandardMaterial color="#3c5268" roughness={0.62} metalness={0.5} /></mesh>
          <mesh position={[0, 0.96, 0]}><cylinderGeometry args={[0.44, 0.44, 0.28, 20]} /><meshStandardMaterial color="#1f2832" roughness={0.55} metalness={0.6} /></mesh>
        </group>
        {/* Lattice Mast + yardarm */}
        <mesh position={[-2.9, 5.2, -0.6]}><cylinderGeometry args={[0.06, 0.11, 2.6, 12]} /><meshStandardMaterial color="#4c647b" roughness={0.48} metalness={0.72} /></mesh>
        <mesh position={[-2.9, 5.8, -0.6]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.032, 0.032, 1.9, 10]} /><meshStandardMaterial color="#587088" roughness={0.48} metalness={0.72} /></mesh>

        {/* Aft glowing bridge porthole + brass bezel */}
        <mesh position={[-1.58, 1.65, -0.1]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.25, 28]} />
          <meshBasicMaterial color="#ffdf9e" />
        </mesh>
        <mesh position={[-1.57, 1.65, -0.1]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.26, 0.042, 12, 28]} />
          <meshStandardMaterial map={assets.brass.map} roughness={0.32} metalness={0.92} envMapIntensity={2.0} />
        </mesh>

        {/* Atmospheric crew silhouettes positioned cleanly along rail (zero dead-center blocking!) */}
        <StylizedFigureV4 role="officer" position={[-1.08, 0, -1.62]} rotationY={0.85} globalSec={globalSec} seed={3} />
        <StylizedFigureV4 role="sailor" position={[3.05, 0, -1.65]} rotationY={-0.65} globalSec={globalSec} seed={7} />

        {/* Twin steel mooring bollards + Contact AO */}
        {[[3.8, -1.65], [-0.45, -1.65]].map(([bx, bz], bi) => (
          <group key={bi} position={[bx, 0, bz]}>
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.55, 0.55]} />
              <meshBasicMaterial map={assets.aoDecal} transparent opacity={0.7} depthWrite={false} />
            </mesh>
            <mesh geometry={assets.bollardGeo} castShadow><meshStandardMaterial color="#2a3a4a" roughness={0.5} metalness={0.75} /></mesh>
            <mesh geometry={assets.bollardGeo} position={[0.36, 0, 0]} castShadow><meshStandardMaterial color="#2a3a4a" roughness={0.5} metalness={0.75} /></mesh>
          </group>
        ))}

        {/* Beveled dark-iron caged warm deck floodlight hood */}
        <group position={[-1.56, 2.45, 0.65]} rotation={[0, 0, -0.42]}>
          <mesh castShadow><boxGeometry args={[0.34, 0.2, 0.26]} /><meshStandardMaterial color="#1f2933" roughness={0.45} metalness={0.75} /></mesh>
          <mesh position={[0.15, -0.02, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.2, 0.14]} /><meshBasicMaterial color="#ffe4aa" /></mesh>
          <mesh position={[0.19, 0.06, 0]} rotation={[0, 0, -0.2]}><boxGeometry args={[0.1, 0.02, 0.26]} /><meshStandardMaterial color="#1f2933" roughness={0.5} metalness={0.7} /></mesh>
        </group>
        <spotLight
          ref={lampRef}
          position={[-1.45, 2.4, 0.65]}
          color="#ffd084"
          intensity={18}
          distance={15}
          angle={0.96}
          penumbra={0.68}
          decay={1.45}
          castShadow
          shadow-mapSize={SOFT_SHADOW_PRESET.mapSize}
          shadow-bias={SOFT_SHADOW_PRESET.bias}
          shadow-normalBias={SOFT_SHADOW_PRESET.normalBias}
          shadow-radius={SOFT_SHADOW_PRESET.radius}
        />
        <object3D ref={lampTargetRef} position={[1.2, 0, -0.1]} />
        <mesh position={[-0.65, 1.48, 0.65]} rotation={[0, 0, -0.58]} material={assets.lampCone}>
          <cylinderGeometry args={[0.16, 1.55, 2.4, 28, 1, true]} />
        </mesh>

        {/* Sweeping bridge searchlight */}
        <group position={[-2.1, 3.45, -1.6]} rotation={[-0.22, sweepYaw, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.24, 0.28, 0.48, 24]} /><meshStandardMaterial color="#2a3c4e" roughness={0.42} metalness={0.78} /></mesh>
          <mesh position={[0, 0, -0.25]}><circleGeometry args={[0.21, 24]} /><meshBasicMaterial color="#f2f8ff" /></mesh>
          <mesh position={[0, 0, -5.6]} rotation={[Math.PI / 2, 0, 0]} material={assets.searchCone}>
            <cylinderGeometry args={[0.22, 2.8, 11.0, 32, 1, true]} />
          </mesh>
        </group>

        {/* Far-side lifeline stanchions + rails (useLayoutEffect + frustumCulled=false!) */}
        <instancedMesh ref={stanchionRef} args={[undefined, undefined, 16]} frustumCulled={false}>
          <cylinderGeometry args={[0.028, 0.034, 1.12, 8]} />
          <meshStandardMaterial color="#607890" roughness={0.42} metalness={0.76} />
        </instancedMesh>
        {[0.48, 0.82, 1.1].map((ry) => (
          <mesh key={ry} position={[0, ry, -2.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 14.8, 8]} />
            <meshStandardMaterial color="#7892aa" roughness={0.4} metalness={0.78} />
          </mesh>
        ))}

        {/* 3rd-Layer Foreground Occlusion Stanchions & Cable */}
        <instancedMesh ref={fgRef} args={[undefined, undefined, 6]} frustumCulled={false}>
          <cylinderGeometry args={[0.034, 0.04, 1.14, 8]} />
          <meshStandardMaterial color="#2f4356" roughness={0.48} metalness={0.72} />
        </instancedMesh>
        <mesh position={[0.7, 0.96, 3.85]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 11.4, 8]} />
          <meshStandardMaterial color="#42586c" roughness={0.44} metalness={0.78} />
        </mesh>

        {/* Lifebuoy + boarding ladder + supply crates */}
        <mesh position={[-0.1, 0.72, -1.93]}>
          <torusGeometry args={[0.32, 0.078, 14, 32]} />
          <meshStandardMaterial map={assets.buoyTex} roughness={0.56} />
        </mesh>
        <group position={[2.25, -0.5, -2.2]} rotation={[0.16, 0, 0]}>
          {[-0.28, 0.28].map((lx) => (
            <mesh key={lx} position={[lx, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 2.8, 10]} /><meshStandardMaterial color="#4c647c" roughness={0.44} metalness={0.8} /></mesh>
          ))}
          {Array.from({ length: 9 }).map((_, ri) => (
            <mesh key={ri} position={[0, -1.2 + ri * 0.3, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 0.56, 8]} /><meshStandardMaterial color="#657c92" roughness={0.44} metalness={0.8} /></mesh>
          ))}
        </group>
        {[[-0.85, 0.28, 0.4, 0.14], [-0.1, 0.28, -0.15, -0.22], [-0.52, 0.84, 0.15, 0.08]].map(([cx, cy, cz, ry], ci) => (
          <mesh key={ci} geometry={assets.crateGeo} position={[cx, cy, cz]} rotation={[0, ry, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} normalScale={new THREE.Vector2(0.12, 0.12)} color="#9e8264" roughness={0.9} />
          </mesh>
        ))}

        {/* Port red + starboard green nav lamps */}
        <mesh position={[-1.95, 3.65, -1.7]}><sphereGeometry args={[0.095, 14, 12]} /><meshBasicMaterial color="#ff5a46" /></mesh>
        <pointLight position={[-1.95, 3.65, -1.5]} color="#ff5a46" intensity={3.2} distance={5.5} decay={2} />
        <mesh position={[5.6, 1.24, -2.02]}><sphereGeometry args={[0.085, 14, 12]} /><meshBasicMaterial color="#48ee98" /></mesh>
        <pointLight position={[5.6, 1.24, -1.8]} color="#48ee98" intensity={2.8} distance={5.2} decay={2} />
      </group>

      <lineSegments geometry={assets.rainGeo} position={[0, 4.1 + rainFallY, -1]}>
        <lineBasicMaterial color="#c8def2" transparent opacity={0.28} />
      </lineSegments>
    </>
  );
};
