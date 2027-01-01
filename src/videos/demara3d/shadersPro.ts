import * as THREE from "three";

/** Smooth Fresnel-faded GLSL volumetric Tyndall light cone (Swangle-safe, AdditiveBlending). */
export function makeVolumetricCone(
  colorHex: string,
  opacity = 0.22,
  falloffPow = 1.35,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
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
        float fresnel = pow(abs(dot(n, v)), 1.7);
        float axial = pow(smoothstep(0.0, 0.94, vUv.y), uFalloff);
        float topSoft = smoothstep(1.0, 0.90, vUv.y);
        float wisp = 0.87 + 0.13 * sin(vUv.y * 15.0 - uTime * 1.15 + vUv.x * 18.84);
        gl_FragColor = vec4(uColor, uOpacity * fresnel * axial * topSoft * wisp);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/** Animated Yellow Sea dark twilight ocean surface with multi-wave swells & foam crests. */
export function makeOceanMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#07121c") },
      uShallow: { value: new THREE.Color("#142d40") },
      uSky: { value: new THREE.Color("#4e6d86") },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying float vH;
      varying vec3 vWorldPos;
      varying vec3 vNormalW;
      void main() {
        vec3 p = position;
        float w1 = sin(p.x * 0.24 + uTime * 1.15) * 0.36;
        float w2 = cos(p.z * 0.31 - uTime * 0.92 + p.x * 0.08) * 0.26;
        float w3 = sin((p.x + p.z) * 0.55 + uTime * 1.75) * 0.10;
        p.y += w1 + w2 + w3;
        vH = w1 + w2 + w3;
        float dx = 0.24 * 0.36 * cos(p.x * 0.24 + uTime * 1.15) + 0.08 * -0.26 * sin(p.z * 0.31 - uTime * 0.92 + p.x * 0.08);
        float dz = -0.31 * 0.26 * sin(p.z * 0.31 - uTime * 0.92 + p.x * 0.08) + 0.55 * 0.10 * cos((p.x + p.z) * 0.55 + uTime * 1.75);
        vNormalW = normalize(vec3(-dx, 1.0, -dz));
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSky;
      varying float vH;
      varying vec3 vWorldPos;
      varying vec3 vNormalW;
      void main() {
        vec3 v = normalize(cameraPosition - vWorldPos);
        float fres = pow(1.0 - max(0.0, dot(normalize(vNormalW), v)), 3.2);
        vec3 base = mix(uDeep, uShallow, smoothstep(-0.45, 0.55, vH));
        vec3 col = mix(base, uSky, clamp(fres * 0.85, 0.0, 0.72));
        float foam = smoothstep(0.46, 0.70, vH);
        col = mix(col, vec3(0.68, 0.78, 0.85), foam * 0.42);
        float fogD = smoothstep(12.0, 44.0, length(vWorldPos.xz));
        col = mix(col, vec3(0.11, 0.18, 0.25), fogD * 0.88);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Moody overcast sea horizon sky shader (portholes & exterior warship vistas). */
export function makeSeaSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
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
        vec3 seaCol = vec3(0.05, 0.10, 0.16);
        vec3 mistCol = vec3(0.30, 0.43, 0.55);
        vec3 skyCol = vec3(0.54, 0.68, 0.80);
        float h = smoothstep(0.34, 0.44, y);
        vec3 col = mix(seaCol, mix(mistCol, skyCol, smoothstep(0.42, 0.96, y)), h);
        float w1 = 0.5 + 0.5 * sin(vUv.x * 7.5 + uTime * 0.4 + y * 5.0);
        col += vec3(0.07, 0.10, 0.13) * w1 * smoothstep(0.28, 0.68, y) * (1.0 - smoothstep(0.72, 1.0, y));
        float r = length(vUv - vec2(0.5));
        col *= mix(1.06, 0.62, smoothstep(0.28, 0.54, r));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Soft drifting radial bokeh dust motes. */
export function makeDustMaterial(center: [number, number, number], colorHex = "#ffdea4", maxAlpha = 0.45): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCenter: { value: new THREE.Vector3(...center) },
      uColor: { value: new THREE.Color(colorHex) },
      uMaxAlpha: { value: maxAlpha },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform vec3 uCenter;
      uniform float uMaxAlpha;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.55 + aPhase * 6.2831) * 0.04;
        p.y += sin(uTime * 0.36 + aPhase * 12.566) * 0.03 + uTime * 0.012;
        p.z += cos(uTime * 0.44 + aPhase * 9.424) * 0.04;
        float d = length(p - uCenter);
        float boost = smoothstep(1.2, 0.15, d);
        vAlpha = uMaxAlpha * (0.14 + 0.86 * boost) * (0.68 + 0.32 * sin(uTime * 1.4 + aPhase * 19.0));
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * (15.0 / max(0.8, -mvPos.z));
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float g = smoothstep(0.5, 0.02, d);
        gl_FragColor = vec4(uColor, vAlpha * g * g);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Deterministic drifting raindrop line-segment geometry for stormy warship deck & portholes. */
export function makeRainLines(count = 420, spanX = 14, spanY = 8, spanZ = 14, seed = 19519): THREE.BufferGeometry {
  const arr = new Float32Array(count * 6);
  let s = seed >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const x = (rnd() - 0.5) * spanX;
    const y = rnd() * spanY;
    const z = (rnd() - 0.5) * spanZ;
    const len = 0.28 + rnd() * 0.42;
    arr[i * 6 + 0] = x;
    arr[i * 6 + 1] = y;
    arr[i * 6 + 2] = z;
    arr[i * 6 + 3] = x - 0.08;
    arr[i * 6 + 4] = y - len;
    arr[i * 6 + 5] = z + 0.02;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return geo;
}

/** Helper generating a deterministic cloud of dust particles. */
export function makeDustGeo(
  count: number,
  center: [number, number, number],
  spread: [number, number, number],
  seed = 707,
): THREE.BufferGeometry {
  let s = seed >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const pos = new Float32Array(count * 3);
  const sz = new Float32Array(count);
  const ph = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3 + 0] = center[0] + (rnd() - 0.5) * spread[0];
    pos[i * 3 + 1] = center[1] + (rnd() - 0.5) * spread[1];
    pos[i * 3 + 2] = center[2] + (rnd() - 0.5) * spread[2];
    sz[i] = 0.8 + rnd() * 1.6;
    ph[i] = rnd();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));
  return geo;
}

/** Shared camera rig interpolation helper across every 3D world. */
export function applyCameraPreset(
  camera: THREE.Camera,
  startPos: [number, number, number],
  endPos: [number, number, number],
  startLook: [number, number, number],
  endLook: [number, number, number],
  t: number,
  swayAmp = 0.015,
  seed = 0,
): void {
  const e = t * t * (3 - 2 * t);
  const sx = Math.sin(t * Math.PI * 2 + seed) * swayAmp;
  const sy = Math.cos(t * Math.PI * 1.7 + seed * 1.3) * swayAmp * 0.65;
  camera.position.set(
    THREE.MathUtils.lerp(startPos[0], endPos[0], e) + sx,
    THREE.MathUtils.lerp(startPos[1], endPos[1], e) + sy,
    THREE.MathUtils.lerp(startPos[2], endPos[2], e),
  );
  camera.lookAt(
    THREE.MathUtils.lerp(startLook[0], endLook[0], e),
    THREE.MathUtils.lerp(startLook[1], endLook[1], e),
    THREE.MathUtils.lerp(startLook[2], endLook[2], e),
  );
}
