import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import {
  CAMERA,
  FONT_MONO,
  PALETTE,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  mulberry32,
} from "../worldBible";
import { createFloorGridTexture } from "./proceduralTextures";
import { VolumetricShaft } from "./VolumetricShaft";
import { Mannequin } from "./Mannequin";

export interface SetEmptyOffices3DProps {
  mode: "dimming" | "racing_past" | "boardroom_pullback";
  localFrame: number;
  durationFrames: number;
}

const EmptyOfficesInner: React.FC<SetEmptyOffices3DProps> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const { camera } = useThree();
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const e = easeInOutCubic(t);

  const floorTex = useMemo(() => createFloorGridTexture(61, 8, 8), []);

  // Instanced desks, monitors, chairs (dimming row-by-row!)
  const cols = 4;
  const rows = 5;
  const totalDesks = cols * rows;

  const deskRef = useRef<THREE.InstancedMesh>(null);
  const monRef = useRef<THREE.InstancedMesh>(null);
  const screenRef = useRef<THREE.InstancedMesh>(null);
  const chairRef = useRef<THREE.InstancedMesh>(null);
  const bldgRef = useRef<THREE.InstancedMesh>(null);
  const winRef = useRef<THREE.InstancedMesh>(null);
  const streakRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Static desk / monitor / chair matrices (useLayoutEffect ensures frame-0 readiness on swangle!)
  useLayoutEffect(() => {
    const dMesh = deskRef.current;
    const mMesh = monRef.current;
    const cMesh = chairRef.current;
    if (!dMesh || !mMesh || !cMesh) return;
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 2.55;
        const z = -r * 2.45 + 1.8;

        dummy.position.set(x, 0.74, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1.75, 0.08, 0.88);
        dummy.updateMatrix();
        dMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 1.08, z - 0.14);
        dummy.scale.set(0.76, 0.44, 0.05);
        dummy.updateMatrix();
        mMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 0.48, z + 0.72);
        dummy.scale.set(0.46, 0.08, 0.44);
        dummy.updateMatrix();
        cMesh.setMatrixAt(idx, dummy.matrix);

        idx++;
      }
    }
    dMesh.instanceMatrix.needsUpdate = true;
    mMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  // Dynamic instanced monitor screens powering down row-by-row deterministically
  useLayoutEffect(() => {
    const sMesh = screenRef.current;
    if (!sMesh) return;
    const litTeal = new THREE.Color("#6DA8C4");
    const litAmber = new THREE.Color(PALETTE.amberSoft);
    const dead = new THREE.Color("#1A2230");
    const tmp = new THREE.Color();

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 2.55;
        const z = -r * 2.45 + 1.8;
        dummy.position.set(x, 1.08, z - 0.105);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.70, 0.38, 0.025);
        dummy.updateMatrix();
        sMesh.setMatrixAt(idx, dummy.matrix);

        // Sweep shutdown wave from front row toward back row
        const order = (r * cols + c * 0.7) / totalDesks;
        const shutFrac = mode === "dimming" ? clamp01((t - 0.08 - order * 0.68) / 0.14) : 0.78;
        const srcColor = (r + c) % 4 === 0 ? litAmber : litTeal;
        tmp.copy(srcColor).lerp(dead, shutFrac);
        sMesh.setColorAt(idx, tmp);
        idx++;
      }
    }
    sMesh.instanceMatrix.needsUpdate = true;
    if (sMesh.instanceColor) sMesh.instanceColor.needsUpdate = true;
  }, [dummy, mode, t, totalDesks]);

  // Distant monolith city skyline (single InstancedMesh + sparse warm window strips)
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

      // Add 2 tiny lit warm window ribbons per building
      for (let k = 0; k < 2; k++) {
        const lit = rnd() > 0.35;
        dummy.position.set(
          bx + (rnd() - 0.5) * bw * 0.45,
          1.2 + rnd() * (bh * 0.65),
          bz + bd * 0.51,
        );
        dummy.scale.set(bw * 0.28, lit ? 0.14 : 0.01, 0.04);
        dummy.updateMatrix();
        wm.setMatrixAt(wIdx++, dummy.matrix);
      }
    }
    bm.instanceMatrix.needsUpdate = true;
    wm.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  // Racing light-streak pulses past the lone clay mannequin ("racing_past" mode)
  useLayoutEffect(() => {
    const sm = streakRef.current;
    if (!sm) return;
    const rnd = mulberry32(909);
    const amber = new THREE.Color(PALETTE.amberSoft);
    const teal = new THREE.Color(PALETTE.tealSoft);
    for (let i = 0; i < 28; i++) {
      const active = mode === "racing_past";
      const laneZ = -2.2 - (i % 7) * 1.05 + (rnd() - 0.5) * 0.35;
      const laneY = 0.65 + (i % 5) * 0.52 + (rnd() - 0.5) * 0.18;
      const speed = 0.55 + rnd() * 0.9;
      const xPos = -10 + (((localFrame * speed * 0.34 + rnd() * 22) % 22));
      const len = 1.9 + rnd() * 3.8;
      dummy.position.set(xPos, laneY, laneZ);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(active ? len : 0.001, active ? 0.055 : 0.001, active ? 0.055 : 0.001);
      dummy.updateMatrix();
      sm.setMatrixAt(i, dummy.matrix);
      sm.setColorAt(i, i % 2 === 0 ? amber : teal);
    }
    sm.instanceMatrix.needsUpdate = true;
    if (sm.instanceColor) sm.instanceColor.needsUpdate = true;
  }, [dummy, localFrame, mode]);

  // Camera splines
  const camCurve = useMemo(() => {
    if (mode === "racing_past") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.85, 1.55, 2.2),
        new THREE.Vector3(-0.95, 1.48, 0.4),
        new THREE.Vector3(0.05, 1.42, -1.65),
      ]);
    }
    if (mode === "boardroom_pullback") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.4, 2.55, 2.8),
        new THREE.Vector3(1.15, 3.65, 5.2),
        new THREE.Vector3(1.85, 4.95, 7.8),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, 2.55, 5.4),
      new THREE.Vector3(-1.3, 2.35, 3.6),
      new THREE.Vector3(0.15, 2.08, 1.9),
    ]);
  }, [mode]);

  const lookCurve = useMemo(() => {
    if (mode === "racing_past") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.9, 1.25, -7.2),
        new THREE.Vector3(1.15, 1.22, -7.65),
        new THREE.Vector3(1.25, 1.18, -7.85),
      ]);
    }
    if (mode === "boardroom_pullback") {
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.5, -5.5),
        new THREE.Vector3(0, 2.0, -9.5),
        new THREE.Vector3(0, 2.8, -14.5),
      ]);
    }
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.2, 0.9, -2.5),
      new THREE.Vector3(0.1, 0.95, -4.2),
      new THREE.Vector3(0, 1.0, -6.2),
    ]);
  }, [mode]);

  camera.position.copy(camCurve.getPointAt(e));
  camera.lookAt(lookCurve.getPointAt(e));

  useEffect(() => () => floorTex.dispose(), [floorTex]);

  return (
    <>
      <color attach="background" args={[PALETTE.void]} />
      <fogExp2 attach="fog" args={[PALETTE.void, mode === "boardroom_pullback" ? 0.036 : 0.058]} />

      <hemisphereLight args={[PALETTE.coolFill, "#12100E", 0.52]} />
      <directionalLight position={[6.5, 9.5, 5]} intensity={1.95} color={PALETTE.tungstenKey} />
      <directionalLight position={[-8, 6, -12]} intensity={2.4} color={PALETTE.tealRim} />
      <pointLight position={[0, 3.2, -5.5]} intensity={4.8} distance={14} decay={1.5} color={PALETTE.tealSoft} />

      {/* Architectural Dark Floor */}
      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 28]} />
        <meshStandardMaterial map={floorTex} roughness={0.86} metalness={0.14} />
      </mesh>

      {/* Curtain wall structural mullions framing distant city */}
      {[-6.2, -2.1, 2.1, 6.2].map((mx, i) => (
        <mesh key={i} position={[mx, 3.4, -10.8]}>
          <boxGeometry args={[0.24, 6.8, 0.35]} />
          <meshStandardMaterial color="#121721" roughness={0.62} metalness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 6.5, -10.8]}>
        <boxGeometry args={[14, 0.36, 0.4]} />
        <meshStandardMaterial color="#121721" roughness={0.62} metalness={0.45} />
      </mesh>

      {/* Instanced Empty Office Grid (frustumCulled={false} prevents origin culling on swangle!) */}
      <instancedMesh ref={deskRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#303A4A" roughness={0.82} metalness={0.18} />
      </instancedMesh>
      <instancedMesh ref={monRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#18202D" roughness={0.55} metalness={0.45} />
      </instancedMesh>
      <instancedMesh ref={screenRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={chairRef} args={[undefined, undefined, totalDesks]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#212938" roughness={0.86} />
      </instancedMesh>

      {/* One lone standing faceless mannequin near the back window */}
      <Mannequin
        position={[1.25, 0, -7.85]}
        rotationY={Math.PI}
        scale={1.04}
        localFrame={localFrame}
        headYaw={-0.12}
        headPitch={0.05}
        seed={7}
      />

      {/* Distant Monolith Night-City Skyline */}
      <instancedMesh ref={bldgRef} args={[undefined, undefined, 34]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1C2533" roughness={0.86} metalness={0.16} />
      </instancedMesh>
      <instancedMesh ref={winRef} args={[undefined, undefined, 68]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={PALETTE.amberSoft} transparent opacity={0.68} />
      </instancedMesh>

      {/* High-speed light streaks sweeping past frozen mannequin ("racing_past") */}
      <instancedMesh ref={streakRef} args={[undefined, undefined, 28]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial transparent opacity={0.88} toneMapped={false} />
      </instancedMesh>

      {/* Subtle volumetric light shafts slanting through curtain wall */}
      <VolumetricShaft
        position={[-1.4, 3.1, -6.2]}
        rotation={[0.35, 0, -0.18]}
        topRadius={0.45}
        bottomRadius={2.6}
        height={6.6}
        color={PALETTE.tealSoft}
        opacity={0.11}
        localFrame={localFrame}
      />
      <VolumetricShaft
        position={[2.1, 3.1, -5.8]}
        rotation={[0.32, 0, 0.14]}
        topRadius={0.4}
        bottomRadius={2.3}
        height={6.2}
        color={PALETTE.tungstenKey}
        opacity={0.09}
        localFrame={localFrame}
      />
    </>
  );
};

export const SetEmptyOffices3D: React.FC<SetEmptyOffices3DProps> = (props) => {
  const { width, height } = useVideoConfig();
  const labelOp = easeOutCubic(clamp01((props.localFrame - 12) / 16));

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
          toneMappingExposure: 1.12,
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

      <div
        style={{
          position: "absolute",
          top: 84,
          left: 92,
          opacity: labelOp * 0.88,
          display: "flex",
          alignItems: "center",
          gap: 12,
          pointerEvents: "none",
        }}
      >
        <div style={{ width: 22, height: 2, backgroundColor: PALETTE.amber }} />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: "0.18em",
            color: PALETTE.paperInk,
            textShadow: "0 2px 10px rgba(0,0,0,0.92)",
          }}
        >
          {props.mode === "boardroom_pullback"
            ? "GLOBAL HORIZON · 2027"
            : props.mode === "racing_past"
              ? "VELOCITY DELTA · EXPONENTIAL"
              : "FLOOR 14 · VACANT"}
        </span>
      </div>
    </div>
  );
};
