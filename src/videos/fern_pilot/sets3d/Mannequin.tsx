import React from "react";
import { PALETTE } from "../worldBible";
import { ContactAODecal } from "./VolumetricShaft";

export interface MannequinProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  /** Seated posture lowers torso & bends thighs forward */
  seated?: boolean;
  /** Subtle deterministic animation phase (frame count) */
  localFrame: number;
  /** Head yaw angle in radians looking toward focal prop */
  headYaw?: number;
  /** Head pitch angle in radians (negative looks slightly up, positive slightly down) */
  headPitch?: number;
  /** Optional slight arm raise (0 = relaxed at sides, 1 = reaching toward console/switch) */
  armRaise?: number;
  /** Distinct phase offset so two mannequins never breathe identically */
  seed?: number;
  /** Coat hex override (kept muted within Cold Case Silicon world) */
  coatColor?: string;
}

/**
 * Faceless articulated matte-clay mannequin silhouette (authentic Fern / Hoog DNA).
 * Smooth warm-gray clay head & hands (#B9B4AA) paired with dark tailored matte coat
 * (#1B202A) — zero facial features, zero uncanny valley, zero glossy plastic highlights.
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
  const breathe = Math.sin(localFrame * 0.045 + seed * 2.1) * 0.012;
  const microTurn = Math.sin(localFrame * 0.025 + seed * 3.7) * 0.035;
  const hipY = seated ? 0.56 : 0.94;
  const torsoOffsetY = hipY + 0.34 + breathe;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Ground contact AO shadow */}
      <ContactAODecal position={[0, 0, 0]} scaleX={seated ? 0.95 : 0.85} scaleZ={seated ? 0.95 : 0.8} strength={0.78} />

      {/* Legs */}
      {seated ? (
        <>
          <mesh position={[-0.11, 0.52, 0.2]} rotation={[Math.PI * 0.5, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 6, 12]} />
            <meshStandardMaterial color="#141821" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[0.11, 0.52, 0.2]} rotation={[Math.PI * 0.5, 0, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 6, 12]} />
            <meshStandardMaterial color="#141821" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[-0.11, 0.26, 0.38]}>
            <capsuleGeometry args={[0.062, 0.34, 6, 12]} />
            <meshStandardMaterial color="#11151D" roughness={0.88} metalness={0.05} />
          </mesh>
          <mesh position={[0.11, 0.26, 0.38]}>
            <capsuleGeometry args={[0.062, 0.34, 6, 12]} />
            <meshStandardMaterial color="#11151D" roughness={0.88} metalness={0.05} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[-0.105, 0.46, 0]}>
            <capsuleGeometry args={[0.075, 0.68, 6, 12]} />
            <meshStandardMaterial color="#141821" roughness={0.86} metalness={0.05} />
          </mesh>
          <mesh position={[0.105, 0.46, 0]}>
            <capsuleGeometry args={[0.075, 0.68, 6, 12]} />
            <meshStandardMaterial color="#141821" roughness={0.86} metalness={0.05} />
          </mesh>
          {/* Matte dress shoes */}
          <mesh position={[-0.105, 0.045, 0.06]}>
            <boxGeometry args={[0.11, 0.08, 0.22]} />
            <meshStandardMaterial color="#0E1118" roughness={0.78} metalness={0.12} />
          </mesh>
          <mesh position={[0.105, 0.045, 0.06]}>
            <boxGeometry args={[0.11, 0.08, 0.22]} />
            <meshStandardMaterial color="#0E1118" roughness={0.78} metalness={0.12} />
          </mesh>
        </>
      )}

      {/* Tailored dark coat torso (slight taper) */}
      <mesh position={[0, torsoOffsetY, 0]}>
        <cylinderGeometry args={[0.205, 0.165, 0.56, 16]} />
        <meshStandardMaterial color={coatColor} roughness={0.84} metalness={0.06} />
      </mesh>
      {/* Shoulder cap bevel */}
      <mesh position={[0, torsoOffsetY + 0.25, 0]} scale={[1.06, 0.52, 0.78]}>
        <sphereGeometry args={[0.215, 16, 12]} />
        <meshStandardMaterial color={coatColor} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Shirt collar accent (tiny clay-light notch under neck catches rim light) */}
      <mesh position={[0, torsoOffsetY + 0.305, 0.05]}>
        <cylinderGeometry args={[0.072, 0.082, 0.07, 12]} />
        <meshStandardMaterial color={PALETTE.clayDark} roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Arms */}
      <group position={[-0.23, torsoOffsetY + 0.22, 0]} rotation={[-armRaise * 1.15 - (seated ? 0.55 : 0.05), 0, 0.1]}>
        <mesh position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.058, 0.36, 6, 10]} />
          <meshStandardMaterial color={coatColor} roughness={0.85} metalness={0.05} />
        </mesh>
        {/* Clay hand */}
        <mesh position={[0, -0.45, 0.01]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshStandardMaterial color={PALETTE.clay} roughness={0.84} metalness={0.03} />
        </mesh>
      </group>

      <group position={[0.23, torsoOffsetY + 0.22, 0]} rotation={[-armRaise * 1.25 - (seated ? 0.58 : 0.06), 0, -0.1]}>
        <mesh position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.058, 0.36, 6, 10]} />
          <meshStandardMaterial color={coatColor} roughness={0.85} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.45, 0.01]}>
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
