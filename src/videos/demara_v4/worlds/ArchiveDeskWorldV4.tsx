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
import { makeBrass1024, makePageEdgeTex, makePropDocTex, makeWorldEnvMap } from "../../demara3d/texturesPro";
import { applyCurvedCameraV4, type CurvedCamPreset } from "../cameraRigV4";
import { StylizedFigureV4 } from "../charactersV4";

const ARCHIVE_CAMS_V4: CurvedCamPreset[] = [
  { posPts: [[-1.28, 1.54, 1.25], [-0.65, 1.4, 0.25], [-0.15, 1.28, -0.45]], lookPts: [[0.0, 0.96, -1.2], [0.02, 0.88, -1.18], [0.04, 0.8, -1.16]], fovStart: 42, fovEnd: 36, easing: "carry_momentum" },
  { posPts: [[0.62, 1.32, 0.0], [0.35, 1.22, -0.35], [0.06, 1.18, -0.62]], lookPts: [[-0.08, 0.82, -1.15], [-0.12, 0.8, -1.14], [-0.16, 0.78, -1.14]], fovStart: 39, fovEnd: 33, easing: "easeOutCubic" },
  { posPts: [[-0.78, 1.36, -0.05], [-0.45, 1.26, -0.38], [-0.12, 1.2, -0.64]], lookPts: [[0.24, 0.82, -1.15], [0.26, 0.8, -1.14], [0.28, 0.79, -1.14]], fovStart: 39, fovEnd: 34, easing: "steady_doc" },
  { posPts: [[1.15, 1.42, 0.1], [0.75, 1.32, -0.38], [0.38, 1.25, -0.68]], lookPts: [[-0.36, 0.94, -1.35], [-0.38, 0.92, -1.35], [-0.4, 0.9, -1.36]], fovStart: 42, fovEnd: 36, easing: "easeInOut" },
  { posPts: [[-0.35, 1.98, 0.72], [0.0, 1.72, 0.05], [0.35, 1.48, -0.45]], lookPts: [[0.0, 0.8, -1.18], [0.02, 0.78, -1.16], [0.06, 0.78, -1.14]], fovStart: 44, fovEnd: 38, easing: "whip_settle" },
  { posPts: [[-0.95, 1.3, -0.25], [-0.52, 1.25, -0.52], [-0.15, 1.22, -0.68]], lookPts: [[0.22, 0.82, -1.18], [0.28, 0.8, -1.16], [0.34, 0.8, -1.14]], fovStart: 40, fovEnd: 35, easing: "carry_momentum" },
];

export interface ArchiveWorldV4Props extends WorldV4Props {
  demaraPhoto?: THREE.Texture;
  wallMap?: THREE.Texture;
}

export const ArchiveDeskWorldV4: React.FC<ArchiveWorldV4Props> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  demaraPhoto,
  wallMap,
  onVelocity,
}) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#44505c", "#303a44", "#1f1b17", "rgba(200,224,248,0.88)", "rgba(255,208,128,0.9)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const oakPBR = makeFullPBRMaps("oiled_oak", 256, 2, 1, 6161);
    const steelPBR = makeFullPBRMaps("painted_hull", 256, 3, 1.4, 6162);
    const brass = makeBrass1024();
    const aoDecal = makeContactAODecalTexture(128);
    const pageEdge = makePageEdgeTex();
    const telegram = makePropDocTex("telegram");
    const lifeMag = makePropDocTex("life_mag");
    const deskGeo = new RoundedBoxGeometry(1.66, 0.05, 0.82, 4, 0.01);
    const radioGeo = new RoundedBoxGeometry(0.46, 0.28, 0.28, 3, 0.014);
    const beamMat = makeVolumetricCone("#ffd082", 0.22, 1.3);
    const dustMat = makeDustMaterial([0.05, 0.96, -1.2], "#ffe4ad", 0.42);
    const dustGeo = makeDustGeo(85, [0.05, 1.05, -1.2], [1.5, 0.82, 1.0], 19526);

    const dialC = document.createElement("canvas");
    dialC.width = 512; dialC.height = 170;
    const dctx = dialC.getContext("2d")!;
    dctx.fillStyle = "#1c1812"; dctx.fillRect(0, 0, 512, 170);
    const dg = dctx.createRadialGradient(256, 85, 20, 256, 85, 240);
    dg.addColorStop(0, "#ffe4a0"); dg.addColorStop(1, "#a87030");
    dctx.fillStyle = dg; dctx.fillRect(14, 14, 484, 142);
    dctx.fillStyle = "#22180e"; dctx.strokeStyle = "#22180e"; dctx.font = "bold 20px monospace"; dctx.textAlign = "center";
    const freqs = ["600", "800", "1000", "1200", "1400", "1600"];
    for (let i = 0; i < freqs.length; i++) {
      const fx = 56 + i * 80;
      dctx.fillText(freqs[i], fx, 56);
      dctx.lineWidth = 3; dctx.beginPath(); dctx.moveTo(fx, 68); dctx.lineTo(fx, 102); dctx.stroke();
    }
    dctx.fillStyle = "#b81d18"; dctx.fillRect(306, 20, 5, 130);
    dctx.fillStyle = "#22180e"; dctx.font = "bold 16px monospace"; dctx.fillText("RCN MARINE BAND · kHz", 256, 148);
    const dialTex = new THREE.CanvasTexture(dialC);
    dialTex.colorSpace = THREE.SRGBColorSpace;
    return { oakPBR, steelPBR, brass, aoDecal, pageEdge, telegram, lifeMag, deskGeo, radioGeo, beamMat, dustMat, dustGeo, dialTex };
  }, []);

  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
  }, []);

  useEffect(() => {
    return () => {
      assets.oakPBR.dispose(); assets.steelPBR.dispose(); assets.brass.dispose();
      assets.aoDecal.dispose(); assets.pageEdge.dispose(); assets.telegram.dispose();
      assets.lifeMag.dispose(); assets.deskGeo.dispose(); assets.radioGeo.dispose();
      assets.beamMat.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose(); assets.dialTex.dispose();
    };
  }, [assets]);

  assets.beamMat.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;
  const reelAngle = globalSec * 1.4;

  const cam = ARCHIVE_CAMS_V4[variantIdx % ARCHIVE_CAMS_V4.length];
  const { velocityPxPerSec } = applyCurvedCameraV4(camera, cam, localFrame, durationFrames, globalSec, variantIdx + 53);
  if (onVelocity) onVelocity(velocityPxPerSec);

  return (
    <>
      <color attach="background" args={["#33414f"]} />
      <fog attach="fog" args={["#3a4856", 7.5, 18]} />
      <hemisphereLight args={["#c8dcf0", "#765d44", 2.85]} />
      <directionalLight position={[-1.8, 2.6, 2.4]} color="#d4e4f5" intensity={2.05} />
      <pointLight position={[0.4, 2.15, 0.9]} color="#ffe5be" intensity={6.4} distance={8.5} decay={1.45} />

      {/* Full 4-wall + floor + ceiling enclosure */}
      <mesh position={[0, -0.04, 0.2]} receiveShadow><boxGeometry args={[5.6, 0.08, 5.2]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.78} /></mesh>
      <mesh position={[0, 1.35, -1.96]} receiveShadow>
        <boxGeometry args={[5.6, 2.8, 0.12]} />
        <meshStandardMaterial map={assets.steelPBR.map} normalMap={assets.steelPBR.normalMap} normalScale={new THREE.Vector2(0.14, 0.14)} roughness={0.72} metalness={0.34} />
      </mesh>
      <mesh position={[0, 1.35, 2.75]}><boxGeometry args={[5.6, 2.8, 0.12]} /><meshStandardMaterial map={assets.steelPBR.map} roughness={0.68} /></mesh>
      {[-2.75, 2.75].map((wx) => (
        <mesh key={wx} position={[wx, 1.35, 0.2]}><boxGeometry args={[0.12, 2.8, 5.2]} /><meshStandardMaterial map={assets.steelPBR.map} roughness={0.66} /></mesh>
      ))}
      <mesh position={[0, 2.74, 0.2]}><boxGeometry args={[5.6, 0.08, 5.2]} /><meshStandardMaterial color="#2a3540" roughness={0.8} /></mesh>

      {/* Framed Yellow Sea Naval Operations Wall Map */}
      {wallMap && (
        <group position={[0.15, 1.56, -1.87]}>
          <mesh><boxGeometry args={[1.64, 0.88, 0.04]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.54} /></mesh>
          <mesh position={[0, 0, 0.024]}><planeGeometry args={[1.52, 0.76]} /><meshStandardMaterial map={wallMap} roughness={0.86} /></mesh>
        </group>
      )}

      {/* Naval Investigator silhouette framed cleanly behind desk-right (zero top-edge head crop!) */}
      <StylizedFigureV4 role="recruiter" position={[1.18, 0, -1.62]} rotationY={-0.38} globalSec={globalSec} seed={31} scale={0.92} />

      {/* Archive Mahogany Desk + Contact AO */}
      <group position={[0, 0, -1.2]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.0, 1.2]} /><meshBasicMaterial map={assets.aoDecal} transparent opacity={0.72} depthWrite={false} /></mesh>
        <mesh geometry={assets.deskGeo} position={[0, 0.735, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)} roughnessMap={assets.oakPBR.roughnessMap} roughness={0.62} clearcoat={0.28} clearcoatRoughness={0.36} />
        </mesh>
        <mesh position={[0, 0.64, 0]}><boxGeometry args={[1.48, 0.14, 0.7]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
      </group>

      {/* Louvered shortwave naval radio receiver + glowing tuning dial + tape reels */}
      <group position={[-0.4, 0.76, -1.36]} rotation={[0, 0.24, 0]}>
        <mesh geometry={assets.radioGeo} position={[0, 0.14, 0]} castShadow><meshStandardMaterial color="#2a3540" roughness={0.46} metalness={0.68} /></mesh>
        <mesh position={[-0.08, 0.18, 0.143]}><planeGeometry args={[0.24, 0.08]} /><meshBasicMaterial map={assets.dialTex} /></mesh>
        {/* Louvered speaker slots */}
        {[0.14, 0.17, 0.2, 0.23].map((ly) => (
          <mesh key={ly} position={[0.13, ly, 0.143]}><boxGeometry args={[0.12, 0.012, 0.008]} /><meshStandardMaterial color="#161b20" roughness={0.7} /></mesh>
        ))}
        {[-0.14, 0.0, 0.14].map((kx) => (
          <mesh key={kx} position={[kx, 0.07, 0.155]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.024, 0.026, 0.024, 16]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} /></mesh>
        ))}
        {[-0.11, 0.11].map((rx) => (
          <mesh key={rx} position={[rx, 0.34, -0.02]} rotation={[Math.PI / 2, reelAngle, 0]}><torusGeometry args={[0.068, 0.012, 8, 20]} /><meshStandardMaterial color="#505c68" roughness={0.35} metalness={0.85} /></mesh>
        ))}
      </group>

      {/* Brass Morse telegraph key */}
      <group position={[-0.42, 0.76, -1.04]} rotation={[0, 0.18, 0]}>
        <mesh position={[0, 0.008, 0]} castShadow><boxGeometry args={[0.14, 0.016, 0.075]} /><meshStandardMaterial color="#1c2026" roughness={0.32} metalness={0.5} /></mesh>
        <mesh position={[0, 0.028, 0]}><boxGeometry args={[0.1, 0.01, 0.012]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
        <mesh position={[0.04, 0.036, 0]}><cylinderGeometry args={[0.018, 0.014, 0.014, 16]} /><meshStandardMaterial color="#1a1a1a" roughness={0.24} /></mesh>
      </group>

      {/* Urgent yellow RCN signal telegram */}
      <group position={[-0.08, 0.762, -1.14]} rotation={[0, 0.08, 0]}>
        <mesh position={[0, 0.002, 0]} receiveShadow><boxGeometry args={[0.32, 0.002, 0.2]} /><meshStandardMaterial map={assets.telegram} color="#e6dec4" roughness={0.94} /></mesh>
      </group>

      {/* 1952 LIFE Magazine with real 1951 Demara portrait! */}
      <group position={[0.26, 0.763, -1.14]} rotation={[0, -0.18, 0]}>
        <mesh position={[0, 0.006, 0]} castShadow><boxGeometry args={[0.26, 0.012, 0.335]} /><meshStandardMaterial map={assets.pageEdge} roughness={0.9} /></mesh>
        <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.258, 0.332]} /><meshStandardMaterial map={assets.lifeMag} color="#e4dcd0" roughness={0.78} /></mesh>
        {demaraPhoto && (
          <mesh position={[0, 0.014, -0.012]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.116, 0.164]} /><meshStandardMaterial map={demaraPhoto} color="#d4cec4" roughness={0.82} /></mesh>
        )}
      </group>

      {/* Brass & glass magnifying glass */}
      <group position={[0.06, 0.77, -0.99]} rotation={[0, 0.55, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.044, 0.005, 10, 28]} /><meshStandardMaterial map={assets.brass.map} roughness={0.24} metalness={0.94} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.042, 24]} /><meshPhysicalMaterial color="#cfe6f5" transparent opacity={0.38} roughness={0.05} clearcoat={1} /></mesh>
        <mesh position={[0, 0, 0.095]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.008, 0.01, 0.1, 12]} /><meshStandardMaterial color="#3c2618" roughness={0.55} /></mesh>
      </group>

      {/* Overhead pendant spotlight */}
      <group position={[0.05, 1.88, -1.18]}>
        <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.006, 0.006, 0.84, 8]} /><meshStandardMaterial color="#24272b" /></mesh>
        <mesh castShadow><coneGeometry args={[0.22, 0.14, 32, 1, true]} /><meshPhysicalMaterial color="#1f6e4b" roughness={0.2} clearcoat={0.85} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.032, 16, 12]} /><meshBasicMaterial color="#ffe8b4" /></mesh>
        <spotLight
          ref={spotRef}
          position={[0, -0.04, 0]}
          color="#ffd084"
          intensity={7.2}
          distance={5.0}
          angle={0.86}
          penumbra={0.65}
          decay={1.6}
          castShadow
          shadow-mapSize={SOFT_SHADOW_PRESET.mapSize}
          shadow-bias={SOFT_SHADOW_PRESET.bias}
          shadow-normalBias={SOFT_SHADOW_PRESET.normalBias}
          shadow-radius={SOFT_SHADOW_PRESET.radius}
        />
        <mesh position={[0, -0.58, 0]} material={assets.beamMat}><cylinderGeometry args={[0.18, 0.82, 1.16, 28, 1, true]} /></mesh>
      </group>
      <object3D ref={spotTargetRef} position={[0.04, 0.78, -1.14]} />

      <points geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
};
