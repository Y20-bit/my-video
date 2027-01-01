import * as THREE from "three";

/** Smooth Fresnel-faded GLSL volumetric light cone (additive, depthWrite=false, Swangle-safe!). */
export function createVolumetricBeamMaterial(
  colorHex: string,
  baseOpacity: number,
  falloffPow = 1.65,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: baseOpacity },
      uFalloff: { value: falloffPow },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uFalloff;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        // Smooth cylindrical rim softening (zero hard cone edges!)
        float fresnel = pow(abs(dot(n, v)), 1.75);
        // Vertical attenuation from lamp lip (vUv.y=1) down toward desk (vUv.y=0)
        float axial = pow(smoothstep(0.0, 0.92, vUv.y), uFalloff);
        // Soft taper right at the very top rim
        float topSoft = smoothstep(1.0, 0.90, vUv.y);
        // Subtle animated drifting haze striations
        float wisp = 0.88 + 0.12 * sin(vUv.y * 14.0 - uTime * 1.1 + vUv.x * 18.84);
        float alpha = uOpacity * fresnel * axial * topSoft * wisp;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/** Moody overcast Yellow Sea horizon + drifting fog wisps seen through the bolted brass porthole. */
export function createPortholeSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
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
      varying vec2 vUv;
      void main() {
        float y = vUv.y;
        // Dark autumn sea below y=0.38, overcast misty steel-blue sky above
        vec3 seaCol = vec3(0.06, 0.11, 0.17);
        vec3 mistCol = vec3(0.32, 0.45, 0.56);
        vec3 skyCol = vec3(0.56, 0.70, 0.81);
        float horizon = smoothstep(0.34, 0.44, y);
        vec3 col = mix(seaCol, mix(mistCol, skyCol, smoothstep(0.42, 0.95, y)), horizon);
        // Soft drifting horizontal fog bands
        float band1 = 0.5 + 0.5 * sin(vUv.x * 7.0 + uTime * 0.45 + y * 5.0);
        float band2 = 0.5 + 0.5 * sin(vUv.x * 12.0 - uTime * 0.30 + y * 11.0);
        col += vec3(0.08, 0.11, 0.14) * band1 * smoothstep(0.30, 0.65, y) * (1.0 - smoothstep(0.70, 1.0, y));
        col += vec3(0.04, 0.05, 0.06) * band2 * (1.0 - horizon) * 0.6;
        // Subtle porthole outer vignette
        float r = length(vUv - vec2(0.5));
        col *= mix(1.08, 0.58, smoothstep(0.28, 0.54, r));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Soft glowing floating dust motes (radial bokeh circle sprites, deterministic!). */
export function createDustMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.55 + aPhase * 6.2831) * 0.045;
        p.y += sin(uTime * 0.38 + aPhase * 12.566) * 0.032 + uTime * 0.012;
        p.z += cos(uTime * 0.44 + aPhase * 9.424) * 0.04;
        // Warm brightness pulse inside the desk lamp cone region (around x=0.1, z=1.2)
        float distLamp = length(p - vec3(0.10, 0.96, -1.20));
        float inCone = smoothstep(0.88, 0.15, distLamp);
        vAlpha = (0.04 + 0.44 * inCone) * (0.68 + 0.32 * sin(uTime * 1.4 + aPhase * 19.0));
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * uPixelRatio * (14.0 / max(0.8, -mvPos.z));
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.02, d);
        gl_FragColor = vec4(1.0, 0.87, 0.64, vAlpha * glow * glow);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
