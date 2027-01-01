import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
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
  makeSubsurfaceMaterial,
  makeVolumetricCone,
} from "../../demara3d/realismStack";
import { makeBrass1024, makeCloth512, makePageEdgeTex, makeWorldEnvMap } from "../../demara3d/texturesPro";
import { makeSeaSkyMaterial } from "../../demara3d/shadersPro";
import { applyCurvedCameraV4, type CurvedCamPreset } from "../cameraRigV4";
import { StylizedFigureV4 } from "../charactersV4";

export interface CabinWorldV4Props extends WorldV4Props {
  pageLeft: THREE.Texture;
  pageRight: THREE.Texture;
  clockFace: THREE.Texture;
}

function createCurvedPage(w: number, h: number, side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(w, h, 24, 10);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const s = Math.max(0, Math.min(1, side === -1 ? (w * 0.5 - x) / w : (x + w * 0.5) / w));
    const arch = Math.sin(s * Math.PI * 0.92) * 0.015 * (1 - 0.5 * s) + (s < 0.14 ? -0.004 * (1 - s / 0.14) : 0);
    pos.setY(i, arch);
  }
  geo.computeVertexNormals();
  return geo;
}

function createStethTube(): THREE.TubeGeometry {
  const pts = [
    new THREE.Vector3(-0.075, 0.012, 0.02),
    new THREE.Vector3(-0.055, 0.012, -0.055),
    new THREE.Vector3(0.025, 0.013, -0.07),
    new THREE.Vector3(0.078, 0.014, -0.01),
    new THREE.Vector3(0.055, 0.015, 0.065),
    new THREE.Vector3(-0.015, 0.016, 0.072),
  ];
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.0065, 10, false);
}

const CABIN_CAMS_V4: CurvedCamPreset[] = [
  // 0: Clear heroic view over open Taylor's textbook + glowing banker lamp + brass porthole!
  { posPts: [[-0.95, 1.48, 0.48], [-0.46, 1.32, -0.25], [-0.12, 1.2, -0.62]], lookPts: [[-0.04, 1.0, -1.25], [0.02, 0.88, -1.22], [0.06, 0.8, -1.2]], fovStart: 42, fovEnd: 35, easing: "carry_momentum", rollDeg: 0.7 },
  { posPts: [[0.86, 1.42, 0.12], [0.55, 1.28, -0.35], [0.18, 1.18, -0.68]], lookPts: [[-0.1, 0.88, -1.22], [-0.05, 0.82, -1.2], [0.0, 0.79, -1.18]], fovStart: 39, fovEnd: 34, easing: "easeOutCubic" },
  { posPts: [[-0.68, 1.24, -0.32], [-0.36, 1.2, -0.56], [-0.06, 1.16, -0.74]], lookPts: [[0.06, 0.84, -1.2], [0.18, 0.82, -1.15], [0.28, 0.8, -1.12]], fovStart: 38, fovEnd: 34, easing: "steady_doc" },
  { posPts: [[-1.25, 1.52, -0.2], [-0.88, 1.44, -0.68], [-0.52, 1.38, -0.95]], lookPts: [[-0.1, 1.35, -1.8], [0.15, 1.42, -1.82], [0.42, 1.48, -1.84]], fovStart: 42, fovEnd: 37, easing: "easeInOut" },
  { posPts: [[0.35, 1.66, 0.75], [0.15, 1.42, 0.05], [-0.05, 1.24, -0.52]], lookPts: [[-0.08, 0.92, -1.25], [-0.04, 0.86, -1.22], [0.02, 0.8, -1.2]], fovStart: 43, fovEnd: 36, easing: "whip_settle" },
  { posPts: [[0.92, 1.48, 0.65], [0.22, 1.42, 0.35], [-0.48, 1.38, -0.05]], lookPts: [[0.0, 1.18, -1.15], [-0.06, 1.05, -1.2], [-0.08, 0.84, -1.2]], fovStart: 44, fovEnd: 39, easing: "carry_momentum", rollDeg: -0.8 },
];

export const SurgeonCabinWorldV4: React.FC<CabinWorldV4Props> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  pageLeft,
  pageRight,
  clockFace,
  onVelocity,
}) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);
  const rimRef = useRef<THREE.SpotLight>(null!);
  const rimTargetRef = useRef<THREE.Object3D>(null!);
  const rivetRef = useRef<THREE.InstancedMesh>(null!);
  const boltRef = useRef<THREE.InstancedMesh>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#4f7296", "#587690", "#3a2e23", "rgba(232,248,255,0.95)", "rgba(255,204,120,0.9)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const steelPBR = makeFullPBRMaps("painted_hull", 256, 3, 1.5, 1951);
    const oakPBR = makeFullPBRMaps("oiled_oak", 256, 2, 1.2, 4411);
    const brass = makeBrass1024();
    const aoDecal = makeContactAODecalTexture(128);
    const clothGrey = makeCloth512("#2a3038", 3, 3);
    const woolOlive = makeCloth512("#2a3826", 4, 4);
    const cottonCream = makeCloth512("#cfc7b8", 4, 4);
    const rugWool = makeCloth512("#4a2520", 5, 4);
    const pageEdge = makePageEdgeTex();

    // SSS glowing amber vial & paper edge feel!
    const vialSSS = makeSubsurfaceMaterial("#a84d12", "#ffb452", [0.3, 0.85, 0.4], 2.2, 0.9);
    const deskTopGeo = new RoundedBoxGeometry(1.48, 0.048, 0.76, 4, 0.01);
    const pageGeoL = createCurvedPage(0.212, 0.292, -1);
    const pageGeoR = createCurvedPage(0.212, 0.292, 1);
    const coverGeo = new RoundedBoxGeometry(0.236, 0.012, 0.314, 3, 0.003);
    const pageBlockGeo = new RoundedBoxGeometry(0.214, 0.028, 0.296, 2, 0.003);
    const stethGeo = createStethTube();
    const shadeGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.032, 0.105), new THREE.Vector2(0.044, 0.095),
      new THREE.Vector2(0.072, 0.056), new THREE.Vector2(0.114, 0.006),
      new THREE.Vector2(0.121, 0.0), new THREE.Vector2(0.112, -0.004),
      new THREE.Vector2(0.068, 0.055), new THREE.Vector2(0.039, 0.092),
    ], 36);

    const lampBeamMat = makeVolumetricCone("#ffc878", 0.22, 1.3);
    const portBeamMat = makeVolumetricCone("#94c8f2", 0.14, 1.45);
    const skyMat = makeSeaSkyMaterial();
    const dustMat = makeDustMaterial([0.08, 0.96, -1.2], "#ffe4ad", 0.45);
    const dustGeo = makeDustGeo(110, [0.02, 1.08, -1.25], [1.25, 0.85, 0.95], 19512);

    const rivets: THREE.Matrix4[] = [];
    const tmp = new THREE.Object3D();
    for (const rx of [-1.65, -0.95, 0.15, 0.95, 1.65]) {
      for (let i = 0; i < 12; i++) {
        tmp.position.set(rx + 0.065, 0.22 + (i / 11) * 2.18, -1.875);
        tmp.rotation.set(Math.PI / 2, 0, 0);
        tmp.updateMatrix();
        rivets.push(tmp.matrix.clone());
      }
    }
    const bolts: THREE.Matrix4[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      tmp.position.set(-0.35 + Math.cos(a) * 0.315, 1.48 + Math.sin(a) * 0.315, -1.798);
      tmp.rotation.set(Math.PI / 2, 0, a);
      tmp.updateMatrix();
      bolts.push(tmp.matrix.clone());
    }

    return { steelPBR, oakPBR, brass, aoDecal, clothGrey, woolOlive, cottonCream, rugWool, pageEdge, vialSSS, deskTopGeo, pageGeoL, pageGeoR, coverGeo, pageBlockGeo, stethGeo, shadeGeo, lampBeamMat, portBeamMat, skyMat, dustMat, dustGeo, rivets, bolts };
  }, []);

  useLayoutEffect(() => {
    if (rivetRef.current) {
      assets.rivets.forEach((m, i) => rivetRef.current!.setMatrixAt(i, m));
      rivetRef.current.instanceMatrix.needsUpdate = true;
    }
    if (boltRef.current) {
      assets.bolts.forEach((m, i) => boltRef.current!.setMatrixAt(i, m));
      boltRef.current.instanceMatrix.needsUpdate = true;
    }
    if (spotRef.current && spotTargetRef.current) spotRef.current.target = spotTargetRef.current;
    if (rimRef.current && rimTargetRef.current) rimRef.current.target = rimTargetRef.current;
  }, [assets]);

  useEffect(() => {
    return () => {
      assets.steelPBR.dispose(); assets.oakPBR.dispose(); assets.brass.dispose();
      assets.aoDecal.dispose(); assets.clothGrey.dispose(); assets.woolOlive.dispose();
      assets.cottonCream.dispose(); assets.rugWool.dispose(); assets.pageEdge.dispose();
      assets.vialSSS.dispose(); assets.deskTopGeo.dispose(); assets.pageGeoL.dispose();
      assets.pageGeoR.dispose(); assets.coverGeo.dispose(); assets.pageBlockGeo.dispose();
      assets.stethGeo.dispose(); assets.shadeGeo.dispose(); assets.lampBeamMat.dispose();
      assets.portBeamMat.dispose(); assets.skyMat.dispose(); assets.dustMat.dispose(); assets.dustGeo.dispose();
    };
  }, [assets]);

  assets.lampBeamMat.uniforms.uTime.value = globalSec;
  assets.portBeamMat.uniforms.uTime.value = globalSec;
  assets.skyMat.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;

  const cam = CABIN_CAMS_V4[variantIdx % CABIN_CAMS_V4.length];
  const { velocityPxPerSec } = applyCurvedCameraV4(camera, cam, localFrame, durationFrames, globalSec, variantIdx + 17);
  if (onVelocity) onVelocity(velocityPxPerSec);

  const cabinRoll = THREE.MathUtils.degToRad(0.75 * Math.sin(globalSec * 0.92));
  const lampSway = THREE.MathUtils.degToRad(-1.0 * Math.sin(globalSec * 0.92 - 0.5));
  const secTick = -Math.floor(globalSec) * (Math.PI / 30);

  return (
    <>
      <color attach="background" args={["#2d4154"]} />
      <fog attach="fog" args={["#33485c", 7.5, 18]} />
      <hemisphereLight args={["#d2e6f8", "#886a4c", 2.85]} />
      <directionalLight position={[-1.8, 2.6, 2.4]} color="#dcedfc" intensity={2.1} />
      <pointLight position={[0.35, 2.15, 0.25]} color="#ffe5be" intensity={6.8} distance={8.5} decay={1.45} />
      <pointLight position={[-1.1, 1.8, 0.6]} color="#bfd8f0" intensity={3.8} distance={6.5} decay={1.55} />

      <group rotation={[0, 0, cabinRoll]}>
        {/* Full 4-wall + floor + ceiling enclosure */}
        <mesh position={[0, -0.04, -0.2]} receiveShadow>
          <boxGeometry args={[4.4, 0.08, 4.4]} />
          <meshStandardMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} roughnessMap={assets.oakPBR.roughnessMap} roughness={0.76} />
        </mesh>
        <mesh position={[0.05, 0.006, -0.5]} receiveShadow>
          <boxGeometry args={[2.2, 0.012, 1.5]} />
          <meshStandardMaterial map={assets.rugWool.map} roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.6, -0.2]}><boxGeometry args={[4.4, 0.08, 4.4]} /><meshStandardMaterial color="#2a3a4a" roughness={0.72} metalness={0.32} /></mesh>
        <mesh position={[0, 1.28, -1.94]} receiveShadow>
          <boxGeometry args={[4.4, 2.6, 0.12]} />
          <meshStandardMaterial map={assets.steelPBR.map} normalMap={assets.steelPBR.normalMap} normalScale={new THREE.Vector2(0.14, 0.14)} roughnessMap={assets.steelPBR.roughnessMap} roughness={0.72} metalness={0.34} />
        </mesh>
        <mesh position={[0, 1.28, 1.98]}><boxGeometry args={[4.4, 2.6, 0.12]} /><meshStandardMaterial map={assets.steelPBR.map} roughness={0.66} metalness={0.4} /></mesh>
        {[-2.12, 2.12].map((wx) => (
          <mesh key={wx} position={[wx, 1.28, -0.2]} receiveShadow>
            <boxGeometry args={[0.12, 2.6, 4.4]} />
            <meshStandardMaterial map={assets.steelPBR.map} normalMap={assets.steelPBR.normalMap} roughness={0.64} metalness={0.4} />
          </mesh>
        ))}

        {/* Bulkhead steel ribs + instanced rivets (useLayoutEffect + frustumCulled=false!) */}
        {[-1.65, -0.95, 0.15, 0.95, 1.65].map((rx) => (
          <mesh key={rx} position={[rx, 1.28, -1.85]} castShadow><boxGeometry args={[0.085, 2.55, 0.095]} /><meshStandardMaterial color="#344c64" roughness={0.5} metalness={0.55} /></mesh>
        ))}
        <instancedMesh ref={rivetRef} args={[undefined, undefined, assets.rivets.length]} frustumCulled={false}>
          <cylinderGeometry args={[0.008, 0.011, 0.012, 8]} />
          <meshStandardMaterial color="#4a647c" roughness={0.46} metalness={0.65} />
        </instancedMesh>

        {/* Porthole overlooking stormy Yellow Sea + brass dog-bolts */}
        <group position={[-0.35, 1.48, -1.855]}>
          <mesh position={[0, 0, -0.004]} material={assets.skyMat}><circleGeometry args={[0.28, 44]} /></mesh>
          <mesh position={[0, 0, 0.018]} castShadow><torusGeometry args={[0.3, 0.052, 16, 44]} /><meshStandardMaterial map={assets.brass.map} roughness={0.34} metalness={0.91} envMapIntensity={2.2} /></mesh>
        </group>
        <instancedMesh ref={boltRef} args={[undefined, undefined, assets.bolts.length]} frustumCulled={false}>
          <cylinderGeometry args={[0.014, 0.014, 0.028, 6]} />
          <meshStandardMaterial color="#d29e4c" roughness={0.3} metalness={0.92} />
        </instancedMesh>
        <mesh position={[-0.14, 1.1, -1.5]} rotation={[-0.5, 0, -0.35]} material={assets.portBeamMat}>
          <cylinderGeometry args={[0.26, 0.65, 1.15, 28, 1, true]} />
        </mesh>
        <spotLight ref={rimRef} position={[-0.35, 1.48, -1.68]} color="#a8d4f5" intensity={11} distance={6} angle={0.9} penumbra={0.85} decay={1.6} />
        <object3D ref={rimTargetRef} position={[0.08, 0.72, -1.16]} />

        {/* Wall-mounted wooden medicine cabinet with SSS amber bottles */}
        <group position={[-1.28, 1.48, -1.78]}>
          <mesh castShadow><boxGeometry args={[0.44, 0.56, 0.14]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.55} /></mesh>
          <mesh position={[0, 0.03, 0.03]}><boxGeometry args={[0.37, 0.48, 0.1]} /><meshStandardMaterial color="#251c14" roughness={0.85} /></mesh>
          {[-0.1, 0.08].map((sy, si) => (
            <React.Fragment key={sy}>
              <mesh position={[0, sy, 0.03]}><boxGeometry args={[0.37, 0.014, 0.1]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.5} /></mesh>
              {[-0.1, -0.02, 0.06, 0.12].map((bx, bi) => (
                <mesh key={bx} position={[bx, sy + 0.048, 0.045]} material={(si + bi) % 2 === 0 ? assets.vialSSS : undefined}>
                  <cylinderGeometry args={[0.016, 0.018, 0.074, 14]} />
                  {(si + bi) % 2 !== 0 && <meshPhysicalMaterial color="#3c72a6" roughness={0.1} transparent opacity={0.8} clearcoat={1} />}
                </mesh>
              ))}
            </React.Fragment>
          ))}
        </group>

        {/* Flush brass ship clock */}
        <group position={[0.56, 1.5, -1.852]}>
          <mesh position={[0, 0, 0.004]}><circleGeometry args={[0.144, 44]} /><meshStandardMaterial map={clockFace} roughness={0.44} /></mesh>
          <mesh position={[0, 0, 0.008]}><torusGeometry args={[0.145, 0.022, 14, 44]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} /></mesh>
          <group position={[0, 0, 0.011]} rotation={[0, 0, THREE.MathUtils.degToRad(42)]}><mesh position={[0, 0.032, 0]}><boxGeometry args={[0.011, 0.072, 0.004]} /><meshStandardMaterial color="#1b1e23" /></mesh></group>
          <group position={[0, 0, 0.014]} rotation={[0, 0, THREE.MathUtils.degToRad(-58)]}><mesh position={[0, 0.048, 0]}><boxGeometry args={[0.008, 0.104, 0.004]} /><meshStandardMaterial color="#1b1e23" /></mesh></group>
          <group position={[0, 0, 0.017]} rotation={[0, 0, secTick]}><mesh position={[0, 0.052, 0]}><boxGeometry args={[0.003, 0.118, 0.002]} /><meshStandardMaterial color="#b82e2e" /></mesh></group>
        </group>

        {/* Naval bunk */}
        <group position={[1.62, 0, -0.92]}>
          <mesh position={[0, 0.56, 0]} castShadow><boxGeometry args={[0.85, 0.1, 1.92]} /><meshStandardMaterial color="#2a3c4e" roughness={0.55} metalness={0.55} /></mesh>
          <mesh position={[0, 0.68, 0]} castShadow><boxGeometry args={[0.78, 0.14, 1.84]} /><meshStandardMaterial map={assets.woolOlive.map} roughness={0.94} /></mesh>
          <mesh position={[0, 0.785, -0.7]} castShadow><boxGeometry args={[0.56, 0.11, 0.36]} /><meshStandardMaterial map={assets.cottonCream.map} roughness={0.92} /></mesh>
        </group>

        {/* Impostor Surgeon silhouette tucked side-left (3/4 framing, ZERO obstruction of textbook/lamp!) */}
        <StylizedFigureV4 role="surgeon_seated" position={[-0.78, 0, -0.78]} rotationY={2.15} globalSec={globalSec} seed={1} scale={0.94} />
        <mesh position={[-0.78, 0.44, -0.78]} castShadow><boxGeometry args={[0.44, 0.05, 0.44]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.72} /></mesh>

        {/* Oiled walnut writing desk + Contact AO */}
        <group position={[0, 0, -1.25]}>
          <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.9, 1.15]} /><meshBasicMaterial map={assets.aoDecal} transparent opacity={0.72} depthWrite={false} /></mesh>
          <mesh geometry={assets.deskTopGeo} position={[0, 0.736, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial map={assets.oakPBR.map} normalMap={assets.oakPBR.normalMap} normalScale={new THREE.Vector2(0.1, 0.1)} roughnessMap={assets.oakPBR.roughnessMap} roughness={0.62} clearcoat={0.28} clearcoatRoughness={0.38} />
          </mesh>
          <mesh position={[-0.04, 0.761, 0.05]} receiveShadow><boxGeometry args={[0.68, 0.003, 0.44]} /><meshStandardMaterial color="#1f352a" roughness={0.9} /></mesh>
          <mesh position={[0, 0.655, 0]} castShadow><boxGeometry args={[1.34, 0.115, 0.64]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.56} /></mesh>
          {[-0.64, 0.64].map((lx) => [-0.28, 0.28].map((lz) => (
            <mesh key={`${lx}_${lz}`} position={[lx, 0.37, lz]} castShadow><boxGeometry args={[0.068, 0.68, 0.068]} /><meshStandardMaterial map={assets.oakPBR.map} roughness={0.55} /></mesh>
          )))}
        </group>

        {/* Curved open Taylor's Principles textbook (real generated Thorax Engraving Plate 42!) */}
        <group position={[-0.07, 0.763, -1.2]} rotation={[0, 0.1, 0]}>
          <mesh geometry={assets.coverGeo} position={[-0.121, 0.006, 0]} castShadow><meshStandardMaterial map={assets.clothGrey.map} roughness={0.86} /></mesh>
          <mesh geometry={assets.coverGeo} position={[0.121, 0.006, 0]} castShadow><meshStandardMaterial map={assets.clothGrey.map} roughness={0.86} /></mesh>
          <mesh geometry={assets.pageBlockGeo} position={[-0.112, 0.025, 0]} castShadow><meshStandardMaterial map={assets.pageEdge} roughness={0.88} /></mesh>
          <mesh geometry={assets.pageBlockGeo} position={[0.112, 0.025, 0]} castShadow><meshStandardMaterial map={assets.pageEdge} roughness={0.88} /></mesh>
          <mesh geometry={assets.pageGeoL} position={[-0.112, 0.04, 0]} receiveShadow><meshStandardMaterial map={pageLeft} color="#ded5c4" roughness={0.95} /></mesh>
          <mesh geometry={assets.pageGeoR} position={[0.112, 0.04, 0]} receiveShadow><meshStandardMaterial map={pageRight} color="#ded5c4" roughness={0.95} /></mesh>
          <mesh position={[0.002, 0.0365, 0.112]}><boxGeometry args={[0.009, 0.002, 0.135]} /><meshStandardMaterial color="#8c1816" roughness={0.6} /></mesh>
        </group>

        {/* Fixed organic TubeGeometry coiled rubber/chrome stethoscope */}
        <group position={[-0.44, 0.762, -1.03]} rotation={[0, 0.35, 0]}>
          <mesh geometry={assets.stethGeo} castShadow><meshStandardMaterial color="#1f2328" roughness={0.68} /></mesh>
          <mesh position={[-0.075, 0.015, 0.02]}><cylinderGeometry args={[0.022, 0.022, 0.014, 20]} /><meshStandardMaterial color="#dce4ec" roughness={0.18} metalness={0.95} /></mesh>
        </group>

        {/* Balanced banker lamp + SSS amber vial on stainless tray */}
        <group position={[0.39, 0.76, -1.35]} rotation={[0, 0, lampSway]}>
          <mesh position={[0, 0.011, 0]} castShadow><cylinderGeometry args={[0.095, 0.1, 0.022, 32]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.94} /></mesh>
          <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.0125, 0.0135, 0.34, 18]} /><meshStandardMaterial map={assets.brass.map} roughness={0.26} metalness={0.94} /></mesh>
          <group position={[-0.14, 0.315, 0.06]} rotation={[-0.16, 0, -0.36]}>
            <mesh geometry={assets.shadeGeo} castShadow><meshStandardMaterial map={assets.brass.map} roughness={0.34} metalness={0.9} envMapIntensity={2.3} /></mesh>
            <mesh position={[0, 0.028, 0]}><sphereGeometry args={[0.027, 16, 14]} /><meshBasicMaterial color="#ffe8b4" /></mesh>
            <spotLight
              ref={spotRef}
              position={[0, 0, 0]}
              color="#ffd28a"
              intensity={4.2}
              distance={4.2}
              angle={0.95}
              penumbra={0.72}
              decay={1.65}
              castShadow
              shadow-mapSize={SOFT_SHADOW_PRESET.mapSize}
              shadow-bias={SOFT_SHADOW_PRESET.bias}
              shadow-normalBias={SOFT_SHADOW_PRESET.normalBias}
              shadow-radius={SOFT_SHADOW_PRESET.radius}
            />
            <mesh position={[0, -0.22, 0]} material={assets.lampBeamMat}>
              <cylinderGeometry args={[0.105, 0.38, 0.44, 32, 1, true]} />
            </mesh>
          </group>
        </group>
        <object3D ref={spotTargetRef} position={[-0.08, 0.78, -1.21]} />

        {/* Stainless tray with SSS amber penicillin vial */}
        <group position={[0.34, 0.76, -1.09]} rotation={[0, 0.2, 0]}>
          <mesh position={[0, 0.006, 0]} castShadow><boxGeometry args={[0.24, 0.012, 0.15]} /><meshStandardMaterial color="#d4dee6" roughness={0.22} metalness={0.94} /></mesh>
          <mesh position={[0.048, 0.044, -0.018]} material={assets.vialSSS}><cylinderGeometry args={[0.022, 0.022, 0.072, 20]} /></mesh>
          <mesh position={[0.048, 0.088, -0.018]}><cylinderGeometry args={[0.011, 0.01, 0.018, 14]} /><meshStandardMaterial color="#704825" roughness={0.9} /></mesh>
        </group>

        <points geometry={assets.dustGeo} material={assets.dustMat} />
      </group>
    </>
  );
};
