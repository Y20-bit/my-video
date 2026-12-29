import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../worldBible";
import { createContactAOTexture } from "./proceduralTextures";

export interface VolumetricShaftProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  topRadius?: number;
  bottomRadius?: number;
  height?: number;
  color?: string;
  opacity?: number;
  /** Current frame drives subtle deterministic light-dust banding */
  localFrame: number;
}

/**
 * Swangle-safe faked volumetric light shaft cone.
 * Uses a single open-ended cone mesh with additive Fresnel falloff and soft
 * vertical attenuation — zero raymarching, zero EffectComposer, < 1 ms on CPU WebGL.
 */
export const VolumetricShaft: React.FC<VolumetricShaftProps> = ({
  position = [0, 3.2, 0],
  rotation = [0, 0, 0],
  topRadius = 0.28,
  bottomRadius = 2.6,
  height = 6.2,
  color = PALETTE.tungstenKey,
  opacity = 0.19,
  localFrame,
}) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
        uPhase: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uPhase;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          // Soft fade top (near source) and smooth fade down to floor
          float vert = smoothstep(0.0, 0.26, vUv.y) * smoothstep(1.0, 0.36, vUv.y);
          float topFade = pow(vUv.y, 0.55);
          // Fresnel edge softness so cone edges never look hard/polygonal
          vec3 vDir = normalize(vViewPos);
          float fresnel = pow(abs(dot(normalize(vNormalView), vDir)), 1.75);
          // Subtle deterministic drifting dust shimmer bands
          float haze = 0.88 + 0.12 * sin(vUv.y * 18.0 + uPhase * 0.9) * cos(vUv.x * 12.56 + uPhase * 0.4);
          float alpha = vert * topFade * fresnel * haze * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [color, opacity]);

  // Update uniform deterministically every render frame
  material.uniforms.uPhase.value = localFrame * 0.04;
  material.uniforms.uOpacity.value = opacity;

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh position={position} rotation={rotation} material={material} renderOrder={4}>
      <cylinderGeometry args={[topRadius, bottomRadius, height, 28, 1, true]} />
    </mesh>
  );
};

export interface ContactAODecalProps {
  position: [number, number, number];
  scaleX?: number;
  scaleZ?: number;
  strength?: number;
}

/** Grounded fake ambient-occlusion contact shadow plane (4x faster than real shadow maps on swangle) */
export const ContactAODecal: React.FC<ContactAODecalProps> = ({
  position,
  scaleX = 1.6,
  scaleZ = 1.6,
  strength = 0.72,
}) => {
  const tex = useMemo(() => createContactAOTexture(strength), [strength]);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh position={[position[0], position[1] + 0.008, position[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[scaleX, scaleZ]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.95} />
    </mesh>
  );
};
