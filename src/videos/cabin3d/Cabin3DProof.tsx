import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  createBrassMaps,
  createCabinEnvMap,
  createClothMaps,
  createHullSteelMaps,
  createPageEdgeMap,
  createWoodMaps,
} from "./textures";
import {
  createDustMaterial,
  createPortholeSkyMaterial,
  createVolumetricBeamMaterial,
} from "./shaders";

export const CABIN3D_FPS = 25;
export const CABIN3D_WIDTH = 1920;
export const CABIN3D_HEIGHT = 960;
export const CABIN3D_FRAMES = 125; // 5.0 s @ 25 fps

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Curved open hardcover page geometry (spine crease rises softly and settles flat). */
function createCurvedPageGeo(w: number, h: number, side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(w, h, 24, 10);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    // s = 0 at spine edge, s = 1 at outer fore-edge
    const s = side === -1 ? (w * 0.5 - x) / w : (x + w * 0.5) / w;
    // Natural hardcover swell peaking near 25% away from gutter
    const arch = Math.sin(clamp01(s) * Math.PI * 0.92) * 0.0135 * (1 - 0.52 * s) + (s < 0.14 ? -0.004 * (1 - s / 0.14) : 0);
    pos.setY(i, arch);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Hollow spun-brass banker lamp cone profile (LatheGeometry). */
function createShadeGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.032, 0.105),
    new THREE.Vector2(0.044, 0.095),
    new THREE.Vector2(0.072, 0.056),
    new THREE.Vector2(0.114, 0.006),
    new THREE.Vector2(0.121, 0.0), // rolled outer brass lip
    new THREE.Vector2(0.116, -0.004),
    new THREE.Vector2(0.108, 0.006),
    new THREE.Vector2(0.068, 0.055),
    new THREE.Vector2(0.039, 0.092),
    new THREE.Vector2(0.028, 0.102),
  ];
  return new THREE.LatheGeometry(pts, 44);
}

/** Authentic 1951 cylindrical shouldered penicillin vial profile. */
function createVialGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.000, 0.000),
    new THREE.Vector2(0.023, 0.000),
    new THREE.Vector2(0.025, 0.005),
    new THREE.Vector2(0.025, 0.062),
    new THREE.Vector2(0.022, 0.071),
    new THREE.Vector2(0.013, 0.079),
    new THREE.Vector2(0.013, 0.094),
    new THREE.Vector2(0.0155, 0.096),
    new THREE.Vector2(0.0155, 0.100),
    new THREE.Vector2(0.010, 0.100),
    new THREE.Vector2(0.010, 0.080),
  ];
  return new THREE.LatheGeometry(pts, 32);
}

interface LoadedPageMaps {
  left: THREE.Texture;
  right: THREE.Texture;
  clock: THREE.Texture;
}

const CabinSceneInner: React.FC<{
  localFrame: number;
  totalFrames: number;
  fps: number;
  pageMaps: LoadedPageMaps;
}> = ({ localFrame, totalFrames, fps, pageMaps }) => {
  const { camera, gl, scene } = useThree();
  const spotTargetRef = useRef<THREE.Object3D>(null!);
  const spotRef = useRef<THREE.SpotLight>(null!);
  const rimTargetRef = useRef<THREE.Object3D>(null!);
  const rimRef = useRef<THREE.SpotLight>(null!);
  const rivetRef = useRef<THREE.InstancedMesh>(null!);
  const boltRef = useRef<THREE.InstancedMesh>(null!);

  // Attach procedural dual-temperature HDR environment map once
  useEffect(() => {
    const envTex = createCabinEnvMap(gl);
    scene.environment = envTex;
    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  // Procedural PBR texture sets & geometries (deterministic across chunks!)
  const assets = useMemo(() => {
    const steel = createHullSteelMaps(3, 1.4);
    const steelRib = createHullSteelMaps(1, 2);
    const floorWood = createWoodMaps(true, 3, 2);
    const deskWood = createWoodMaps(false, 1.2, 1);
    const brass = createBrassMaps();
    const clothGrey = createClothMaps("#272c32");
    const clothNavy = createClothMaps("#151c27");
    const woolOlive = createClothMaps("#20291c");
    const cottonCream = createClothMaps("#999284");
    const pageEdge = createPageEdgeMap();

    // Shared beveled geometries (zero razor-sharp CG boxes!)
    const deskTopGeo = new RoundedBoxGeometry(1.48, 0.048, 0.76, 4, 0.010);
    const ribGeo = new RoundedBoxGeometry(0.085, 2.55, 0.095, 3, 0.012);
    const seamGeo = new RoundedBoxGeometry(4.15, 0.052, 0.042, 2, 0.006);
    const coverGeo = new RoundedBoxGeometry(0.236, 0.012, 0.314, 3, 0.003);
    const pageBlockGeo = new RoundedBoxGeometry(0.214, 0.028, 0.296, 2, 0.003);
    const pageGeoL = createCurvedPageGeo(0.212, 0.292, -1);
    const pageGeoR = createCurvedPageGeo(0.212, 0.292, 1);
    const shadeGeo = createShadeGeo();
    const vialGeo = createVialGeo();
    const trayBaseGeo = new RoundedBoxGeometry(0.242, 0.010, 0.156, 3, 0.004);
    const gauzeGeo = new RoundedBoxGeometry(0.068, 0.015, 0.064, 4, 0.005);
    const mattressGeo = new RoundedBoxGeometry(0.78, 0.145, 1.84, 4, 0.035);
    const pillowGeo = new RoundedBoxGeometry(0.56, 0.115, 0.36, 5, 0.048);

    // Custom GLSL shaders
    const lampBeamMat = createVolumetricBeamMaterial("#ffbe6b", 0.26, 1.25);
    const portBeamMat = createVolumetricBeamMaterial("#7ab2e0", 0.095, 1.55);
    const skyMat = createPortholeSkyMaterial();
    const dustMat = createDustMaterial();

    // 95 delicate floating dust motes focused near lamp cone & porthole shaft (zero snow look!)
    const rng = seededRand(195110);
    const count = 95;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      if (i < 60) {
        // Warm lamp pool cluster
        positions[i * 3 + 0] = -0.35 + rng() * 0.85;
        positions[i * 3 + 1] = 0.78 + rng() * 0.52;
        positions[i * 3 + 2] = -1.55 + rng() * 0.65;
      } else {
        // Porthole shaft cluster
        positions[i * 3 + 0] = -0.75 + rng() * 1.1;
        positions[i * 3 + 1] = 0.95 + rng() * 0.85;
        positions[i * 3 + 2] = -1.80 + rng() * 1.0;
      }
      sizes[i] = 0.75 + rng() * 1.45;
      phases[i] = rng();
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    dustGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    // Exact shade socket position so the brass arm attaches cleanly with zero gap
    const shadePos = new THREE.Vector3(-0.19, 0.315, 0.07);
    const shadeEuler = new THREE.Euler(THREE.MathUtils.degToRad(-10), 0, THREE.MathUtils.degToRad(-24), "XYZ");
    const shadeCapWorld = new THREE.Vector3(0, 0.106, 0).applyEuler(shadeEuler).add(shadePos);
    const pStart = new THREE.Vector3(0, 0.345, 0);
    const armVec = shadeCapWorld.clone().sub(pStart);
    const armMid = pStart.clone().add(shadeCapWorld).multiplyScalar(0.5);
    const armQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      armVec.clone().normalize(),
    );
    const armLen = armVec.length();

    // Exact porthole volumetric beam quaternion aimed from porthole into desk center
    const pbStart = new THREE.Vector3(-0.35, 1.48, -1.84);
    const pbEnd = new THREE.Vector3(0.06, 0.72, -1.16);
    const pbVec = pbEnd.clone().sub(pbStart);
    const pbMid = pbStart.clone().add(pbEnd).multiplyScalar(0.5);
    const pbQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0),
      pbVec.clone().normalize(),
    );
    const pbLen = pbVec.length();

    // Exact rivet transforms along hull ribs + horizontal seam
    const rivetMatrices: THREE.Matrix4[] = [];
    const tmp = new THREE.Object3D();
    for (const rx of [-1.65, -0.95, 0.15, 0.95, 1.65]) {
      for (let i = 0; i < 14; i++) {
        const y = 0.22 + (i / 13) * 2.18;
        tmp.position.set(rx + 0.065, y, -1.875);
        tmp.rotation.set(Math.PI / 2, 0, 0);
        tmp.scale.set(1, 1, 1);
        tmp.updateMatrix();
        rivetMatrices.push(tmp.matrix.clone());
      }
    }
    for (let i = 0; i < 28; i++) {
      const x = -1.92 + (i / 27) * 3.84;
      tmp.position.set(x, 1.05, -1.858);
      tmp.rotation.set(Math.PI / 2, 0, 0);
      tmp.updateMatrix();
      rivetMatrices.push(tmp.matrix.clone());
    }

    // 12 bolted brass porthole hex bolts
    const boltMatrices: THREE.Matrix4[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      tmp.position.set(-0.35 + Math.cos(a) * 0.315, 1.48 + Math.sin(a) * 0.315, -1.798);
      tmp.rotation.set(Math.PI / 2, 0, a);
      tmp.updateMatrix();
      boltMatrices.push(tmp.matrix.clone());
    }

    return {
      steel,
      steelRib,
      floorWood,
      deskWood,
      brass,
      clothGrey,
      clothNavy,
      woolOlive,
      cottonCream,
      pageEdge,
      deskTopGeo,
      ribGeo,
      seamGeo,
      coverGeo,
      pageBlockGeo,
      pageGeoL,
      pageGeoR,
      shadeGeo,
      vialGeo,
      trayBaseGeo,
      gauzeGeo,
      mattressGeo,
      pillowGeo,
      lampBeamMat,
      portBeamMat,
      skyMat,
      dustMat,
      dustGeo,
      armMid,
      armQuat,
      armLen,
      shadePos,
      shadeEuler,
      pbMid,
      pbQuat,
      pbLen,
      rivetMatrices,
      boltMatrices,
    };
  }, []);

  // Populate instanced rivets & bolts deterministically
  useEffect(() => {
    if (rivetRef.current) {
      assets.rivetMatrices.forEach((m, i) => rivetRef.current!.setMatrixAt(i, m));
      rivetRef.current.instanceMatrix.needsUpdate = true;
    }
    if (boltRef.current) {
      assets.boltMatrices.forEach((m, i) => boltRef.current!.setMatrixAt(i, m));
      boltRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [assets]);

  // Attach spotlight targets once
  useEffect(() => {
    if (spotRef.current && spotTargetRef.current) {
      spotRef.current.target = spotTargetRef.current;
    }
    if (rimRef.current && rimTargetRef.current) {
      rimRef.current.target = rimTargetRef.current;
    }
  }, []);

  // Dispose procedural GPU resources cleanly on unmount
  useEffect(() => {
    return () => {
      for (const s of [
        assets.steel,
        assets.steelRib,
        assets.floorWood,
        assets.deskWood,
        assets.brass,
        assets.clothGrey,
        assets.clothNavy,
        assets.woolOlive,
        assets.cottonCream,
      ]) {
        s.map.dispose();
        s.bumpMap.dispose();
        s.roughnessMap.dispose();
      }
      assets.pageEdge.dispose();
      assets.lampBeamMat.dispose();
      assets.portBeamMat.dispose();
      assets.skyMat.dispose();
      assets.dustMat.dispose();
      assets.dustGeo.dispose();
      assets.deskTopGeo.dispose();
      assets.ribGeo.dispose();
      assets.seamGeo.dispose();
      assets.coverGeo.dispose();
      assets.pageBlockGeo.dispose();
      assets.pageGeoL.dispose();
      assets.pageGeoR.dispose();
      assets.shadeGeo.dispose();
      assets.vialGeo.dispose();
      assets.trayBaseGeo.dispose();
      assets.gauzeGeo.dispose();
      assets.mattressGeo.dispose();
      assets.pillowGeo.dispose();
    };
  }, [assets]);

  // Exact deterministic animation time
  const t = clamp01(localFrame / Math.max(1, totalFrames - 1));
  const timeSec = localFrame / Math.max(1, fps);
  // Smooth cinema ease (cubic blend)
  const e = t * t * (3 - 2 * t);

  // Animate shader uniforms deterministically
  assets.lampBeamMat.uniforms.uTime.value = timeSec;
  assets.portBeamMat.uniforms.uTime.value = timeSec;
  assets.skyMat.uniforms.uTime.value = timeSec;
  assets.dustMat.uniforms.uTime.value = timeSec;

  // Curved Steadicam dolly-in: full establishing cabin -> hero Plate 42 + amber penicillin vial!
  const camCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.92, 1.48, 1.04),
        new THREE.Vector3(-0.56, 1.41, 0.24),
        new THREE.Vector3(-0.24, 1.31, -0.34),
        new THREE.Vector3(-0.07, 1.24, -0.62),
      ]),
    [],
  );
  const targetCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 1.18, -1.28),
        new THREE.Vector3(0.01, 1.04, -1.26),
        new THREE.Vector3(0.05, 0.90, -1.22),
        new THREE.Vector3(0.08, 0.81, -1.19),
      ]),
    [],
  );
  camera.position.copy(camCurve.getPointAt(e));
  camera.lookAt(targetCurve.getPointAt(e));

  // Ocean swell cabin roll (±1.0°) + gentle lagging banker lamp sway
  const cabinRoll = THREE.MathUtils.degToRad(1.0 * Math.sin(Math.PI * 2 * t * 1.15));
  const cabinPitch = THREE.MathUtils.degToRad(0.32 * Math.cos(Math.PI * 2 * t * 0.9));
  const lampSway = THREE.MathUtils.degToRad(-1.35 * Math.sin(Math.PI * 2 * t * 1.15 - 0.55));
  // Subtle ticking second hand on ship clock
  const secTick = -Math.floor(timeSec) * (Math.PI / 30);

  return (
    <>
      <color attach="background" args={["#121d28"]} />
      <fog attach="fog" args={["#14202d", 6.5, 14.0]} />

      {/* Balanced cool slate interior fill so riveted hull, porthole bolts & bunk stay clearly readable */}
      <hemisphereLight args={["#8cb3d8", "#3a2819", 1.15]} />
      <directionalLight position={[-1.4, 2.2, 2.0]} color="#9fc2e4" intensity={0.95} />

      {/* Entire cabin rolls gently on the Yellow Sea swell */}
      <group rotation={[cabinPitch, 0, cabinRoll]}>
        {/* ---- ROOM SHELL ---- */}
        {/* Planked dark oak floor */}
        <mesh position={[0, -0.04, -0.2]} receiveShadow>
          <boxGeometry args={[4.4, 0.08, 4.4]} />
          <meshStandardMaterial
            map={assets.floorWood.map}
            bumpMap={assets.floorWood.bumpMap}
            bumpScale={0.015}
            roughnessMap={assets.floorWood.roughnessMap}
            roughness={0.78}
            metalness={0.0}
          />
        </mesh>

        {/* Ceiling */}
        <mesh position={[0, 2.59, -0.2]}>
          <boxGeometry args={[4.4, 0.08, 4.4]} />
          <meshStandardMaterial color="#18222e" roughness={0.72} metalness={0.35} />
        </mesh>

        {/* Back riveted battleship-steel bulkhead (front face at z=-1.88) */}
        <mesh position={[0, 1.275, -1.94]} receiveShadow>
          <boxGeometry args={[4.4, 2.6, 0.12]} />
          <meshStandardMaterial
            map={assets.steel.map}
            bumpMap={assets.steel.bumpMap}
            bumpScale={0.018}
            roughnessMap={assets.steel.roughnessMap}
            roughness={0.62}
            metalness={0.42}
          />
        </mesh>
        {/* Left & right bulkheads */}
        <mesh position={[-2.12, 1.275, -0.2]} receiveShadow>
          <boxGeometry args={[0.12, 2.6, 4.4]} />
          <meshStandardMaterial
            map={assets.steel.map}
            bumpMap={assets.steel.bumpMap}
            bumpScale={0.016}
            roughnessMap={assets.steel.roughnessMap}
            roughness={0.64}
            metalness={0.40}
          />
        </mesh>
        <mesh position={[2.12, 1.275, -0.2]} receiveShadow>
          <boxGeometry args={[0.12, 2.6, 4.4]} />
          <meshStandardMaterial
            map={assets.steel.map}
            bumpMap={assets.steel.bumpMap}
            bumpScale={0.016}
            roughnessMap={assets.steel.roughnessMap}
            roughness={0.64}
            metalness={0.40}
          />
        </mesh>

        {/* Baseboard + horizontal hull seam */}
        <mesh position={[0, 0.07, -1.86]}>
          <boxGeometry args={[4.2, 0.14, 0.05]} />
          <meshStandardMaterial color="#172330" roughness={0.54} metalness={0.55} />
        </mesh>
        <mesh geometry={assets.seamGeo} position={[0, 1.05, -1.868]} castShadow receiveShadow>
          <meshStandardMaterial
            map={assets.steelRib.map}
            bumpMap={assets.steelRib.bumpMap}
            bumpScale={0.014}
            roughness={0.52}
            metalness={0.54}
          />
        </mesh>

        {/* Vertical structural hull ribs */}
        {[-1.65, -0.95, 0.15, 0.95, 1.65].map((rx) => (
          <mesh key={rx} geometry={assets.ribGeo} position={[rx, 1.275, -1.845]} castShadow receiveShadow>
            <meshStandardMaterial
              map={assets.steelRib.map}
              bumpMap={assets.steelRib.bumpMap}
              bumpScale={0.014}
              color="#7a93ad"
              roughness={0.5}
              metalness={0.55}
            />
          </mesh>
        ))}

        {/* Instanced steel rivets (single draw call!) */}
        <instancedMesh ref={rivetRef} args={[undefined, undefined, assets.rivetMatrices.length]}>
          <cylinderGeometry args={[0.008, 0.011, 0.012, 8]} />
          <meshStandardMaterial color="#2c4157" roughness={0.46} metalness={0.68} />
        </instancedMesh>

        {/* Overhead conduits / pipes */}
        {[
          { y: 2.38, z: -1.56 },
          { y: 2.28, z: -1.68 },
        ].map((p) => (
          <mesh key={p.y} position={[0, p.y, p.z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 4.2, 16]} />
            <meshStandardMaterial color="#223244" roughness={0.42} metalness={0.72} />
          </mesh>
        ))}

        {/* ---- BOLTED BRASS PORTHOLE (stormy Yellow Sea twilight sky + cool mist shaft!) ---- */}
        <group position={[-0.35, 1.48, -1.855]}>
          {/* Misty horizon sky shader disc */}
          <mesh position={[0, 0, -0.004]} material={assets.skyMat}>
            <circleGeometry args={[0.278, 44]} />
          </mesh>
          {/* Thin glossy water-mist condensation glass reflection */}
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[0.275, 44]} />
            <meshPhysicalMaterial
              color="#b6d2e8"
              transparent
              opacity={0.14}
              roughness={0.08}
              metalness={0.0}
              clearcoat={1.0}
              envMapIntensity={1.6}
            />
          </mesh>
          {/* Heavy bolted brass torus flange */}
          <mesh position={[0, 0, 0.018]} castShadow>
            <torusGeometry args={[0.3, 0.052, 18, 44]} />
            <meshStandardMaterial
              map={assets.brass.map}
              bumpMap={assets.brass.bumpMap}
              bumpScale={0.008}
              roughnessMap={assets.brass.roughnessMap}
              roughness={0.38}
              metalness={0.90}
              envMapIntensity={2.3}
            />
          </mesh>
          {/* Inner brass bevel lip */}
          <mesh position={[0, 0, 0.004]}>
            <torusGeometry args={[0.268, 0.016, 12, 40]} />
            <meshStandardMaterial color="#59401d" roughness={0.44} metalness={0.85} />
          </mesh>
        </group>

        {/* 12 instanced brass hex bolts around porthole */}
        <instancedMesh ref={boltRef} args={[undefined, undefined, assets.boltMatrices.length]}>
          <cylinderGeometry args={[0.014, 0.014, 0.028, 6]} />
          <meshStandardMaterial color="#b4863c" roughness={0.32} metalness={0.92} envMapIntensity={1.2} />
        </instancedMesh>

        {/* Cool diagonal volumetric haze shaft from porthole */}
        <mesh position={assets.pbMid} quaternion={assets.pbQuat} material={assets.portBeamMat}>
          <cylinderGeometry args={[0.25, 0.62, assets.pbLen, 32, 1, true]} />
        </mesh>

        {/* Cool rim spotlight pouring diagonally through porthole */}
        <spotLight
          ref={rimRef}
          position={[-0.35, 1.48, -1.68]}
          color="#8cc2f0"
          intensity={10.0}
          distance={6.0}
          angle={0.86}
          penumbra={0.88}
          decay={1.65}
        />
        <object3D ref={rimTargetRef} position={[0.08, 0.72, -1.16]} />

        {/* ---- FLUSH ROUND BRASS SHIP CLOCK (zero square white corners!) ---- */}
        <group position={[0.56, 1.5, -1.852]}>
          <mesh position={[0, 0, 0.004]}>
            <circleGeometry args={[0.144, 48]} />
            <meshStandardMaterial
              map={pageMaps.clock}
              roughness={0.42}
              metalness={0.0}
              envMapIntensity={0.4}
            />
          </mesh>
          {/* Brass bezel ring */}
          <mesh position={[0, 0, 0.008]} castShadow>
            <torusGeometry args={[0.145, 0.022, 14, 44]} />
            <meshStandardMaterial
              map={assets.brass.map}
              roughnessMap={assets.brass.roughnessMap}
              roughness={0.3}
              metalness={0.92}
              envMapIntensity={1.3}
            />
          </mesh>
          {/* Hour hand */}
          <group position={[0, 0, 0.011]} rotation={[0, 0, THREE.MathUtils.degToRad(42)]}>
            <mesh position={[0, 0.032, 0]}>
              <boxGeometry args={[0.011, 0.072, 0.004]} />
              <meshStandardMaterial color="#1b1e23" roughness={0.4} metalness={0.7} />
            </mesh>
          </group>
          {/* Minute hand */}
          <group position={[0, 0, 0.014]} rotation={[0, 0, THREE.MathUtils.degToRad(-58)]}>
            <mesh position={[0, 0.048, 0]}>
              <boxGeometry args={[0.008, 0.104, 0.004]} />
              <meshStandardMaterial color="#1b1e23" roughness={0.4} metalness={0.7} />
            </mesh>
          </group>
          {/* Sweeping crimson second hand */}
          <group position={[0, 0, 0.017]} rotation={[0, 0, secTick]}>
            <mesh position={[0, 0.052, 0]}>
              <boxGeometry args={[0.003, 0.118, 0.002]} />
              <meshStandardMaterial color="#a62c28" roughness={0.4} metalness={0.3} />
            </mesh>
          </group>
          {/* Center brass pin */}
          <mesh position={[0, 0, 0.019]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.008, 16]} />
            <meshStandardMaterial color="#a87d37" roughness={0.28} metalness={0.9} />
          </mesh>
          {/* Subtle glass dome sheen */}
          <mesh position={[0, 0, 0.022]}>
            <circleGeometry args={[0.140, 36]} />
            <meshPhysicalMaterial
              color="#d8e8f5"
              transparent
              opacity={0.07}
              roughness={0.05}
              clearcoat={1.0}
              envMapIntensity={1.6}
            />
          </mesh>
        </group>

        {/* ---- NAVAL BUNK (background right, soft depth framing!) ---- */}
        <group position={[1.62, 0, -0.92]}>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 0.1, 1.92]} />
            <meshStandardMaterial color="#1d2a38" roughness={0.55} metalness={0.58} />
          </mesh>
          <mesh geometry={assets.mattressGeo} position={[0, 0.68, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={assets.woolOlive.map}
              bumpMap={assets.woolOlive.bumpMap}
              bumpScale={0.012}
              roughness={0.95}
              metalness={0}
            />
          </mesh>
          <mesh geometry={assets.pillowGeo} position={[0, 0.785, -0.7]} castShadow receiveShadow>
            <meshStandardMaterial
              map={assets.cottonCream.map}
              bumpMap={assets.cottonCream.bumpMap}
              bumpScale={0.008}
              roughness={0.92}
              metalness={0}
            />
          </mesh>
        </group>

        {/* ---- HERO OILED DARK NAVAL OAK DESK (exact top y = 0.760) ---- */}
        <group position={[0, 0, -1.25]}>
          <mesh geometry={assets.deskTopGeo} position={[0, 0.736, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={assets.deskWood.map}
              bumpMap={assets.deskWood.bumpMap}
              bumpScale={0.012}
              roughnessMap={assets.deskWood.roughnessMap}
              roughness={0.58}
              metalness={0.0}
              clearcoat={0.38}
              clearcoatRoughness={0.28}
              envMapIntensity={0.85}
            />
          </mesh>
          <mesh position={[0, 0.655, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.34, 0.115, 0.64]} />
            <meshStandardMaterial map={assets.deskWood.map} roughness={0.56} />
          </mesh>
          {/* Drawer face + brass cup pull */}
          <mesh position={[0, 0.655, 0.33]}>
            <boxGeometry args={[0.48, 0.088, 0.025]} />
            <meshStandardMaterial map={assets.deskWood.map} roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.655, 0.35]}>
            <boxGeometry args={[0.11, 0.028, 0.024]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.3} metalness={0.92} />
          </mesh>
          {/* Legs + brass ferrules */}
          {[-0.64, 0.64].map((lx) =>
            [-0.28, 0.28].map((lz) => (
              <group key={`${lx}_${lz}`} position={[lx, 0, lz]}>
                <mesh position={[0, 0.37, 0]} castShadow>
                  <boxGeometry args={[0.068, 0.68, 0.068]} />
                  <meshStandardMaterial map={assets.deskWood.map} roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.032, 0]}>
                  <cylinderGeometry args={[0.038, 0.038, 0.064, 16]} />
                  <meshStandardMaterial map={assets.brass.map} roughness={0.32} metalness={0.92} />
                </mesh>
              </group>
            )),
          )}
        </group>

        {/* ---- HERO OPEN GREY HARDCOVER TEXTBOOK ("Taylor's Principles", y=0.760) ---- */}
        <group position={[-0.07, 0.76, -1.2]} rotation={[0, 0.12, 0]}>
          {/* Cloth cover boards + spine */}
          <mesh geometry={assets.coverGeo} position={[-0.121, 0.006, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={assets.clothGrey.map}
              bumpMap={assets.clothGrey.bumpMap}
              bumpScale={0.006}
              roughness={0.88}
            />
          </mesh>
          <mesh geometry={assets.coverGeo} position={[0.121, 0.006, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={assets.clothGrey.map}
              bumpMap={assets.clothGrey.bumpMap}
              bumpScale={0.006}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, 0.009, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.314, 16]} />
            <meshStandardMaterial map={assets.clothGrey.map} roughness={0.88} />
          </mesh>
          {/* Striated cream paper blocks */}
          <mesh geometry={assets.pageBlockGeo} position={[-0.112, 0.025, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.pageEdge} roughness={0.88} />
          </mesh>
          <mesh geometry={assets.pageBlockGeo} position={[0.112, 0.025, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={assets.pageEdge} roughness={0.88} />
          </mesh>
          {/* Curved printed UV open pages (subtle parchment attenuation so ink & Plate 42 read razor-crisp!) */}
          <mesh geometry={assets.pageGeoL} position={[-0.112, 0.04, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={pageMaps.left}
              color="#d4ccbc"
              roughness={0.95}
              metalness={0.0}
              envMapIntensity={0.08}
            />
          </mesh>
          <mesh geometry={assets.pageGeoR} position={[0.112, 0.04, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={pageMaps.right}
              color="#d4ccbc"
              roughness={0.95}
              metalness={0.0}
              envMapIntensity={0.08}
            />
          </mesh>
          {/* Crimson silk bookmark ribbon nestled cleanly along the spine gutter */}
          <mesh position={[0.002, 0.0365, 0.112]} rotation={[0.02, -0.06, 0]}>
            <boxGeometry args={[0.009, 0.002, 0.135]} />
            <meshStandardMaterial color="#610c0a" roughness={0.62} metalness={0.05} />
          </mesh>
        </group>

        {/* Second stacked closed navy clothbound book + gold spine bands */}
        <group position={[-0.49, 0.76, -1.32]} rotation={[0, -0.24, 0]}>
          <mesh position={[0, 0.004, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.008, 0.29]} />
            <meshStandardMaterial map={assets.clothNavy.map} roughness={0.86} />
          </mesh>
          <mesh position={[0.008, 0.029, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.204, 0.042, 0.274]} />
            <meshStandardMaterial map={assets.pageEdge} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.054, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.008, 0.29]} />
            <meshStandardMaterial map={assets.clothNavy.map} roughness={0.86} />
          </mesh>
          <mesh position={[-0.106, 0.029, 0]} castShadow>
            <boxGeometry args={[0.012, 0.058, 0.29]} />
            <meshStandardMaterial map={assets.clothNavy.map} roughness={0.84} />
          </mesh>
          {[-0.085, 0.085].map((gz) => (
            <mesh key={gz} position={[-0.108, 0.029, gz]}>
              <boxGeometry args={[0.014, 0.059, 0.011]} />
              <meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.92} />
            </mesh>
          ))}
        </group>

        {/* ---- ARTICULATED BRASS BANKER LAMP (HERO PRACTICAL + VOLUMETRIC CONE!) ---- */}
        <group position={[0.39, 0.76, -1.35]} rotation={[0, 0, lampSway]}>
          {/* Turned stepped base */}
          <mesh position={[0, 0.011, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.095, 0.1, 0.022, 36]} />
            <meshStandardMaterial
              map={assets.brass.map}
              bumpMap={assets.brass.bumpMap}
              bumpScale={0.006}
              roughnessMap={assets.brass.roughnessMap}
              roughness={0.28}
              metalness={0.94}
              envMapIntensity={1.35}
            />
          </mesh>
          <mesh position={[0, 0.027, 0]}>
            <cylinderGeometry args={[0.036, 0.068, 0.014, 28]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.26} metalness={0.94} />
          </mesh>
          {/* Vertical stem + pivot ball */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.0125, 0.0135, 0.34, 20]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.26} metalness={0.94} />
          </mesh>
          <mesh position={[0, 0.345, 0]}>
            <sphereGeometry args={[0.019, 20, 16]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.24} metalness={0.95} />
          </mesh>
          {/* Vector-aligned brass arm */}
          <mesh position={assets.armMid} quaternion={assets.armQuat} castShadow>
            <cylinderGeometry args={[0.0095, 0.0095, assets.armLen, 16]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.26} metalness={0.94} />
          </mesh>

          {/* Tilted hollow spun-brass shade + bulb + volumetric light cone! */}
          <group position={assets.shadePos} rotation={assets.shadeEuler}>
            <mesh geometry={assets.shadeGeo} castShadow receiveShadow>
              <meshStandardMaterial
                map={assets.brass.map}
                bumpMap={assets.brass.bumpMap}
                bumpScale={0.005}
                roughnessMap={assets.brass.roughnessMap}
                roughness={0.36}
                metalness={0.9}
                envMapIntensity={2.6}
              />
            </mesh>
            {/* Top brass socket cap */}
            <mesh position={[0, 0.108, 0]}>
              <cylinderGeometry args={[0.036, 0.038, 0.022, 24]} />
              <meshStandardMaterial map={assets.brass.map} roughness={0.28} metalness={0.93} />
            </mesh>
            {/* Warm glowing tungsten filament bulb inside hollow shade */}
            <mesh position={[0, 0.028, 0]}>
              <sphereGeometry args={[0.027, 20, 16]} />
              <meshBasicMaterial color="#ffe2a8" />
            </mesh>
            {/* Brass pull chain */}
            <mesh position={[0.045, -0.055, 0]}>
              <cylinderGeometry args={[0.002, 0.002, 0.11, 8]} />
              <meshStandardMaterial color="#b4863c" roughness={0.3} metalness={0.92} />
            </mesh>
            <mesh position={[0.045, -0.112, 0]}>
              <sphereGeometry args={[0.006, 12, 10]} />
              <meshStandardMaterial color="#b4863c" roughness={0.28} metalness={0.92} />
            </mesh>
            {/* Inner bulb warm fill */}
            <pointLight position={[0, 0.015, 0]} color="#ffbe68" intensity={0.85} distance={0.95} decay={2} />
            {/* Real soft-shadow warm key spotlight aimed cleanly without clipping Plate 42 */}
            <spotLight
              ref={spotRef}
              position={[0, 0.002, 0]}
              color="#ffc778"
              intensity={2.7}
              distance={3.0}
              angle={0.86}
              penumbra={0.68}
              decay={1.8}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0003}
              shadow-normalBias={0.012}
            />
            {/* GLSL volumetric golden tungsten beam cone */}
            <mesh position={[0, -0.225, 0]} material={assets.lampBeamMat}>
              <cylinderGeometry args={[0.105, 0.36, 0.45, 36, 1, true]} />
            </mesh>
          </group>
        </group>

        {/* Spotlight target anchored near book spine for balanced exposure on both pages */}
        <object3D ref={spotTargetRef} position={[-0.1, 0.78, -1.21]} />

        {/* ---- CHROME SURGICAL TRAY + AMBER PENICILLIN VIAL + COAXIAL SYRINGE ---- */}
        <group position={[0.34, 0.76, -1.09]} rotation={[0, 0.21, 0]}>
          {/* Chrome tray base + raised perimeter lips */}
          <mesh geometry={assets.trayBaseGeo} position={[0, 0.005, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color="#d4dde5"
              roughness={0.24}
              metalness={0.94}
              envMapIntensity={2.0}
            />
          </mesh>
          {[
            { pos: [0, 0.012, 0.075] as [number, number, number], sz: [0.242, 0.012, 0.006] as [number, number, number] },
            { pos: [0, 0.012, -0.075] as [number, number, number], sz: [0.242, 0.012, 0.006] as [number, number, number] },
            { pos: [0.118, 0.012, 0] as [number, number, number], sz: [0.006, 0.012, 0.156] as [number, number, number] },
            { pos: [-0.118, 0.012, 0] as [number, number, number], sz: [0.006, 0.012, 0.156] as [number, number, number] },
          ].map((lip, idx) => (
            <mesh key={idx} position={lip.pos} castShadow>
              <boxGeometry args={lip.sz} />
              <meshStandardMaterial color="#cfd7df" roughness={0.15} metalness={0.97} envMapIntensity={1.5} />
            </mesh>
          ))}

          {/* Amber glass penicillin vial + inner amber liquid + cork stopper */}
          <group position={[0.048, 0.01, -0.018]}>
            <mesh position={[0, 0.032, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.056, 24]} />
              <meshPhysicalMaterial
                color="#7a3206"
                roughness={0.16}
                transparent
                opacity={0.86}
                envMapIntensity={1.2}
              />
            </mesh>
            <mesh geometry={assets.vialGeo} castShadow>
              <meshPhysicalMaterial
                color="#c66418"
                roughness={0.07}
                metalness={0.02}
                transparent
                opacity={0.62}
                clearcoat={1.0}
                clearcoatRoughness={0.04}
                envMapIntensity={2.0}
              />
            </mesh>
            <mesh position={[0, 0.104, 0]} castShadow>
              <cylinderGeometry args={[0.012, 0.0105, 0.018, 18]} />
              <meshStandardMaterial color="#704825" roughness={0.9} />
            </mesh>
          </group>

          {/* Strictly coaxial vintage glass syringe tucked cleanly inside tray */}
          <group position={[-0.042, 0.021, -0.008]} rotation={[0, -0.44, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.0095, 0.0095, 0.096, 20]} />
              <meshPhysicalMaterial
                color="#d8ecf8"
                roughness={0.05}
                metalness={0.05}
                transparent
                opacity={0.56}
                clearcoat={1.0}
                envMapIntensity={2.2}
              />
            </mesh>
            {/* Subtle liquid inside barrel */}
            <mesh position={[0, 0, -0.008]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.007, 0.007, 0.048, 16]} />
              <meshPhysicalMaterial color="#a8c9de" transparent opacity={0.42} roughness={0.1} />
            </mesh>
            {/* Chrome collar, plunger shaft, thumb pad, needle hub */}
            <mesh position={[0, 0, 0.048]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0125, 0.0125, 0.005, 20]} />
              <meshStandardMaterial color="#ced6de" roughness={0.18} metalness={0.97} />
            </mesh>
            <mesh position={[0, 0, 0.059]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0036, 0.0036, 0.054, 14]} />
              <meshStandardMaterial color="#c4ccd4" roughness={0.2} metalness={0.96} />
            </mesh>
            <mesh position={[0, 0, 0.086]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0105, 0.0105, 0.004, 18]} />
              <meshStandardMaterial color="#cfd7df" roughness={0.16} metalness={0.97} />
            </mesh>
            <mesh position={[0, 0, -0.061]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.0028, 0.0045, 0.018, 12]} />
              <meshStandardMaterial color="#d0d8e0" roughness={0.16} metalness={0.97} />
            </mesh>
          </group>

          {/* Folded sterile gauze pad */}
          <mesh geometry={assets.gauzeGeo} position={[0.048, 0.018, 0.04]} rotation={[0, -0.14, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={assets.cottonCream.map}
              bumpMap={assets.cottonCream.bumpMap}
              bumpScale={0.006}
              color="#cfc8b8"
              roughness={0.94}
            />
          </mesh>
        </group>

        {/* Brass fountain pen with dark steel nib beside textbook */}
        <group position={[0.14, 0.766, -1.005]} rotation={[0, 0.96, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.0058, 0.0062, 0.132, 16]} />
            <meshStandardMaterial map={assets.brass.map} roughness={0.24} metalness={0.95} envMapIntensity={1.4} />
          </mesh>
          <mesh position={[0, 0, -0.075]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.0055, 0.02, 12]} />
            <meshStandardMaterial color="#2a2d32" roughness={0.3} metalness={0.9} />
          </mesh>
        </group>

        {/* 220 floating glowing dust motes drifting across the lamp shaft */}
        <points geometry={assets.dustGeo} material={assets.dustMat} />
      </group>
    </>
  );
};

export interface Cabin3DProofProps {
  withAudio?: boolean;
}

export const Cabin3DProof: React.FC<Cabin3DProofProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const [pageMaps, setPageMaps] = useState<LoadedPageMaps | null>(null);
  const [handle] = useState(() => delayRender("cabin3d-textures"));

  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    const load = (rel: string): Promise<THREE.Texture> =>
      new Promise((resolve, reject) => {
        loader.load(
          staticFile(rel),
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 8;
            tex.needsUpdate = true;
            resolve(tex);
          },
          undefined,
          reject,
        );
      });

    Promise.all([
      load("demara/cabin3d/textbook_left.png"),
      load("demara/cabin3d/textbook_right.png"),
      load("demara/cabin3d/clock_face.png"),
    ])
      .then(([left, right, clock]) => {
        if (!alive) {
          left.dispose();
          right.dispose();
          clock.dispose();
          return;
        }
        setPageMaps({ left, right, clock });
        continueRender(handle);
      })
      .catch((err) => {
        if (alive) cancelRender(err);
      });

    return () => {
      alive = false;
    };
  }, [handle]);

  // Subtle deterministic organic grain shift
  const grainX = (frame * 17) % 120;
  const grainY = (frame * 29) % 120;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b121a", overflow: "hidden" }}>
      {withAudio && <Audio src={staticFile("demara/cabin3d/audio_cabin_5s.wav")} />}

      {pageMaps && (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="soft"
          gl={{
            preserveDrawingBuffer: true,
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.94,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{ fov: 36, near: 0.08, far: 40 }}
        >
          <CabinSceneInner
            localFrame={frame}
            totalFrames={durationInFrames}
            fps={fps}
            pageMaps={pageMaps}
          />
        </ThreeCanvas>
      )}

      {/* Subtle cinema lens vignette (pure radial gradient — zero blend-seam issues!) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 48% 52%, rgba(0,0,0,0) 46%, rgba(4,8,13,0.44) 84%, rgba(2,5,9,0.72) 100%)",
        }}
      />

      {/* Ultra-light animated SVG film grain (no filter+multiply!) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.045,
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundPosition: `${grainX}px ${grainY}px`,
        }}
      />
    </AbsoluteFill>
  );
};
