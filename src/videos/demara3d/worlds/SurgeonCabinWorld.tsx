import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useThree } from "@react-three/fiber";
import type { WorldProps } from "./CayugaDeckWorld";
import {
  makeBrass1024,
  makeCloth512,
  makePageEdgeTex,
  makeSteelPlate1024,
  makeWood1024,
  makeWorldEnvMap,
} from "../texturesPro";
import {
  applyCameraPreset,
  makeDustGeo,
  makeDustMaterial,
  makeSeaSkyMaterial,
  makeVolumetricCone,
} from "../shadersPro";

export interface CabinWorldProps extends WorldProps {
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
    const arch = Math.sin(s * Math.PI * 0.92) * 0.0135 * (1 - 0.52 * s) + (s < 0.14 ? -0.004 * (1 - s / 0.14) : 0);
    pos.setY(i, arch);
  }
  geo.computeVertexNormals();
  return geo;
}

function createShadeGeo(): THREE.LatheGeometry {
  return new THREE.LatheGeometry([
    new THREE.Vector2(0.032, 0.105),
    new THREE.Vector2(0.044, 0.095),
    new THREE.Vector2(0.072, 0.056),
    new THREE.Vector2(0.114, 0.006),
    new THREE.Vector2(0.121, 0.0),
    new THREE.Vector2(0.116, -0.004),
    new THREE.Vector2(0.108, 0.006),
    new THREE.Vector2(0.068, 0.055),
    new THREE.Vector2(0.039, 0.092),
    new THREE.Vector2(0.028, 0.102),
  ], 44);
}

function createVialGeo(): THREE.LatheGeometry {
  return new THREE.LatheGeometry([
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.023, 0.0),
    new THREE.Vector2(0.025, 0.005),
    new THREE.Vector2(0.025, 0.062),
    new THREE.Vector2(0.022, 0.071),
    new THREE.Vector2(0.013, 0.079),
    new THREE.Vector2(0.013, 0.094),
    new THREE.Vector2(0.0155, 0.096),
    new THREE.Vector2(0.0155, 0.1),
    new THREE.Vector2(0.01, 0.1),
    new THREE.Vector2(0.01, 0.08),
  ], 32);
}

const CABIN_CAMS = [
  { p0: [-0.95, 1.48, 1.04], p1: [-0.2, 1.29, -0.45], l0: [-0.04, 1.18, -1.28], l1: [0.06, 0.84, -1.2] },
  { p0: [0.72, 1.38, -0.15], p1: [0.22, 1.22, -0.58], l0: [-0.08, 0.85, -1.22], l1: [-0.02, 0.8, -1.18] },
  { p0: [-0.52, 1.16, -0.42], p1: [-0.14, 1.18, -0.64], l0: [0.1, 0.84, -1.2], l1: [0.26, 0.82, -1.12] },
  { p0: [-1.1, 1.4, -0.4], p1: [-0.65, 1.42, -0.9], l0: [0.0, 1.28, -1.85], l1: [0.32, 1.38, -1.85] },
  { p0: [0.18, 1.56, 0.6], p1: [0.02, 1.26, -0.52], l0: [-0.06, 0.88, -1.25], l1: [0.04, 0.8, -1.2] },
];

export const SurgeonCabinWorld: React.FC<CabinWorldProps> = ({
  localFrame,
  durationFrames,
  globalSec,
  variantIdx,
  pageLeft,
  pageRight,
  clockFace,
}) => {
  const { camera, gl, scene } = useThree();
  const spotRef = useRef<THREE.SpotLight>(null!);
  const spotTargetRef = useRef<THREE.Object3D>(null!);
  const rimRef = useRef<THREE.SpotLight>(null!);
  const rimTargetRef = useRef<THREE.Object3D>(null!);
  const rivetRef = useRef<THREE.InstancedMesh>(null!);
  const boltRef = useRef<THREE.InstancedMesh>(null!);

  useEffect(() => {
    const env = makeWorldEnvMap(gl, "#3a5674", "#46637e", "#2c241d", "rgba(220,242,255,0.95)", "rgba(255,196,112,0.88)");
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  const assets = useMemo(() => {
    const steel = makeSteelPlate1024("#3d5975", 3, 1.4, 1951);
    const steelRib = makeSteelPlate1024("#2a4158", 1, 2, 1952);
    const floorWood = makeWood1024(true, [56, 36, 22], 3, 2, 4411);
    const deskWood = makeWood1024(false, [76, 46, 26], 1.2, 1, 7733);
    const brass = makeBrass1024();
    const clothGrey = makeCloth512("#252a30", 3, 3);
    const clothNavy = makeCloth512("#141c28", 3, 3);
    const woolOlive = makeCloth512("#202a1d", 4, 4);
    const cottonCream = makeCloth512("#9a9385", 4, 4);
    const rugWool = makeCloth512("#351d1b", 5, 4);
    const pageEdge = makePageEdgeTex();

    const deskTopGeo = new RoundedBoxGeometry(1.48, 0.048, 0.76, 4, 0.01);
    const ribGeo = new RoundedBoxGeometry(0.085, 2.55, 0.095, 3, 0.012);
    const seamGeo = new RoundedBoxGeometry(4.15, 0.052, 0.042, 2, 0.006);
    const coverGeo = new RoundedBoxGeometry(0.236, 0.012, 0.314, 3, 0.003);
    const pageBlockGeo = new RoundedBoxGeometry(0.214, 0.028, 0.296, 2, 0.003);
    const pageGeoL = createCurvedPage(0.212, 0.292, -1);
    const pageGeoR = createCurvedPage(0.212, 0.292, 1);
    const shadeGeo = createShadeGeo();
    const vialGeo = createVialGeo();
    const trayBaseGeo = new RoundedBoxGeometry(0.242, 0.01, 0.156, 3, 0.004);
    const gauzeGeo = new RoundedBoxGeometry(0.068, 0.015, 0.064, 4, 0.005);
    const mattressGeo = new RoundedBoxGeometry(0.78, 0.145, 1.84, 4, 0.035);
    const pillowGeo = new RoundedBoxGeometry(0.56, 0.115, 0.36, 5, 0.048);

    const lampBeamMat = makeVolumetricCone("#ffbe6b", 0.24, 1.28);
    const portBeamMat = makeVolumetricCone("#7ab2e0", 0.09, 1.55);
    const skyMat = makeSeaSkyMaterial();
    const dustMat = makeDustMaterial([0.08, 0.96, -1.2], "#ffe0a4", 0.44);
    const dustGeo = makeDustGeo(95, [0.02, 1.04, -1.25], [1.1, 0.72, 0.85], 19512);

    const shadePos = new THREE.Vector3(-0.19, 0.315, 0.07);
    const shadeEuler = new THREE.Euler(THREE.MathUtils.degToRad(-10), 0, THREE.MathUtils.degToRad(-24), "XYZ");
    const shadeCap = new THREE.Vector3(0, 0.106, 0).applyEuler(shadeEuler).add(shadePos);
    const pStart = new THREE.Vector3(0, 0.345, 0);
    const armVec = shadeCap.clone().sub(pStart);
    const armMid = pStart.clone().add(shadeCap).multiplyScalar(0.5);
    const armQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), armVec.clone().normalize());

    const pbStart = new THREE.Vector3(-0.35, 1.48, -1.84);
    const pbEnd = new THREE.Vector3(0.06, 0.72, -1.16);
    const pbVec = pbEnd.clone().sub(pbStart);
    const pbMid = pbStart.clone().add(pbEnd).multiplyScalar(0.5);
    const pbQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), pbVec.clone().normalize());

    const rivets: THREE.Matrix4[] = [];
    const tmp = new THREE.Object3D();
    for (const rx of [-1.65, -0.95, 0.15, 0.95, 1.65]) {
      for (let i = 0; i < 14; i++) {
        tmp.position.set(rx + 0.065, 0.22 + (i / 13) * 2.18, -1.875);
        tmp.rotation.set(Math.PI / 2, 0, 0);
        tmp.updateMatrix();
        rivets.push(tmp.matrix.clone());
      }
    }
    for (let i = 0; i < 28; i++) {
      tmp.position.set(-1.92 + (i / 27) * 3.84, 1.05, -1.858);
      tmp.rotation.set(Math.PI / 2, 0, 0);
      tmp.updateMatrix();
      rivets.push(tmp.matrix.clone());
    }
    const bolts: THREE.Matrix4[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      tmp.position.set(-0.35 + Math.cos(a) * 0.315, 1.48 + Math.sin(a) * 0.315, -1.798);
      tmp.rotation.set(Math.PI / 2, 0, a);
      tmp.updateMatrix();
      bolts.push(tmp.matrix.clone());
    }

    return {
      steel, steelRib, floorWood, deskWood, brass, clothGrey, clothNavy, woolOlive, cottonCream, rugWool, pageEdge,
      deskTopGeo, ribGeo, seamGeo, coverGeo, pageBlockGeo, pageGeoL, pageGeoR, shadeGeo, vialGeo, trayBaseGeo, gauzeGeo, mattressGeo, pillowGeo,
      lampBeamMat, portBeamMat, skyMat, dustMat, dustGeo,
      shadePos, shadeEuler, armMid, armQuat, armLen: armVec.length(),
      pbMid, pbQuat, pbLen: pbVec.length(), rivets, bolts,
    };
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
      assets.steel.dispose(); assets.steelRib.dispose(); assets.floorWood.dispose(); assets.deskWood.dispose();
      assets.brass.dispose(); assets.clothGrey.dispose(); assets.clothNavy.dispose(); assets.woolOlive.dispose();
      assets.cottonCream.dispose(); assets.rugWool.dispose(); assets.pageEdge.dispose();
      assets.lampBeamMat.dispose(); assets.portBeamMat.dispose(); assets.skyMat.dispose();
      assets.dustMat.dispose(); assets.dustGeo.dispose();
      assets.deskTopGeo.dispose(); assets.ribGeo.dispose(); assets.seamGeo.dispose();
      assets.coverGeo.dispose(); assets.pageBlockGeo.dispose(); assets.pageGeoL.dispose(); assets.pageGeoR.dispose();
      assets.shadeGeo.dispose(); assets.vialGeo.dispose(); assets.trayBaseGeo.dispose(); assets.gauzeGeo.dispose();
      assets.mattressGeo.dispose(); assets.pillowGeo.dispose();
    };
  }, [assets]);

  const t = Math.max(0, Math.min(1, localFrame / Math.max(1, durationFrames - 1)));
  assets.lampBeamMat.uniforms.uTime.value = globalSec;
  assets.portBeamMat.uniforms.uTime.value = globalSec;
  assets.skyMat.uniforms.uTime.value = globalSec;
  assets.dustMat.uniforms.uTime.value = globalSec;

  const cam = CABIN_CAMS[variantIdx % CABIN_CAMS.length];
  applyCameraPreset(camera, cam.p0 as [number, number, number], cam.p1 as [number, number, number], cam.l0 as [number, number, number], cam.l1 as [number, number, number], t, 0.012, variantIdx);

  const cabinRoll = THREE.MathUtils.degToRad(0.9 * Math.sin(globalSec * 0.95));
  const lampSway = THREE.MathUtils.degToRad(-1.2 * Math.sin(globalSec * 0.95 - 0.55));
  const secTick = -Math.floor(globalSec) * (Math.PI / 30);

  return (
    <>
      <color attach="background" args={["#121d28"]} />
      <fog attach="fog" args={["#14202d", 6.5, 14]} />
      <hemisphereLight args={["#8cb3d8", "#3a2819", 1.15]} />
      <directionalLight position={[-1.4, 2.2, 2.0]} color="#9fc2e4" intensity={0.95} />

      <group rotation={[0, 0, cabinRoll]}>
        {/* Floor + crimson wool cabin rug */}
        <mesh position={[0, -0.04, -0.2]} receiveShadow>
          <boxGeometry args={[4.4, 0.08, 4.4]} />
          <meshStandardMaterial map={assets.floorWood.map} bumpMap={assets.floorWood.bumpMap} bumpScale={0.016} roughnessMap={assets.floorWood.roughnessMap} roughness={0.78} />
        </mesh>
        <mesh position={[0.05, 0.005, -0.5]} receiveShadow>
          <boxGeometry args={[2.1, 0.01, 1.4]} />
          <meshStandardMaterial map={assets.rugWool.map} bumpMap={assets.rugWool.bumpMap} bumpScale={0.012} roughness={0.96} />
        </mesh>
        {/* Bulkheads */}
        <mesh position={[0, 2.59, -0.2]}>
          <boxGeometry args={[4.4, 0.08, 4.4]} />
          <meshStandardMaterial color="#18222e" roughness={0.72} metalness={0.35} />
        </mesh>
        <mesh position={[0, 1.275, -1.94]} receiveShadow>
          <boxGeometry args={[4.4, 2.6, 0.12]} />
          <meshStandardMaterial map={assets.steel.map} bumpMap={assets.steel.bumpMap} bumpScale={0.02} roughnessMap={assets.steel.roughnessMap} roughness={0.62} metalness={0.44} />
        </mesh>
        {[-2.12, 2.12].map((wx) => (
          <mesh key={wx} position={[wx, 1.275, -0.2]} receiveShadow>
            <boxGeometry args={[0.12, 2.6, 4.4]} />
            <meshStandardMaterial map={assets.steel.map} bumpMap={assets.steel.bumpMap} bumpScale={0.018} roughnessMap={assets.steel.roughnessMap} roughness={0.64} metalness={0.42} />
          </mesh>
        ))}
        <mesh geometry={assets.seamGeo} position={[0, 1.05, -1.868]} castShadow receiveShadow>
          <meshStandardMaterial map={assets.steelRib.map} roughness={0.52} metalness={0.54} />
        </mesh>
        {[-1.65, -0.95, 0.15, 0.95, 1.65].map((rx) => (
          <mesh key={rx} geometry={assets.ribGeo} position={[rx, 1.275, -1.845]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.steelRib.map} roughness={0.5} metalness={0.55} />
          </mesh>
        ))}
        <instancedMesh ref={rivetRef} args={[undefined, undefined, assets.rivets.length]} frustumCulled={false}>
          <cylinderGeometry args={[0.008, 0.011, 0.012, 8]} />
          <meshStandardMaterial color="#2c4157" roughness={0.46} metalness={0.68} />
        </instancedMesh>
        {/* Overhead conduits */}
        {[2.38, 2.28].map((py, idx) => (
          <mesh key={py} position={[0, py, -1.56 - idx * 0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 4.2, 16]} />
            <meshStandardMaterial color="#223244" roughness={0.42} metalness={0.72} />
          </mesh>
        ))}

        {/* NEW DETAIL: Wall-mounted wooden medicine cabinet stocked with amber/blue bottles! */}
        <group position={[-1.28, 1.48, -1.78]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.54, 0.14]} />
            <meshStandardMaterial map={assets.deskWood.map} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.04, 0.03]}>
            <boxGeometry args={[0.36, 0.46, 0.1]} />
            <meshStandardMaterial color="#18120c" roughness={0.85} />
          </mesh>
          {[-0.1, 0.08].map((sy, si) => (
            <React.Fragment key={sy}>
              <mesh position={[0, sy, 0.03]}>
                <boxGeometry args={[0.36, 0.014, 0.1]} />
                <meshStandardMaterial map={assets.deskWood.map} roughness={0.5} />
              </mesh>
              {[-0.1, -0.02, 0.06, 0.12].map((bx, bi) => (
                <mesh key={bx} position={[bx, sy + 0.045, 0.045]}>
                  <cylinderGeometry args={[0.016, 0.018, 0.072 + (bi % 2) * 0.015, 14]} />
                  <meshPhysicalMaterial
                    color={(si + bi) % 2 === 0 ? "#a94b12" : "#2f5f8c"}
                    roughness={0.1}
                    transparent
                    opacity={0.76}
                    clearcoat={1}
                    envMapIntensity={1.9}
                  />
                </mesh>
              ))}
            </React.Fragment>
          ))}
        </group>

        {/* Porthole + brass dog-latches */}
        <group position={[-0.35, 1.48, -1.855]}>
          <mesh position={[0, 0, -0.004]} material={assets.skyMat}>
            <circleGeometry args={[0.278, 44]} />
          </mesh>
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.275, 44]} />
            <meshPhysicalMaterial color="#b6d2e8" transparent opacity={0.14} roughness={0.08} clearcoat={1} envMapIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0, 0.018]} castShadow>
            <torusGeometry args={[0.3, 0.052, 18, 44]} />
            <meshStandardMaterial map={assets.brass.map} roughnessMap={assets.brass.roughnessMap} roughness={0.36} metalness={0.91} envMapIntensity={2.3} />
          </mesh>
          {/* Side brass locking dog-ears */}
          {[[-0.34, 0], [0.34, 0]].map(([dx, dy]) => (
            <mesh key={dx} position={[dx, dy, 0.05]}>
              <boxGeometry args={[0.04, 0.11, 0.024]} />
              <meshStandardMaterial map={assets.brass.map} roughness={0.32} metalness={0.92} envMapIntensity={2.1} />
            </mesh>
          ))}
        </group>
        <instancedMesh ref={boltRef} args={[undefined, undefined, assets.bolts.length]} frustumCulled={false}>
          <cylinderGeometry args={[0.014, 0.014, 0.028, 6]} />
          <meshStandardMaterial color="#c49446" roughness={0.32} metalness={0.92} envMapIntensity={1.6} />
        </instancedMesh>
        <mesh position={assets.pbMid} quaternion={assets.pbQuat} material={assets.portBeamMat}>
          <cylinderGeometry args={[0.25, 0.62, assets.pbLen, 32, 1, true]} />
        </mesh>
        <spotLight ref={rimRef} position={[-0.35, 1.48, -1.68]} color="#8cc2f0" intensity={10} distance={6} angle={0.86} penumbra={0.88} decay={1.65} />
        <object3D ref={rimTargetRef} position={[0.08, 0.72, -1.16]} />

        {/* Flush round brass ship clock */}
        <group position={[0.56, 1.5, -1.852]}>
          <mesh position={[0, 0, 0.004]}>
            <circleGeometry args={[0.144, 48]} />
            <meshStandardMaterial map={clockFace} roughness={0.42} envMapIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.008]} castShadow>
            <torusGeometry args={[0.145, 0.022, 14, 44]} />
            <meshStandardMaterial map={assets.brass.map} roughnessMap={assets.brass.roughnessMap} roughness={0.3} metalness={0.92} envMapIntensity={1.8} />
          </mesh>
          <group position={[0, 0, 0.011]} rotation={[0, 0, THREE.MathUtils.degToRad(42)]}>
            <mesh position={[0, 0.032, 0]}><boxGeometry args={[0.011, 0.072, 0.004]} /><meshStandardMaterial color="#1b1e23" roughness={0.4} metalness={0.7} /></mesh>
          </group>
          <group position={[0, 0, 0.014]} rotation={[0, 0, THREE.MathUtils.degToRad(-58)]}>
            <mesh position={[0, 0.048, 0]}><boxGeometry args={[0.008, 0.104, 0.004]} /><meshStandardMaterial color="#1b1e23" roughness={0.4} metalness={0.7} /></mesh>
          </group>
          <group position={[0, 0, 0.017]} rotation={[0, 0, secTick]}>
            <mesh position={[0, 0.052, 0]}><boxGeometry args={[0.003, 0.118, 0.002]} /><meshStandardMaterial color="#a62c28" roughness={0.4} /></mesh>
          </group>
        </group>

        {/* Naval bunk */}
        <group position={[1.62, 0, -0.92]}>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow><boxGeometry args={[0.85, 0.1, 1.92]} /><meshStandardMaterial color="#1d2a38" roughness={0.55} metalness={0.58} /></mesh>
          <mesh geometry={assets.mattressGeo} position={[0, 0.68, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.woolOlive.map} bumpMap={assets.woolOlive.bumpMap} bumpScale={0.014} roughness={0.95} />
          </mesh>
          <mesh geometry={assets.pillowGeo} position={[0, 0.785, -0.7]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.cottonCream.map} bumpMap={assets.cottonCream.bumpMap} bumpScale={0.008} roughness={0.92} />
          </mesh>
        </group>

        {/* Oiled walnut writing desk + leather green blotter pad */}
        <group position={[0, 0, -1.25]}>
          <mesh geometry={assets.deskTopGeo} position={[0, 0.736, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial map={assets.deskWood.map} bumpMap={assets.deskWood.bumpMap} bumpScale={0.014} roughnessMap={assets.deskWood.roughnessMap} roughness={0.54} clearcoat={0.42} clearcoatRoughness={0.26} envMapIntensity={0.95} />
          </mesh>
          <mesh position={[-0.04, 0.761, 0.05]} receiveShadow>
            <boxGeometry args={[0.68, 0.003, 0.44]} />
            <meshStandardMaterial color="#1c2a22" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.655, 0]} castShadow><boxGeometry args={[1.34, 0.115, 0.64]} /><meshStandardMaterial map={assets.deskWood.map} roughness={0.56} /></mesh>
          <mesh position={[0, 0.655, 0.35]}><boxGeometry args={[0.11, 0.028, 0.024]} /><meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} /></mesh>
          {[-0.64, 0.64].map((lx) => [-0.28, 0.28].map((lz) => (
            <group key={`${lx}_${lz}`} position={[lx, 0, lz]}>
              <mesh position={[0, 0.37, 0]} castShadow><boxGeometry args={[0.068, 0.68, 0.068]} /><meshStandardMaterial map={assets.deskWood.map} roughness={0.55} /></mesh>
              <mesh position={[0, 0.032, 0]}><cylinderGeometry args={[0.038, 0.038, 0.064, 16]} /><meshStandardMaterial map={assets.brass.map} roughness={0.32} metalness={0.92} /></mesh>
            </group>
          )))}
        </group>

        {/* Open curved Taylor's Principles textbook */}
        <group position={[-0.07, 0.763, -1.2]} rotation={[0, 0.12, 0]}>
          <mesh geometry={assets.coverGeo} position={[-0.121, 0.006, 0]} castShadow receiveShadow><meshStandardMaterial map={assets.clothGrey.map} bumpMap={assets.clothGrey.bumpMap} bumpScale={0.007} roughness={0.88} /></mesh>
          <mesh geometry={assets.coverGeo} position={[0.121, 0.006, 0]} castShadow receiveShadow><meshStandardMaterial map={assets.clothGrey.map} bumpMap={assets.clothGrey.bumpMap} bumpScale={0.007} roughness={0.88} /></mesh>
          <mesh position={[0, 0.009, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.314, 16]} /><meshStandardMaterial map={assets.clothGrey.map} roughness={0.88} /></mesh>
          <mesh geometry={assets.pageBlockGeo} position={[-0.112, 0.025, 0]} castShadow receiveShadow><meshStandardMaterial map={assets.pageEdge} roughness={0.88} /></mesh>
          <mesh geometry={assets.pageBlockGeo} position={[0.112, 0.025, 0]} castShadow receiveShadow><meshStandardMaterial map={assets.pageEdge} roughness={0.88} /></mesh>
          <mesh geometry={assets.pageGeoL} position={[-0.112, 0.04, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={pageLeft} color="#cfc6b5" roughness={0.96} envMapIntensity={0.05} />
          </mesh>
          <mesh geometry={assets.pageGeoR} position={[0.112, 0.04, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={pageRight} color="#cfc6b5" roughness={0.96} envMapIntensity={0.05} />
          </mesh>
          <mesh position={[0.002, 0.0365, 0.112]} rotation={[0.02, -0.06, 0]}>
            <boxGeometry args={[0.009, 0.002, 0.135]} />
            <meshStandardMaterial color="#610c0a" roughness={0.62} />
          </mesh>
        </group>

        {/* Closed navy book + brass magnifying glass + coiled stethoscope */}
        <group position={[-0.49, 0.76, -1.32]} rotation={[0, -0.24, 0]}>
          <mesh position={[0, 0.004, 0]} castShadow><boxGeometry args={[0.22, 0.008, 0.29]} /><meshStandardMaterial map={assets.clothNavy.map} roughness={0.86} /></mesh>
          <mesh position={[0.008, 0.029, 0]} castShadow><boxGeometry args={[0.204, 0.042, 0.274]} /><meshStandardMaterial map={assets.pageEdge} roughness={0.88} /></mesh>
          <mesh position={[0, 0.054, 0]} castShadow><boxGeometry args={[0.22, 0.008, 0.29]} /><meshStandardMaterial map={assets.clothNavy.map} roughness={0.86} /></mesh>
          <mesh position={[-0.106, 0.029, 0]}><boxGeometry args={[0.012, 0.058, 0.29]} /><meshStandardMaterial map={assets.clothNavy.map} roughness={0.84} /></mesh>
          {[-0.085, 0.085].map((gz) => (
            <mesh key={gz} position={[-0.108, 0.029, gz]}><boxGeometry args={[0.014, 0.059, 0.011]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.92} /></mesh>
          ))}
        </group>
        {/* Coiled rubber/chrome stethoscope */}
        <group position={[-0.44, 0.77, -1.04]} rotation={[Math.PI / 2, 0, 0.4]}>
          <mesh castShadow>
            <torusGeometry args={[0.072, 0.007, 10, 32]} />
            <meshStandardMaterial color="#181a1d" roughness={0.72} />
          </mesh>
          <mesh position={[0.072, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.014, 20]} />
            <meshStandardMaterial color="#cbd4dc" roughness={0.2} metalness={0.95} envMapIntensity={2.0} />
          </mesh>
        </group>

        {/* Banker lamp + volumetric cone */}
        <group position={[0.39, 0.76, -1.35]} rotation={[0, 0, lampSway]}>
          <mesh position={[0, 0.011, 0]} castShadow><cylinderGeometry args={[0.095, 0.1, 0.022, 36]} /><meshStandardMaterial map={assets.brass.map} roughnessMap={assets.brass.roughnessMap} roughness={0.28} metalness={0.94} envMapIntensity={1.6} /></mesh>
          <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.0125, 0.0135, 0.34, 20]} /><meshStandardMaterial map={assets.brass.map} roughness={0.26} metalness={0.94} /></mesh>
          <mesh position={assets.armMid} quaternion={assets.armQuat} castShadow><cylinderGeometry args={[0.0095, 0.0095, assets.armLen, 16]} /><meshStandardMaterial map={assets.brass.map} roughness={0.26} metalness={0.94} /></mesh>
          <group position={assets.shadePos} rotation={assets.shadeEuler}>
            <mesh geometry={assets.shadeGeo} castShadow>
              <meshStandardMaterial map={assets.brass.map} roughnessMap={assets.brass.roughnessMap} roughness={0.36} metalness={0.9} envMapIntensity={2.5} />
            </mesh>
            <mesh position={[0, 0.108, 0]}><cylinderGeometry args={[0.036, 0.038, 0.022, 24]} /><meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.93} /></mesh>
            <mesh position={[0, 0.028, 0]}><sphereGeometry args={[0.027, 20, 16]} /><meshBasicMaterial color="#ffe2a8" /></mesh>
            <mesh position={[0.045, -0.055, 0]}><cylinderGeometry args={[0.002, 0.002, 0.11, 8]} /><meshStandardMaterial color="#b4863c" roughness={0.3} metalness={0.92} /></mesh>
            <mesh position={[0.045, -0.112, 0]}><sphereGeometry args={[0.006, 12, 10]} /><meshStandardMaterial color="#b4863c" roughness={0.28} metalness={0.92} /></mesh>
            <pointLight position={[0, 0.015, 0]} color="#ffbe68" intensity={0.85} distance={0.95} decay={2} />
            <spotLight
              ref={spotRef}
              position={[0, 0.002, 0]}
              color="#ffc778"
              intensity={2.65}
              distance={3.0}
              angle={0.88}
              penumbra={0.68}
              decay={1.8}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0003}
              shadow-normalBias={0.012}
            />
            <mesh position={[0, -0.225, 0]} material={assets.lampBeamMat}>
              <cylinderGeometry args={[0.105, 0.36, 0.45, 36, 1, true]} />
            </mesh>
          </group>
        </group>
        <object3D ref={spotTargetRef} position={[-0.1, 0.78, -1.21]} />

        {/* Surgical tray + amber penicillin vial + coaxial syringe + gauze */}
        <group position={[0.34, 0.76, -1.09]} rotation={[0, 0.21, 0]}>
          <mesh geometry={assets.trayBaseGeo} position={[0, 0.005, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#d4dde5" roughness={0.24} metalness={0.94} envMapIntensity={2.0} />
          </mesh>
          {[
            [[0, 0.012, 0.075], [0.242, 0.012, 0.006]],
            [[0, 0.012, -0.075], [0.242, 0.012, 0.006]],
            [[0.118, 0.012, 0], [0.006, 0.012, 0.156]],
            [[-0.118, 0.012, 0], [0.006, 0.012, 0.156]],
          ].map(([p, s], i) => (
            <mesh key={i} position={p as [number, number, number]} castShadow><boxGeometry args={s as [number, number, number]} /><meshStandardMaterial color="#cfd7df" roughness={0.16} metalness={0.97} envMapIntensity={1.6} /></mesh>
          ))}
          <group position={[0.048, 0.01, -0.018]}>
            <mesh position={[0, 0.032, 0]}><cylinderGeometry args={[0.02, 0.02, 0.056, 24]} /><meshPhysicalMaterial color="#7a3206" roughness={0.16} transparent opacity={0.86} /></mesh>
            <mesh geometry={assets.vialGeo} castShadow><meshPhysicalMaterial color="#c66418" roughness={0.07} transparent opacity={0.62} clearcoat={1} envMapIntensity={2.0} /></mesh>
            <mesh position={[0, 0.104, 0]} castShadow><cylinderGeometry args={[0.012, 0.0105, 0.018, 18]} /><meshStandardMaterial color="#704825" roughness={0.9} /></mesh>
          </group>
          <group position={[-0.042, 0.021, -0.008]} rotation={[0, -0.44, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.0095, 0.0095, 0.096, 20]} /><meshPhysicalMaterial color="#d8ecf8" roughness={0.05} transparent opacity={0.56} clearcoat={1} envMapIntensity={2.2} /></mesh>
            <mesh position={[0, 0, 0.048]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0125, 0.0125, 0.005, 20]} /><meshStandardMaterial color="#ced6de" roughness={0.18} metalness={0.97} /></mesh>
            <mesh position={[0, 0, 0.059]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0036, 0.0036, 0.054, 14]} /><meshStandardMaterial color="#c4ccd4" roughness={0.2} metalness={0.96} /></mesh>
            <mesh position={[0, 0, 0.086]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0105, 0.0105, 0.004, 18]} /><meshStandardMaterial color="#cfd7df" roughness={0.16} metalness={0.97} /></mesh>
            <mesh position={[0, 0, -0.057]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0028, 0.0045, 0.018, 12]} /><meshStandardMaterial color="#d0d8e0" roughness={0.16} metalness={0.97} /></mesh>
          </group>
          <mesh geometry={assets.gauzeGeo} position={[0.048, 0.018, 0.04]} rotation={[0, -0.14, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.cottonCream.map} color="#cfc8b8" roughness={0.94} />
          </mesh>
        </group>

        {/* Fountain pen */}
        <group position={[0.14, 0.766, -1.005]} rotation={[0, 0.96, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.0058, 0.0062, 0.132, 16]} /><meshStandardMaterial map={assets.brass.map} roughness={0.24} metalness={0.95} envMapIntensity={1.6} /></mesh>
          <mesh position={[0, 0, -0.075]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.0055, 0.02, 12]} /><meshStandardMaterial color="#2a2d32" roughness={0.3} metalness={0.9} /></mesh>
        </group>

        <points geometry={assets.dustGeo} material={assets.dustMat} />
      </group>
    </>
  );
};
