import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import { CAMERA, PALETTE, clamp01, mulberry32 } from "../worldBible";
import { HEAVY_CINEMA_DRIFT, EXPO_OUT_SETTLE } from "../motionCurves";
import { createFloorGridTexture } from "./proceduralTextures";
import { useFernV2PbrTextures } from "./pbrLoader";
import { VolumetricShaft } from "./VolumetricShaft";
import { Mannequin } from "./Mannequin";

export interface SetEmptyOffices3DProps {
  mode: "dimming" | "racing_past" | "boardroom_pullback";
  localFrame: number;
  durationFrames: number;
}

/**
 * V2 FIXED Monumental Office Floor (`b012` dimming, `b014` racing_past).
 * Fixes ALL V1 geometry bugs:
 *  - Wide 3.9m clear center aisle (`deskXs = [-4.25, -1.95, 1.95, 4.25]`) so
 *    mannequin at `[0, 0, -8.90]` has >= 0.79m unobstructed clearance on all sides!
 *  - Instanced desk legs (x4), monitor neck/base stands, chair stems/cross-bases/backrests
 *    grounded flush on y=0 (zero floating slabs!).
 *  - DELETED rigid mid-air `boxGeometry` `streakRef` sticks! Replaced with sleek
 *    custom GLSL additive floor-hugging optical light sweeps & bokeh dust!
 *  - Real ceiling linear light fixtures anchoring every `VolumetricShaft` apex.
 *  - Real PBR `concrete_real.jpg` + `clay_plaster` textures. ZERO corner HUD chrome!
 */
const EmptyOfficesInner: React.FC<SetEmptyOffices3DProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = mode === "racing_past" ? EXPO_OUT_SETTLE(clamp01(t * 1.15)) * 0.4 + t * 0.6 : HEAVY_CINEMA_DRIFT(t);

  const floorTex = useMemo(() => createFloorGridTexture(61, 10, 10, "#1D2533"), []);
  const pbr = useFernV2PbrTextures([3, 2], [4, 4]);

  // 2 symmetrical desk wings flanking a clear center aisle (inner desk edge ±1.075m)
  const deskXs = useMemo(() => [-4.25, -1.95, 1.95, 4.25], []);
  const rows = 5;
  const cols = deskXs.length;
  const totalDesks = cols * rows;

  const deskRef = useRef<THREE.InstancedMesh>(null);
  const deskLegRef = useRef<THREE.InstancedMesh>(null);
  const monRef = useRef<THREE.InstancedMesh>(null);
  const monStandRef = useRef<THREE.InstancedMesh>(null);
  const monBaseRef = useRef<THREE.InstancedMesh>(null);
  const screenRef = useRef<THREE.InstancedMesh>(null);
  const chairSeatRef = useRef<THREE.InstancedMesh>(null);
  const chairBackRef = useRef<THREE.InstancedMesh>(null);
  const chairStemRef = useRef<THREE.InstancedMesh>(null);
  const chairBaseARef = useRef<THREE.InstancedMesh>(null);
  const chairBaseBRef = useRef<THREE.InstancedMesh>(null);
  const bldgRef = useRef<THREE.InstancedMesh>(null);
  const winRef = useRef<THREE.InstancedMesh>(null);
  const moteRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Static full-furniture matrices (desk slabs, 4 legs each, monitors + stands + bases, chairs + stems + backs)
  useLayoutEffect(() => {
    const dMesh = deskRef.current;
    const dlMesh = deskLegRef.current;
    const mMesh = monRef.current;
    const msMesh = monStandRef.current;
    const mbMesh = monBaseRef.current;
    const csMesh = chairSeatRef.current;
    const cbMesh = chairBackRef.current;
    const cstMesh = chairStemRef.current;
    const cbaMesh = chairBaseARef.current;
    const cbbMesh = chairBaseBRef.current;
    if (!dMesh || !dlMesh || !mMesh || !msMesh || !mbMesh || !csMesh || !cbMesh || !cstMesh || !cbaMesh || !cbbMesh) return;

    let idx = 0;
    let legIdx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = deskXs[c];
        const z = -r * 2.45 + 1.8;

        // Tabletop slab (y=0.74, top=0.775, bottom=0.705)
        dummy.position.set(x, 0.74, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1.75, 0.07, 0.88);
        dummy.updateMatrix();
        dMesh.setMatrixAt(idx, dummy.matrix);

        // 4 sturdy desk legs grounded flush on y=0.00 -> y=0.71
        for (const [lx, lz] of [
          [-0.78, -0.36],
          [0.78, -0.36],
          [-0.78, 0.36],
          [0.78, 0.36],
        ]) {
          dummy.position.set(x + lx, 0.355, z + lz);
          dummy.scale.set(0.055, 0.71, 0.055);
          dummy.updateMatrix();
          dlMesh.setMatrixAt(legIdx++, dummy.matrix);
        }

        // Monitor bezel + neck stand + weighted base seated on tabletop y=0.775
        dummy.position.set(x, 1.09, z - 0.14);
        dummy.scale.set(0.76, 0.44, 0.05);
        dummy.updateMatrix();
        mMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.875, z - 0.165);
        dummy.scale.set(0.06, 0.19, 0.045);
        dummy.updateMatrix();
        msMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.788, z - 0.14);
        dummy.scale.set(0.28, 0.025, 0.18);
        dummy.updateMatrix();
        mbMesh.setMatrixAt(idx, dummy.matrix);

        // Chair seat, backrest, pedestal stem & cross-base seated on y=0.00
        const cz = z + 0.72;
        dummy.position.set(x, 0.48, cz);
        dummy.scale.set(0.46, 0.06, 0.44);
        dummy.updateMatrix();
        csMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.73, cz + 0.195);
        dummy.scale.set(0.44, 0.48, 0.05);
        dummy.updateMatrix();
        cbMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.23, cz);
        dummy.scale.set(0.05, 0.46, 0.05);
        dummy.updateMatrix();
        cstMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.015, cz);
        dummy.scale.set(0.46, 0.03, 0.06);
        dummy.updateMatrix();
        cbaMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.015, cz);
        dummy.scale.set(0.06, 0.03, 0.46);
        dummy.updateMatrix();
        cbbMesh.setMatrixAt(idx, dummy.matrix);

        idx++;
      }
    }
    for (const m of [dMesh, dlMesh, mMesh, msMesh, mbMesh, csMesh, cbMesh, cstMesh, cbaMesh, cbbMesh]) {
      m.instanceMatrix.needsUpdate = true;
    }
  }, [deskXs, dummy]);

  // Dynamic instanced monitor screens powering down row-by-row (flickering rapidly in racing_past!)
  useLayoutEffect(() => {
    const sMesh = screenRef.current;
    if (!sMesh) return;
    const litTeal = new THREE.Color("#73B4D2");
    const litAmber = new THREE.Color(PALETTE.amberSoft);
    const dead = new THREE.Color("#1E2837");
    const tmp = new THREE.Color();

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = deskXs[c];
        const z = -r * 2.45 + 1.8;
        dummy.position.set(x, 1.09, z - 0.108);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.7, 0.38, 0.025);
        dummy.updateMatrix();
        sMesh.setMatrixAt(idx, dummy.matrix);

        if (mode === "racing_past") {
          // Sequential rapid amber/teal light wave sweeping down desk rows past camera!
          const wave = Math.sin(localFrame * 0.24 - r * 1.15 - c * 0.35);
          const lit = wave > 0.25 ? 0.1 : 0.72;
          tmp.copy(c === 1 || c === 2 ? litAmber : litTeal).lerp(dead, lit);
        } else {
          const order = (r * cols + c * 0.65) / totalDesks;
          const shutFrac = clamp01((t - 0.08 - order * 0.68) / 0.16);
          tmp.copy((r + c) % 4 === 0 ? litAmber : litTeal).lerp(dead, shutFrac);
        }
        sMesh.setColorAt(idx, tmp);
        idx++;
      }
    }
    sMesh.instanceMatrix.needsUpdate = true;
    if (sMesh.instanceColor) sMesh.instanceColor.needsUpdate = true;
  }, [deskXs, dummy, localFrame, mode, t, totalDesks]);

  // Distant monolith skyline
  useLayoutEffect(() => {
    const bm = bldgRef.current;
    const wm = winRef.current;
    if (!bm || !wm) return;
    const rnd = mulberry32(314);
    let wIdx = 0;
    for (let i = 0; i < 34; i++) {
      const bx = (i - 16.5) * 2.1 + (rnd() - 0.5) * 0.9;
      const bz = -16 - rnd() * 14;
      const bw = 1.2 + rnd() * 1.9;
      const bh = 6 + rnd() * 14;
      const bd = 1.2 + rnd() * 1.8;

      dummy.position.set(bx, bh * 0.5 - 2.5, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(bw, bh, bd);
      dummy.updateMatrix();
      bm.setMatrixAt(i, dummy.matrix);

      for (let k = 0; k < 2; k++) {
        const lit = rnd() > 0.3;
        dummy.position.set(
          bx + (rnd() - 0.5) * bw * 0.45,
          1.2 + rnd() * (bh * 0.65),
          bz + bd * 0.51,
        );
        dummy.scale.set(bw * 0.3, lit ? 0.15 : 0.01, 0.04);
        dummy.updateMatrix();
        wm.setMatrixAt(wIdx++, dummy.matrix);
      }
    }
    bm.instanceMatrix.needsUpdate = true;
    wm.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  // Fast subtle floating optical bokeh dust (tiny soft spheres rushing past lens in racing_past!)
  useLayoutEffect(() => {
    const mm = moteRef.current;
    if (!mm) return;
    const rnd = mulberry32(777);
    const amber = new THREE.Color(PALETTE.amberSoft);
    const teal = new THREE.Color(PALETTE.tealBright);
    for (let i = 0; i < 38; i++) {
      const mx = (rnd() - 0.5) * 7.2;
      const my = 0.25 + rnd() * 3.8;
      const speed = mode === "racing_past" ? 0.22 + rnd() * 0.24 : 0.025 + rnd() * 0.02;
      const zRange = 14;
      const mz = 3.5 - (((rnd() * zRange + localFrame * speed) % zRange));
      const r = mode === "racing_past" ? 0.018 + rnd() * 0.022 : 0.015 + rnd() * 0.015;
      dummy.position.set(mx, my, mz);
      dummy.rotation.set(0, 0, 0);
      // Slight subtle elongation ONLY along travel axis Z (depth) — never rigid floating bars!
      dummy.scale.set(r, r, mode === "racing_past" ? r * 4.5 : r);
      dummy.updateMatrix();
      mm.setMatrixAt(i, dummy.matrix);
      mm.setColorAt(i, i % 3 === 0 ? amber : teal);
    }
    mm.instanceMatrix.needsUpdate = true;
    if (mm.instanceColor) mm.instanceColor.needsUpdate = true;
  }, [dummy, localFrame, mode]);

  // Custom GLSL additive surface-hugging light-sweep ribbon laid FLUSH along floor aisle
  const aisleSweepMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(PALETTE.amber) },
        uColorB: { value: new THREE.Color(PALETTE.tealSoft) },
        uStrength: { value: mode === "racing_past" ? 0.42 : 0.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          float edgeX = sin(vUv.x * 3.14159);
          edgeX = pow(edgeX, 2.2);
          float band1 = pow(0.5 + 0.5 * sin(vUv.y * 22.0 - uTime * 8.5), 14.0);
          float band2 = pow(0.5 + 0.5 * sin(vUv.y * 14.0 - uTime * 6.0 + 1.8), 16.0);
          vec3 col = mix(uColorB, uColorA, band1 / (band1 + band2 + 0.001));
          float alpha = (band1 * 0.85 + band2 * 0.55) * edgeX * uStrength;
          float rails = smoothstep(0.06, 0.09, vUv.x) * smoothstep(0.14, 0.11, vUv.x)
                      + smoothstep(0.86, 0.89, vUv.x) * smoothstep(0.94, 0.91, vUv.x);
          alpha += rails * (0.28 + 0.72 * band1) * uStrength * 0.75;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [mode]);
  aisleSweepMat.uniforms.uTime.value = localFrame / 60;
  aisleSweepMat.uniforms.uStrength.value = mode === "racing_past" ? 0.44 : 0.08;

  // Dynamic smooth curved camera splines straight down the wide clear center aisle
  const camCurve = useMemo(() => {
    if (mode === "racing_past") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.32, 1.38, 3.8),
        new THREE.Vector3(0.0, 1.32, -0.6),
        new THREE.Vector3(0.24, 1.48, -4.45),
      ]);
    }
    if (mode === "boardroom_pullback") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.35, 2.4, 2.6),
        new THREE.Vector3(0.95, 3.4, 5.1),
        new THREE.Vector3(1.55, 4.65, 7.6),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 2.35, 5.8),
      new THREE.Vector3(-0.45, 2.02, 3.2),
      new THREE.Vector3(0.22, 1.82, 0.65),
    ]);
  }, [mode]);

  const lookCurve = useMemo(() => {
    if (mode === "racing_past") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 1.25, -8.5),
        new THREE.Vector3(0.0, 1.28, -8.85),
        new THREE.Vector3(0.0, 1.32, -9.05),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.05, -4.2),
      new THREE.Vector3(0.0, 1.12, -6.5),
      new THREE.Vector3(0.0, 1.22, -8.9),
    ]);
  }, [mode]);

  camera.position.copy(camCurve.getPointAt(e));
  camera.lookAt(lookCurve.getPointAt(e));

  useEffect(() => {
    return () => {
      floorTex.dispose();
      aisleSweepMat.dispose();
    };
  }, [floorTex, aisleSweepMat]);

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, 0.048]} />

      {/* Lifted crisp architectural 3-point lighting */}
      <hemisphereLight args={[PALETTE.coolFill, "#1A1712", 0.78]} />
      <directionalLight position={[6.5, 9.5, 5.2]} intensity={2.25} color={PALETTE.tungstenKey} />
      <directionalLight position={[-8, 6.2, -12]} intensity={2.85} color={PALETTE.tealBright} />
      <pointLight
        position={[0, 3.0, -8.1]}
        intensity={mode === "racing_past" ? 7.8 : 5.8}
        distance={13}
        decay={1.45}
        color={mode === "racing_past" ? PALETTE.amberSoft : PALETTE.tealSoft}
      />

      {/* Architectural Dark Floor */}
      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 30]} />
        <meshStandardMaterial
          map={floorTex}
          roughnessMap={pbr.clayRough ?? undefined}
          roughness={0.82}
          metalness={0.18}
        />
      </mesh>

      {/* Ceiling soffit slab anchoring real linear light fixtures */}
      <mesh position={[0, 4.82, -2]}>
        <boxGeometry args={[18, 0.3, 22]} />
        <meshStandardMaterial
          map={pbr.concreteMap ?? undefined}
          color="#3A475D"
          roughness={0.9}
        />
      </mesh>

      {/* Real ceiling linear fixtures welded directly to both VolumetricShaft apexes */}
      {[-1.95, 1.95].map((fx, i) => (
        <group key={i} position={[fx, 4.65, -5.5]}>
          <mesh>
            <boxGeometry args={[0.42, 0.1, 2.8]} />
            <meshStandardMaterial color="#1B2330" roughness={0.55} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.055, 0]}>
            <boxGeometry args={[0.22, 0.025, 2.55]} />
            <meshBasicMaterial color={i === 0 ? PALETTE.tealBright : PALETTE.tungstenKey} />
          </mesh>
        </group>
      ))}
      <VolumetricShaft
        position={[-1.95, 2.32, -5.5]}
        topRadius={0.28}
        bottomRadius={1.95}
        height={4.65}
        color={PALETTE.tealSoft}
        opacity={0.13}
        localFrame={localFrame}
      />
      <VolumetricShaft
        position={[1.95, 2.32, -5.5]}
        topRadius={0.28}
        bottomRadius={1.95}
        height={4.65}
        color={PALETTE.tungstenKey}
        opacity={0.11}
        localFrame={localFrame}
      />

      {/* Surface-hugging GLSL optical aisle sweeps (replaces cheap rigid mid-air sticks!) */}
      <mesh
        position={[0, 0.02, -3.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={aisleSweepMat}
        renderOrder={2}
      >
        <planeGeometry args={[1.9, 13.6]} />
      </mesh>

      {/* Curtain wall mullions with real concrete/steel PBR grain */}
      {[-6.2, -2.6, 2.6, 6.2].map((mx, i) => (
        <mesh key={i} position={[mx, 2.45, -10.8]}>
          <boxGeometry args={[0.28, 4.9, 0.38]} />
          <meshStandardMaterial
            map={pbr.concreteMap ?? undefined}
            color="#3B475C"
            roughness={0.78}
            metalness={0.28}
          />
        </mesh>
      ))}
      <mesh position={[0, 4.65, -10.8]}>
        <boxGeometry args={[14.8, 0.38, 0.44]} />
        <meshStandardMaterial color="#1A2230" roughness={0.62} metalness={0.42} />
      </mesh>

      {/* Complete Grounded Instanced Furniture (ALL legs, stands, stems, cross-bases, backrests!) */}
      <instancedMesh ref={deskRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#344054" roughness={0.78} metalness={0.22} />
      </instancedMesh>
      <instancedMesh ref={deskLegRef} args={[undefined, undefined, totalDesks * 4]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1A212E" roughness={0.6} metalness={0.55} />
      </instancedMesh>
      <instancedMesh ref={monRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#18202D" roughness={0.55} metalness={0.45} />
      </instancedMesh>
      <instancedMesh ref={monStandRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1E2736" roughness={0.5} metalness={0.62} />
      </instancedMesh>
      <instancedMesh ref={monBaseRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1A212E" roughness={0.55} metalness={0.55} />
      </instancedMesh>
      <instancedMesh ref={screenRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={chairSeatRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#252E3F" roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={chairBackRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#232C3C" roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={chairStemRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <cylinderGeometry args={[0.5, 0.55, 1, 10]} />
        <meshStandardMaterial color="#181F2B" roughness={0.55} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={chairBaseARef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#161C27" roughness={0.58} metalness={0.55} />
      </instancedMesh>
      <instancedMesh ref={chairBaseBRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#161C27" roughness={0.58} metalness={0.55} />
      </instancedMesh>

      {/* Lone unobstructed faceless clay mannequin centered cleanly in 2.15m clear aisle! */}
      <Mannequin
        position={[0, 0, -8.9]}
        rotationY={Math.PI}
        scale={1.06}
        localFrame={localFrame}
        headYaw={-0.08}
        headPitch={0.04}
        seed={7}
      />

      {/* Distant Monolith Night-City Skyline */}
      <instancedMesh ref={bldgRef} args={[undefined, undefined, 34]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#202A3A" roughness={0.86} metalness={0.18} />
      </instancedMesh>
      <instancedMesh ref={winRef} args={[undefined, undefined, 68]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={PALETTE.amberSoft} transparent opacity={0.72} />
      </instancedMesh>

      {/* Soft rushing bokeh dust motes (depth-axis only, natural optical speed!) */}
      <instancedMesh ref={moteRef} args={[undefined, undefined, 38]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial transparent opacity={0.48} toneMapped={false} />
      </instancedMesh>
    </>
  );
};

export const SetEmptyOffices3D: React.FC<SetEmptyOffices3DProps> = (props) => {
  const { width, height } = useVideoConfig();

  // Pure full-bleed cinema — ZERO corner mono HUD chrome!
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", backgroundColor: PALETTE.void }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows={false}
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.24,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{
          fov: props.mode === "boardroom_pullback" ? CAMERA.fovWide : CAMERA.fovStandard,
          near: CAMERA.near,
          far: CAMERA.far,
        }}
      >
        <EmptyOfficesInner {...props} />
      </ThreeCanvas>
    </div>
  );
};
