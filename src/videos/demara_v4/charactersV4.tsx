import React, { useMemo } from "react";
import { makeContactAODecalTexture, makeSubsurfaceMaterial } from "../demara3d/realismStack";

/**
 * Fern-Style Atmospheric Sculpted Silhouettes (`charactersV4.tsx`).
 * Upgrades blocky cylinders/peach spheres to sleek, cohesive matte-clay / dark-slate
 * CapsuleGeometry figures with seamless shoulder/elbow/neck joins + subtle rim backlight.
 * Deterministic breathing, head-turn, arm poses + grounded Contact AO base disc.
 */

export type CharacterRole =
  | "surgeon"
  | "surgeon_seated"
  | "sailor"
  | "officer"
  | "patient_draped"
  | "guard"
  | "recruiter";

export interface CharacterV4Props {
  role: CharacterRole;
  position: [number, number, number];
  rotationY?: number;
  globalSec: number;
  seed?: number;
  scale?: number;
}

export const StylizedFigureV4: React.FC<CharacterV4Props> = ({
  role,
  position,
  rotationY = 0,
  globalSec,
  seed = 1,
  scale = 1,
}) => {
  const aoTex = useMemo(() => makeContactAODecalTexture(128), []);
  // Muted matte sculpted clay skin — dignified documentary mannequin (never peach-toy gloss!)
  const headMat = useMemo(
    () => makeSubsurfaceMaterial("#6c737c", "#a8c0d4", [0.4, 0.9, 0.3], 2.8, 0.36),
    [],
  );

  React.useEffect(() => {
    return () => {
      aoTex.dispose();
      headMat.dispose();
    };
  }, [aoTex, headMat]);

  const breath = Math.sin(globalSec * 1.4 + seed * 2.1) * 0.01;
  const headTurn = Math.sin(globalSec * 0.42 + seed * 1.7) * 0.07;
  const armSway = Math.sin(globalSec * 0.85 + seed) * 0.025;

  if (role === "patient_draped") {
    return (
      <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
        {/* Smooth sculpted head on contoured pillow */}
        <mesh position={[-0.68, 0.145, 0]} scale={[1.05, 0.82, 0.92]} material={headMat} castShadow>
          <sphereGeometry args={[0.105, 22, 18]} />
        </mesh>
        <mesh position={[-0.66, 0.05, 0]} scale={[1.0, 0.34, 1.35]} castShadow>
          <sphereGeometry args={[0.24, 18, 12]} />
          <meshStandardMaterial color="#d8d4ca" roughness={0.94} />
        </mesh>
        {/* Continuous soft surgical sheet/drape mound */}
        <mesh position={[-0.08, 0.125 + breath * 0.6, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.72 + breath * 0.4, 1.0, 1.06]} castShadow receiveShadow>
          <capsuleGeometry args={[0.19, 0.96, 12, 22]} />
          <meshStandardMaterial color="#3c6b5f" roughness={0.94} />
        </mesh>
        <mesh position={[0.42, 0.09, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.62, 1.0, 0.96]} castShadow>
          <capsuleGeometry args={[0.15, 0.52, 10, 18]} />
          <meshStandardMaterial color="#335b51" roughness={0.95} />
        </mesh>
      </group>
    );
  }

  const isSeated = role === "surgeon_seated" || role === "recruiter";
  const coatColor =
    role === "surgeon"
      ? "#3f6a5f"
      : role === "surgeon_seated" || role === "officer"
        ? "#1e2c3a"
        : role === "sailor"
          ? "#22313f"
          : role === "guard"
            ? "#343b42"
            : "#252b32";
  const trouserColor = role === "surgeon" ? "#2f5148" : "#182028";

  const hipY = isSeated ? 0.5 : 0.88;
  const torsoY = hipY + 0.28;
  const headY = hipY + 0.72;
  const shoulderW = 0.44;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.78, 0.78]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.76} depthWrite={false} />
      </mesh>

      {!isSeated ? (
        [-0.095, 0.095].map((lx) => (
          <group key={lx}>
            <mesh position={[lx, 0.46, 0]} castShadow>
              <capsuleGeometry args={[0.068, 0.68, 10, 16]} />
              <meshStandardMaterial color={trouserColor} roughness={0.9} />
            </mesh>
            <mesh position={[lx, 0.042, 0.045]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1.0, 1.55]} castShadow>
              <capsuleGeometry args={[0.052, 0.04, 6, 12]} />
              <meshStandardMaterial color="#16181c" roughness={0.48} />
            </mesh>
          </group>
        ))
      ) : (
        [-0.1, 0.1].map((lx) => (
          <group key={lx}>
            <mesh position={[lx, 0.48, 0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.068, 0.28, 8, 14]} />
              <meshStandardMaterial color={trouserColor} roughness={0.9} />
            </mesh>
            <mesh position={[lx, 0.25, 0.4]} castShadow>
              <capsuleGeometry args={[0.055, 0.34, 8, 14]} />
              <meshStandardMaterial color={trouserColor} roughness={0.9} />
            </mesh>
          </group>
        ))
      )}

      {/* Continuous sculpted torso using rounded capsule */}
      <group rotation={[isSeated ? 0.18 : role === "surgeon" ? 0.14 : 0.02, 0, 0]}>
        <mesh position={[0, torsoY + breath * 0.5, 0]} scale={[1.18, 1.0, 0.72 + breath * 0.4]} castShadow receiveShadow>
          <capsuleGeometry args={[0.175, 0.28, 12, 22]} />
          <meshStandardMaterial color={coatColor} roughness={0.88} />
        </mesh>

        {/* Subtle matte brass insignia / belt buckle */}
        {(role === "officer" || role === "surgeon_seated" || role === "guard") && (
          <mesh position={[0, hipY + 0.05, 0.12]}>
            <boxGeometry args={[0.12, 0.036, 0.028]} />
            <meshStandardMaterial color="#a88446" roughness={0.4} metalness={0.8} />
          </mesh>
        )}

        {/* Seamless CapsuleGeometry arms overlapping smoothly into shoulder dome */}
        {[-1, 1].map((side) => {
          const sx = (side * shoulderW) / 2;
          const armPitch =
            role === "surgeon"
              ? -0.78 + armSway * side
              : role === "surgeon_seated"
                ? -0.95
                : role === "recruiter"
                  ? -0.82
                  : role === "sailor"
                    ? -0.22 + armSway
                    : -0.08 + armSway * side;
          return (
            <group key={side} position={[sx * 0.9, torsoY + 0.2, 0]} rotation={[armPitch, side * -0.1, side * 0.12]}>
              <mesh position={[0, -0.15, 0]} castShadow>
                <capsuleGeometry args={[0.056, 0.22, 8, 14]} />
                <meshStandardMaterial color={coatColor} roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.35, 0.055]} rotation={[-0.36, 0, 0]} castShadow>
                <capsuleGeometry args={[0.044, 0.21, 8, 14]} />
                <meshStandardMaterial color={role === "surgeon" ? "#c2ccc8" : coatColor} roughness={0.86} />
              </mesh>
              <mesh position={[0, -0.49, 0.11]} material={role === "surgeon" ? undefined : headMat}>
                <sphereGeometry args={[0.038, 12, 12]} />
                {role === "surgeon" && <meshStandardMaterial color="#c8d0cc" roughness={0.62} />}
              </mesh>
            </group>
          );
        })}

        {/* Neck & Sculpted Matte-Clay Fern Head */}
        <group position={[0, headY, 0.01]} rotation={[isSeated ? 0.22 : role === "surgeon" ? 0.22 : 0.03, headTurn, 0]}>
          <mesh position={[0, -0.12, 0]} material={headMat} castShadow>
            <capsuleGeometry args={[0.048, 0.06, 6, 12]} />
          </mesh>
          <mesh scale={[0.88, 1.08, 0.94]} material={headMat} castShadow>
            <sphereGeometry args={[0.108, 22, 20]} />
          </mesh>

          {role === "surgeon" && (
            <>
              <mesh position={[0, 0.038, -0.008]} scale={[1.03, 0.72, 1.04]}>
                <sphereGeometry args={[0.112, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color="#dce2de" roughness={0.94} />
              </mesh>
              <mesh position={[0, -0.025, 0.088]}>
                <boxGeometry args={[0.12, 0.082, 0.046]} />
                <meshStandardMaterial color="#dae0dc" roughness={0.95} />
              </mesh>
            </>
          )}

          {role === "sailor" && (
            <mesh position={[0, 0.095, -0.01]} rotation={[-0.1, 0, 0]} castShadow>
              <cylinderGeometry args={[0.128, 0.098, 0.082, 22]} />
              <meshStandardMaterial color="#e0dcd2" roughness={0.92} />
            </mesh>
          )}

          {(role === "officer" || role === "guard") && (
            <group position={[0, 0.082, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.138, 0.108, 0.078, 22]} />
                <meshStandardMaterial color={role === "guard" ? "#2e353c" : "#dedad0"} roughness={0.84} />
              </mesh>
              <mesh position={[0, -0.038, 0.072]} rotation={[0.25, 0, 0]}>
                <boxGeometry args={[0.168, 0.014, 0.12]} />
                <meshStandardMaterial color="#181c20" roughness={0.34} metalness={0.25} />
              </mesh>
            </group>
          )}

          {(role === "surgeon_seated" || role === "recruiter") && (
            <mesh position={[0, 0.026, -0.014]} scale={[1.04, 0.92, 1.06]}>
              <sphereGeometry args={[0.11, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color="#252930" roughness={0.9} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};
