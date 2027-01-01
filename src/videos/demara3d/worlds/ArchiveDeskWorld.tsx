import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import type { WorldProps } from "./CayugaDeckWorld";
import {
  makeBrass1024,
  makeCloth512,
  makePageEdgeTex,
  makePropDocTex,
  makeSteelPlate1024,
  makeWood1024,
  makeWorldEnvMap,
} from "../texturesPro";
import { applyCameraPreset, makeDustGeo, makeDustMaterial, makeVolumetricCone } from "../shadersPro";

const ARCHIVE_CAMS = [
  { p0: [-1.15, 1.48, 1.05], p1: [-0.22, 1.28, -0.45], l0: [0.0, 0.94, -1.2], l1: [0.04, 0.82, -1.18] },
  { p0: [0.42, 1.26, -0.22], p1: [0.12, 1.18, -0.58], l0: [-0.08, 0.8, -1.15], l1: [-0.14, 0.78, -1.14] }, // Telegram hero!
  { p0: [-0.62, 1.32, -0.25], p1: [-0.2, 1.2, -0.62], l0: [0.24, 0.82, -1.15], l1: [0.26, 0.79, -1.14] }, // LIFE magazine hero!
  { p0: [0.95, 1.36, -0.2], p1: [0.48, 1.25, -0.68], l0: [-0.34, 0.92, -1.35], l1: [-0.38, 0.9, -1.36] }, // Radio receiver push!
  { p0: [0.0, 1.9, 0.5], p1: [0.0, 1.46, -0.5], l0: [0.0, 0.78, -1.18], l1: [0.02, 0.78, -1.18] },
  { p0: [-0.88, 1.22, -0.45], p1: [-0.3, 1.22, -0.7], l0: [0.25, 0.8, -1.2], l1: [0.32, 0.8, -1.16] },
];

export interface ArchiveWorldProps extends WorldProps {
  demaraPhoto?: THREE.Texture;
}

export const ArchiveDeskWorld: React.FC<ArchiveWorldProps> = ({ localFrame, durationFrames, globalSec, variantIdx, demaraPhoto }) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#2e3640", "#222933", "#151210", "rgba(180,210,238,0.82)", "rgba(255,198,112,0.88)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const desk = makeWood1024(false, [62, 38, 24], 1.2, 1, 6161);
    const steel = makeSteelPlate1024("#2d3c4c", 3, 1.4, 6162);
    const brass = makeBrass1024();
    const cloth = makeCloth512("#1e232a", 3, 3);
    const pageEdge = makePageEdgeTex();
    const telegram = makePropDocTex("telegram");
    const lifeMag = makePropDocTex("life_mag");
    const deskGeo = new RoundedBoxGeometry(1.66, 0.05, 0.82, 4, 0.01);
    const radioGeo = new RoundedBoxGeometry(0.46, 0.28, 0.28, 3, 0.014);
    const beamMat = makeVolumetricCone("#ffca76", 0.24, 1.28);
    const dustMat = makeDustMaterial([0.05, 0.96, -1.2], "#ffe2a6", 0.42);
    const dustGeo = makeDustGeo(85, [0.05, 1.05, -1.2], [1.4, 0.78, 0.95], 19526);
    // Detailed glowing shortwave radio tuning dial (frequency ticks + red needle!)
    const dialC = document.createElement("canvas");
    dialC.width = 512;
    dialC.height = 170;
    const dctx = dialC.getContext("2d")!;
    dctx.fillStyle = "#1c1812";
    dctx.fillRect(0, 0, 512, 170);
    const dg = dctx.createRadialGradient(256, 85, 20, 256, 85, 240);
    dg.addColorStop(0, "#ffe4a0");
    dg.addColorStop(1, "#a87030");
    dctx.fillStyle = dg;
    dctx.fillRect(14, 14, 484, 142);
    dctx.fillStyle = "#22180e";
    dctx.strokeStyle = "#22180e";
    dctx.font = "bold 20px monospace";
    dctx.textAlign = "center";
    const freqs = ["600", "800", "1000", "1200", "1400", "1600"];
    for (let i = 0; i < freqs.length; i++) {
      const fx = 56 + i * 80;
      dctx.fillText(freqs[i], fx, 56);
      dctx.lineWidth = 3;
      dctx.beginPath(); dctx.moveTo(fx, 68); dctx.lineTo(fx, 102); dctx.stroke();
    }
    for (let x = 36; x <= 476; x += 16) {
      dctx.lineWidth = 1.5;
      dctx.beginPath(); dctx.moveTo(x, 108); dctx.lineTo(x, 128); dctx.stroke();
    }
    dctx.fillStyle = "#b81d18";
    dctx.fillRect(306, 20, 5, 130);
    dctx.fillStyle = "#22180e";
    dctx.font = "bold 16px monospace";
    dctx.fillText("RCN MARINE BAND · kHz", 256, 148);
    const dialTex = new THREE.CanvasTexture(dialC);
    dialTex.colorSpace = THREE.SRGBColorSpace;
    return { desk, steel, brass, cloth, pageEdge, telegram, lifeMag, deskGeo, radioGeo, beamMat, dustMat, dustGeo, dialTex };
  }, []);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, []);

  useEffect(() => {
    return () => {
      assets.desk.dispose(); assets.steel.dispose(); assets.brass.dispose(); assets.cloth.dispose();
      assets.pageEdge.dispose(); assets.telegram.dispose(); assets.lifeMag.dispose();
      assets.deskGeo.dispose(); assets.radioGeo.dispose(); assets.beamMat.dispose();
      assets.dustMat.dispose(); assets.dustGeo.dispose(); assets.dialTex.dispose();
    };
  }, [assets]);

  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
  assets.beamMat.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;
  const reelAngle = globalSec * 1.4;
  const cam = ARCHIVE_CAMS[variantIdx % ARCHIVE_CAMS.length];
  applyCameraPreset(camera, cam.p0 as [number, number, number], cam.p1 as [number, number, number], cam.l0 as [number, number, number], cam.l1 as [number, number, number], t, 0.012, variantIdx);

  return (
    <>
      <color attach="background" args={["#10151c"]} />
      <fog attach="fog" args={["#141b24", 5.5, 13]} />
      <hemisphereLight args={["#85a4c2", "#261b12", 0.85]} />
      <directionalLight position={[-1.8, 2.5, 2.0]} color="#9fbcd8" intensity={0.72} />

      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.2, 0.08, 4.8]} />
        <meshStandardMaterial color="#1d1814" roughness={0.76} />
      </mesh>
      <mesh position={[0, 1.35, -1.96]} receiveShadow>
        <boxGeometry args={[5.2, 2.8, 0.12]} />
        <meshStandardMaterial map={assets.steel.map} bumpMap={assets.steel.bumpMap} bumpScale={0.018} roughnessMap={assets.steel.roughnessMap} roughness={0.65} metalness={0.44} />
      </mesh>

      {/* Hero archive mahogany desk (top y=0.760) */}
      <group position={[0, 0, -1.2]}>
        <mesh geometry={assets.deskGeo} position={[0, 0.735, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial map={assets.desk.map} bumpMap={assets.desk.bumpMap} bumpScale={0.014} roughnessMap={assets.desk.roughnessMap} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.26} envMapIntensity={0.95} />
        </mesh>
        <mesh position={[0, 0.64, 0]}><boxGeometry args={[1.48, 0.14, 0.7]} /><meshStandardMaterial map={assets.desk.map} roughness={0.56} /></mesh>
      </group>

      {/* Vintage shortwave naval radio receiver + glowing amber tuning dial */}
      <group position={[-0.4, 0.76, -1.36]} rotation={[0, 0.24, 0]}>
        <mesh geometry={assets.radioGeo} position={[0, 0.14, 0]} castShadow>
          <meshStandardMaterial color="#232c35" roughness={0.48} metalness={0.68} envMapIntensity={1.4} />
        </mesh>
        {/* Warm glowing glass tuning scale with real kHz frequencies & red needle */}
        <mesh position={[-0.08, 0.18, 0.143]}>
          <planeGeometry args={[0.24, 0.08]} />
          <meshBasicMaterial map={assets.dialTex} />
        </mesh>
        {/* Knurled brass tuning knobs */}
        {[-0.14, 0.0, 0.14].map((kx) => (
          <mesh key={kx} position={[kx, 0.07, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.026, 0.024, 16]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} envMapIntensity={1.8} />
          </mesh>
        ))}
        {/* Spinning magnetic tape reel mounted on top */}
        {[-0.11, 0.11].map((rx) => (
          <mesh key={rx} position={[rx, 0.34, -0.02]} rotation={[Math.PI / 2, reelAngle, 0]}>
            <torusGeometry args={[0.068, 0.012, 8, 20]} />
            <meshStandardMaterial color="#404a54" roughness={0.35} metalness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Brass Morse telegraph key beside telegram */}
      <group position={[-0.42, 0.76, -1.04]} rotation={[0, 0.18, 0]}>
        <mesh position={[0, 0.008, 0]} castShadow><boxGeometry args={[0.14, 0.016, 0.075]} /><meshStandardMaterial color="#181b1f" roughness={0.32} metalness={0.5} /></mesh>
        <mesh position={[0, 0.028, 0]}><boxGeometry args={[0.1, 0.01, 0.012]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
        <mesh position={[0.04, 0.036, 0]}><cylinderGeometry args={[0.018, 0.014, 0.014, 16]} /><meshStandardMaterial color="#181818" roughness={0.24} /></mesh>
      </group>

      {/* Urgent yellow RCN signal telegram ("STOP. YOUR MEDICAL OFFICER IS AN IMPOSTOR.") */}
      <group position={[-0.08, 0.762, -1.14]} rotation={[0, 0.08, 0]}>
        <mesh position={[0, 0.002, 0]} receiveShadow>
          <boxGeometry args={[0.32, 0.002, 0.2]} />
          <meshStandardMaterial map={assets.telegram} color="#dcd4bc" roughness={0.94} envMapIntensity={0.05} />
        </mesh>
      </group>

      {/* Iconic 1952 LIFE MAGAZINE cover ("THE GREAT IMPOSTOR") */}
      <group position={[0.26, 0.763, -1.14]} rotation={[0, -0.18, 0]}>
        <mesh position={[0, 0.006, 0]} castShadow receiveShadow><boxGeometry args={[0.26, 0.012, 0.335]} /><meshStandardMaterial map={assets.pageEdge} roughness={0.9} /></mesh>
        <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.258, 0.332]} />
          <meshStandardMaterial map={assets.lifeMag} color="#dad2c6" roughness={0.76} envMapIntensity={0.14} />
        </mesh>
        {demaraPhoto && (
          <mesh position={[0, 0.0138, -0.012]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.116, 0.164]} />
            <meshStandardMaterial map={demaraPhoto} color="#c8c2b8" roughness={0.82} envMapIntensity={0.08} />
          </mesh>
        )}
      </group>

      {/* Brass magnifying glass resting across telegram edge */}
      <group position={[0.06, 0.77, -0.99]} rotation={[0, 0.55, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.044, 0.005, 10, 28]} /><meshStandardMaterial map={assets.brass.map} roughness={0.24} metalness={0.94} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.042, 24]} /><meshPhysicalMaterial color="#cfe6f5" transparent opacity={0.34} roughness={0.05} clearcoat={1} /></mesh>
        <mesh position={[0, 0, 0.095]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.008, 0.01, 0.1, 12]} /><meshStandardMaterial color="#382315" roughness={0.55} /></mesh>
      </group>

      {/* Overhead green banker pendant spotlight */}
      <group position={[0.05, 1.88, -1.18]}>
        <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.006, 0.006, 0.84, 8]} /><meshStandardMaterial color="#24272b" /></mesh>
        <mesh position={[0, 0, 0]} castShadow><coneGeometry args={[0.22, 0.14, 32, 1, true]} /><meshPhysicalMaterial color="#1d5f41" roughness={0.2} clearcoat={0.85} side={THREE.DoubleSide} envMapIntensity={1.6} /></mesh>
        <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.032, 16, 12]} /><meshBasicMaterial color="#ffe5aa" /></mesh>
        <spotLight
          ref={spotRef}
          position={[0, -0.04, 0]}
          color="#ffc97a"
          intensity={5.6}
          distance={4.2}
          angle={0.78}
          penumbra={0.62}
          decay={1.7}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <mesh position={[0, -0.58, 0]} material={assets.beamMat}>
          <cylinderGeometry args={[0.18, 0.82, 1.16, 32, 1, true]} />
        </mesh>
      </group>
      <object3D ref={spotTargetRef} position={[0.04, 0.78, -1.14]} />

      <points geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
};
