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
  localFrame: number;
}

/**
 * V2 FIXED Swangle-safe additive volumetric cone.
 * Fixes V1 detached-top fade bug: peak intensity sits cleanly right against
 * the fixture / lens apex (`smoothstep(1.0, 0.90, vUv.y)` instead of `0.36`),
 * then smoothly tapers toward floor so cones never float disconnected in mid-air.
 */
export const VolumetricShaft: React.FC<VolumetricShaftProps> = ({
  position = [0, 3.2, 0],
  rotation = [0, 0, 0],
  topRadius = 0.28,
  bottomRadius = 2.4,
  height = 6.0,
  color = PALETTE.tungstenKey,
  opacity = 0.18,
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
          // Strong attachment at top fixture/lens (vUv.y = 1.0 -> 0.92), smooth floor taper
          float topCap = smoothstep(1.0, 0.93, vUv.y);
          float bottomFade = smoothstep(0.0, 0.34, vUv.y);
          float falloff = pow(vUv.y, 0.72);
          // Fresnel edge softness eliminates polygonal cone edges
          vec3 vDir = normalize(vViewPos);
          float fresnel = pow(abs(dot(normalize(vNormalView), vDir)), 1.65);
          // Subtle deterministic drifting air-dust banding
          float haze = 0.86 + 0.14 * sin(vUv.y * 20.0 + uPhase * 0.95) * cos(vUv.x * 12.56 + uPhase * 0.45);
          float alpha = topCap * bottomFade * falloff * fresnel * haze * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [color, opacity]);

  material.uniforms.uPhase.value = localFrame * 0.045;
  material.uniforms.uOpacity.value = opacity;

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh position={position} rotation={rotation} material={material} renderOrder={4}>
      <cylinderGeometry args={[topRadius, bottomRadius, height, 32, 1, true]} />
    </mesh>
  );
};

export interface ContactAODecalProps {
  position: [number, number, number];
  scaleX?: number;
  scaleZ?: number;
  strength?: number;
}

export const ContactAODecal: React.FC<ContactAODecalProps> = ({
  position,
  scaleX = 1.6,
  scaleZ = 1.6,
  strength = 0.74,
}) => {
  const tex = useMemo(() => createContactAOTexture(strength), [strength]);
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <mesh
      position={[position[0], position[1] + 0.008, position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={1}
    >
      <planeGeometry args={[scaleX, scaleZ]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.95} />
    </mesh>
  );
};
