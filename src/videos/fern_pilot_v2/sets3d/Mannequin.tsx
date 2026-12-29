import React from "react";
import { PALETTE } from "../worldBible";
import { ContactAODecal } from "./VolumetricShaft";

export interface MannequinProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  seated?: boolean;
  localFrame: number;
  headYaw?: number;
  headPitch?: number;
  armRaise?: number;
  seed?: number;
  coatColor?: string;
}

/**
 * V2 FIXED articulated faceless matte-clay mannequin.
 * Tucks shoulder pivots cleanly to ±0.205 with spherical deltoid caps (r=0.068)
 * eliminating the V1 close-up shoulder gap, plus natural idle breathing & glance.
 */
export const Mannequin: React.FC<MannequinProps> = ({
  position,
  rotationY = 0,
  scale = 1,
  seated = false,
  localFrame,
  headYaw = 0,
  headPitch = 0.04,
  armRaise = 0,
  seed = 0,
  coatColor = PALETTE.coatDark,
}) => {
  const breathe = Math.sin(localFrame * 0.05 + seed * 2.1) * 0.014;
  const microTurn = Math.sin(localFrame * 0.032 + seed * 3.7) * 0.055;
  const hipY = seated ? 0.56 : 0.84;
  const torsoOffsetY = hipY + 0.34 + breathe;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      <ContactAODecal
        position={[0, 0, 0]}
        scaleX={seated ? 0.95 : 0.88}
        scaleZ={seated ? 0.95 : 0.84}
        strength={0.82}
      />

      {seated ? (
        <>
          <mesh position={[-0.11, 0.52, 0.2]} rotation={[Math.PI * 0.5, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 6, 12]} />
            <meshStandardMaterial color="#161C26" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[0.11, 0.52, 0.2]} rotation={[Math.PI * 0.5, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 6, 12]} />
            <meshStandardMaterial color="#161C26" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[-0.11, 0.26, 0.38]}>
            <capsuleGeometry args={[0.062, 0.34, 6, 12]} />
            <meshStandardMaterial color="#121720" roughness={0.88} metalness={0.05} />
          </mesh>
          <mesh position={[0.11, 0.26, 0.38]}>
            <capsuleGeometry args={[0.062, 0.34, 6, 12]} />
            <meshStandardMaterial color="#121720" roughness={0.88} metalness={0.05} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.105, 0.46, 0]}>
            <capsuleGeometry args={[0.075, 0.68, 6, 12]} />
            <meshStandardMaterial color="#161C26" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[0.105, 0.46, 0]}>
            <capsuleGeometry args={[0.075, 0.68, 6, 12]} />
            <meshStandardMaterial color="#161C26" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[-0.105, 0.045, 0.06]}>
            <boxGeometry args={[0.11, 0.08, 0.22]} />
            <meshStandardMaterial color="#10141C" roughness={0.78} metalness={0.14} />
          </mesh>
          <mesh position={[0.105, 0.045, 0.06]}>
            <boxGeometry args={[0.11, 0.08, 0.22]} />
            <meshStandardMaterial color="#10141C" roughness={0.78} metalness={0.14} />
          </mesh>
        </>
      )}

      {/* Tailored pelvis / lower coat hem sealing legs seamlessly into torso (ZERO waist gap!) */}
      {!seated && (
        <mesh position={[0, 0.84, 0]}>
          <cylinderGeometry args={[0.168, 0.195, 0.34, 18]} />
          <meshStandardMaterial color={coatColor} roughness={0.85} metalness={0.05} />
        </mesh>
      )}
      {!seated && (
        <mesh position={[0, 0.96, 0]} scale={[1.02, 0.72, 0.88]}>
          <sphereGeometry args={[0.165, 16, 12]} />
          <meshStandardMaterial color={coatColor} roughness={0.85} metalness={0.05} />
        </mesh>
      )}

      {/* Tailored matte coat torso */}
      <mesh position={[0, torsoOffsetY, 0]}>
        <cylinderGeometry args={[0.205, 0.17, 0.58, 18]} />
        <meshStandardMaterial color={coatColor} roughness={0.84} metalness={0.06} />
      </mesh>
      <mesh position={[0, torsoOffsetY + 0.25, 0]} scale={[1.08, 0.54, 0.78]}>
        <sphereGeometry args={[0.215, 18, 12]} />
        <meshStandardMaterial color={coatColor} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Collar catching rim light */}
      <mesh position={[0, torsoOffsetY + 0.305, 0.05]}>
        <cylinderGeometry args={[0.072, 0.082, 0.07, 12]} />
        <meshStandardMaterial color={PALETTE.clayDark} roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Left arm — tucked cleanly at ±0.205 with spherical deltoid cap */}
      <group
        position={[-0.205, torsoOffsetY + 0.22, 0]}
        rotation={[-armRaise * 1.15 - (seated ? 0.55 : 0.05), 0, 0.07]}
      >
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshStandardMaterial color={coatColor} roughness={0.84} metalness={0.06} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <capsuleGeometry args={[0.056, 0.35, 6, 10]} />
          <meshStandardMaterial color={coatColor} roughness={0.85} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.44, 0.01]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color={PALETTE.clay} roughness={0.84} metalness={0.03} />
        </mesh>
      </group>

      {/* Right arm — tucked cleanly at +0.205 with spherical deltoid cap */}
      <group
        position={[0.205, torsoOffsetY + 0.22, 0]}
        rotation={[-armRaise * 1.25 - (seated ? 0.58 : 0.06), 0, -0.07]}
      >
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshStandardMaterial color={coatColor} roughness={0.84} metalness={0.06} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <capsuleGeometry args={[0.056, 0.35, 6, 10]} />
          <meshStandardMaterial color={coatColor} roughness={0.85} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.44, 0.01]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color={PALETTE.clay} roughness={0.84} metalness={0.03} />
        </mesh>
      </group>

      {/* Neck + faceless matte-clay egg head */}
      <group position={[0, torsoOffsetY + 0.35, 0]} rotation={[headPitch, headYaw + microTurn, 0]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.056, 0.062, 0.11, 12]} />
          <meshStandardMaterial color={PALETTE.clay} roughness={0.86} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0.19, 0.01]} scale={[0.92, 1.14, 0.98]}>
          <sphereGeometry args={[0.125, 20, 16]} />
          <meshStandardMaterial color={PALETTE.clayLight} roughness={0.84} metalness={0.02} />
        </mesh>
      </group>
    </group>
  );
};
