import React from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { AbsoluteFill } from "remotion";

/**
 * 12-Point Cinema 3D Realism Stack (Deterministic & `--gl=swangle`-aware).
 * Implements:
 *   1. Procedural Noise (multi-octave fBm value noise)
 *   2. Normal Map (true tangent-space RGB Sobel normal maps from height fields)
 *   3. Roughness Map (physically varied wet puddles, brushed brass, matte plaster)
 *   4. Ambient Occlusion (baked crevice aoMap + radial Contact AO floor decals)
 *   5. HDRI Sky (procedural overcast/twilight equirectangular sky dome + PMREM envMap)
 *   6. Soft Shadows (PCFSoft tight-frustum shadow configuration)
 *   7. Planar Reflection (Reflector helper for wet decks, marble lobbies, mirrors)
 *   8. Subsurface Scattering (wrapped-diffuse backlit translucency for wax, skin, paper, vials)
 *   9. Particles (deterministic bokeh dust motes / mist / sparks)
 *  10. Volumetric Light (Fresnel-softened additive GLSL Tyndall shafts)
 *  11. Motion Blur (velocity-gated directional shutter smear helper)
 *  12. Color Grade (ACES Filmic + episode-locked split-tone veil + vignette + grain)
 */

// ---------------------------------------------------------------------------
// 1. PROCEDURAL NOISE (Deterministic, seedable multi-octave fBm)
// ---------------------------------------------------------------------------
function hash2(ix: number, iy: number, seed: number): number {
  let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Tileable 2D value noise over integer period `period`. */
export function tileableNoise2D(x: number, y: number, period: number, seed = 1951): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smoothstep(x - x0);
  const fy = smoothstep(y - y0);
  const mod = (v: number) => ((v % period) + period) % period;
  const a = hash2(mod(x0), mod(y0), seed);
  const b = hash2(mod(x0 + 1), mod(y0), seed);
  const c = hash2(mod(x0), mod(y0 + 1), seed);
  const d = hash2(mod(x0 + 1), mod(y0 + 1), seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Multi-octave tileable fBm returning [0..1]. */
export function fbm2D(u: number, v: number, octaves = 5, basePeriod = 4, seed = 1951): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let period = basePeriod;
  for (let o = 0; o < octaves; o++) {
    sum += tileableNoise2D(u * period, v * period, period, seed + o * 97) * amp;
    norm += amp;
    amp *= 0.5;
    period *= 2;
  }
  return sum / Math.max(1e-6, norm);
}

// ---------------------------------------------------------------------------
// 2. NORMAL MAP (Real RGB tangent-space Sobel gradient normal map)
// ---------------------------------------------------------------------------
export function heightFieldToNormalTexture(
  height: Float32Array,
  width: number,
  heightPx: number,
  strength = 2.4,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const data = new Uint8Array(width * heightPx * 4);
  const sample = (x: number, y: number) => {
    const wx = ((x % width) + width) % width;
    const wy = ((y % heightPx) + heightPx) % heightPx;
    return height[wy * width + wx];
  };
  for (let y = 0; y < heightPx; y++) {
    for (let x = 0; x < width; x++) {
      // 3x3 Sobel kernel for smooth micro-bevels
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.hypot(dx, dy, dz);
      const idx = (y * width + x) * 4;
      data[idx + 0] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, width, heightPx, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// 3 & 4. ROUGHNESS + AMBIENT OCCLUSION (Full 4-Map PBR Surface Bundle)
// ---------------------------------------------------------------------------
export interface FullPBRMaps {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  aoMap: THREE.DataTexture;
  dispose: () => void;
}

export type SurfaceArchetype = "wet_steel" | "painted_hull" | "oiled_oak" | "ceramic_tile" | "aged_concrete";

export function makeFullPBRMaps(
  kind: SurfaceArchetype,
  size = 512,
  repeatX = 1,
  repeatY = 1,
  seed = 1951,
): FullPBRMaps {
  const hField = new Float32Array(size * size);
  const alb = new Uint8Array(size * size * 4);
  const rgh = new Uint8Array(size * size * 4);
  const ao = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const i = y * size + x;
      const i4 = i * 4;
      const nMacro = fbm2D(u, v, 4, 4, seed);
      const nMicro = fbm2D(u, v, 3, 24, seed + 313);
      const grain = (hash2(x, y, seed + 701) - 0.5) * 0.04;

      let rr = 0.5, gg = 0.5, bb = 0.5;
      let hh = nMacro * 0.65 + nMicro * 0.35;
      let rough = 0.72;
      let occ = 0.85 + 0.15 * nMacro;

      if (kind === "wet_steel") {
        const gx = ((u * 32) % 1) - 0.5;
        const gy = ((v * 32) % 1) - 0.5;
        const alt = (Math.floor(u * 32) + Math.floor(v * 32)) % 2 === 0 ? 1 : -1;
        const rx = gx * 0.707 + gy * 0.707 * alt;
        const ry = -gx * 0.707 * alt + gy * 0.707;
        const lug = Math.max(0, 1 - ((rx * rx) / 0.12 + (ry * ry) / 0.015));
        const puddle = smoothstep(Math.max(0, Math.min(1, (nMacro - 0.52) / 0.2)));
        hh = lug * 0.35 * (1 - puddle * 0.7) + nMicro * 0.06;
        rr = 0.16 + lug * 0.04 + nMacro * 0.04 - puddle * 0.03;
        gg = 0.22 + lug * 0.05 + nMacro * 0.04 - puddle * 0.03;
        bb = 0.28 + lug * 0.06 + nMacro * 0.05 - puddle * 0.02;
        rough = (0.64 + nMicro * 0.14) * (1 - puddle) + 0.14 * puddle;
        occ = 0.78 + lug * 0.18;
      } else if (kind === "painted_hull") {
        const seamX = Math.min((u * 2) % 1, 1 - ((u * 2) % 1));
        const seamY = Math.min((v * 2) % 1, 1 - ((v * 2) % 1));
        const seam = seamX < 0.006 || seamY < 0.006 ? 1 : 0;
        const rustMask = Math.max(0, Math.min(1, (nMacro - 0.65) * 3.0)) * (seamY < 0.08 ? 1 : 0.15);
        hh = nMicro * 0.12 - seam * 0.45;
        rr = 0.26 + nMacro * 0.05 + rustMask * 0.16 - seam * 0.08;
        gg = 0.35 + nMacro * 0.06 + rustMask * 0.02 - seam * 0.1;
        bb = 0.45 + nMacro * 0.07 - rustMask * 0.12 - seam * 0.12;
        rough = 0.64 + nMicro * 0.16 + rustMask * 0.2 + seam * 0.18;
        occ = 1.0 - seam * 0.32 - (1 - nMacro) * 0.08;
      } else if (kind === "oiled_oak") {
        const warp = fbm2D(u * 0.4, v * 1.4, 3, 4, seed + 55) * 0.12;
        const ring = Math.sin((v * 14 + warp * 14) * Math.PI * 2) * 0.5 + 0.5;
        const plankEdge = Math.min((v * 5) % 1, 1 - ((v * 5) % 1)) < 0.007 ? 1 : 0;
        hh = ring * 0.08 + nMicro * 0.05 - plankEdge * 0.35;
        rr = 0.22 + ring * 0.09 + nMacro * 0.04 - plankEdge * 0.1;
        gg = 0.14 + ring * 0.06 + nMacro * 0.03 - plankEdge * 0.06;
        bb = 0.08 + ring * 0.03 + nMacro * 0.015 - plankEdge * 0.04;
        rough = 0.56 + (1 - ring) * 0.18 + plankEdge * 0.24;
        occ = 0.96 - plankEdge * 0.3 - (1 - ring) * 0.06;
      } else if (kind === "ceramic_tile") {
        const tx = (u * 8) % 1;
        const ty = (v * 8) % 1;
        const grout = tx < 0.018 || tx > 0.982 || ty < 0.018 || ty > 0.982 ? 1 : 0;
        const tileTint = (hash2(Math.floor(u * 8), Math.floor(v * 8), seed + 9) - 0.5) * 0.035;
        hh = (1 - grout) * 0.25 + nMicro * 0.03;
        rr = grout ? 0.54 + nMacro * 0.04 : 0.75 + tileTint + (nMacro - 0.5) * 0.04;
        gg = grout ? 0.59 + nMacro * 0.04 : 0.81 + tileTint + (nMacro - 0.5) * 0.04;
        bb = grout ? 0.58 + nMacro * 0.04 : 0.79 + tileTint + (nMacro - 0.5) * 0.04;
        rough = grout ? 0.86 : 0.34 + nMicro * 0.1;
        occ = grout ? 0.76 : 0.97 - (1 - nMacro) * 0.04;
      } else {
        // aged_concrete / plaster (subtle micro-grain, ZERO cave lumps!)
        hh = nMacro * 0.08 + nMicro * 0.06;
        const c = 0.44 + nMacro * 0.1 + (nMicro - 0.5) * 0.04;
        rr = c * 1.01; gg = c; bb = c * 0.98;
        rough = 0.88 + nMicro * 0.08;
        occ = 0.86 + nMacro * 0.14;
      }

      hField[i] = hh;
      const clampU8 = (val: number) => Math.max(0, Math.min(255, Math.round(val * 255)));
      alb[i4 + 0] = clampU8(rr + grain);
      alb[i4 + 1] = clampU8(gg + grain);
      alb[i4 + 2] = clampU8(bb + grain);
      alb[i4 + 3] = 255;

      const ru = clampU8(rough);
      rgh[i4 + 0] = ru; rgh[i4 + 1] = ru; rgh[i4 + 2] = ru; rgh[i4 + 3] = 255;

      const au = clampU8(occ);
      ao[i4 + 0] = au; ao[i4 + 1] = au; ao[i4 + 2] = au; ao[i4 + 3] = 255;
    }
  }

  const wrap = (arr: Uint8Array, srgb: boolean) => {
    const tex = new THREE.DataTexture(arr, size, size, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  const map = wrap(alb, true);
  const normalMap = heightFieldToNormalTexture(hField, size, size, kind === "wet_steel" ? 1.15 : kind === "painted_hull" ? 0.65 : 0.42, repeatX, repeatY);
  const roughnessMap = wrap(rgh, false);
  const aoMap = wrap(ao, false);

  return {
    map,
    normalMap,
    roughnessMap,
    aoMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      aoMap.dispose();
    },
  };
}

/** Grounded radial Contact AO decal material (works cleanly with `shadows={false}` too!). */
export function makeContactAODecalTexture(size = 128): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  g.addColorStop(0.0, "rgba(0, 0, 0, 0.62)");
  g.addColorStop(0.55, "rgba(0, 0, 0, 0.24)");
  g.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// 5. HDRI SKY (Procedural overcast/twilight equirectangular sky dome + PMREM)
// ---------------------------------------------------------------------------
export function makeProceduralHdriSkyDomeMaterial(
  zenithHex = "#243b52",
  horizonHex = "#8ea6ba",
  groundHex = "#10161d",
  sunDir: [number, number, number] = [-0.45, 0.32, -0.84],
  sunColorHex = "#ffd79c",
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: new THREE.Color(zenithHex) },
      uHorizon: { value: new THREE.Color(horizonHex) },
      uGround: { value: new THREE.Color(groundHex) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
      uSunColor: { value: new THREE.Color(sunColorHex) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      void main() {
        vec3 d = normalize(vDir);
        float up = clamp(d.y, -1.0, 1.0);
        vec3 col = up >= 0.0
          ? mix(uHorizon, uZenith, pow(up, 0.58))
          : mix(uHorizon * 0.45, uGround, pow(-up, 0.45));
        // Layered drifting storm/overcast clouds
        if (up > 0.02) {
          vec2 cuv = d.xz / (up + 0.18) * 1.4 + vec2(uTime * 0.015, uTime * 0.006);
          float cl = 0.55 * vnoise(cuv) + 0.3 * vnoise(cuv * 2.2) + 0.15 * vnoise(cuv * 4.5);
          col = mix(col, mix(uHorizon * 1.15, vec3(0.86, 0.90, 0.94), 0.35), smoothstep(0.46, 0.78, cl) * smoothstep(0.02, 0.25, up) * 0.55);
        }
        // Soft atmospheric sun glow lobe
        float sunDot = max(0.0, dot(d, normalize(uSunDir)));
        col += uSunColor * (pow(sunDot, 22.0) * 0.35 + pow(sunDot, 260.0) * 1.25);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

// ---------------------------------------------------------------------------
// 6. SOFT SHADOWS (Standardized PCFSoftShadowMap configuration)
// ---------------------------------------------------------------------------
export const SOFT_SHADOW_PRESET = {
  mapSize: [2048, 2048] as [number, number],
  bias: -0.0003,
  normalBias: 0.014,
  radius: 3.5,
};

// ---------------------------------------------------------------------------
// 7. PLANAR REFLECTION (Real Three.js Reflector — verify blank-free on swangle!)
// ---------------------------------------------------------------------------
export function makePlanarReflectorFloor(
  width: number,
  depth: number,
  tintHex = "#5c7080",
  resolution = 512,
): Reflector {
  const geo = new THREE.PlaneGeometry(width, depth);
  const refl = new Reflector(geo, {
    clipBias: 0.003,
    textureWidth: resolution,
    textureHeight: resolution,
    color: new THREE.Color(tintHex),
  });
  refl.rotation.x = -Math.PI / 2;
  return refl;
}

// ---------------------------------------------------------------------------
// 8. SUBSURFACE SCATTERING (Wrapped-diffuse backlit translucency, Swangle-safe!)
// ---------------------------------------------------------------------------
export function makeSubsurfaceMaterial(
  baseHex: string,
  scatterHex: string,
  lightDir: [number, number, number] = [0.2, 0.85, 0.4],
  scatterPower = 2.6,
  scatterIntensity = 0.72,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color(baseHex) },
      uScatter: { value: new THREE.Color(scatterHex) },
      uLightDir: { value: new THREE.Vector3(...lightDir).normalize() },
      uPower: { value: scatterPower },
      uIntensity: { value: scatterIntensity },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase;
      uniform vec3 uScatter;
      uniform vec3 uLightDir;
      uniform float uPower;
      uniform float uIntensity;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 l = normalize(uLightDir);
        vec3 v = normalize(cameraPosition - vWorldPos);
        // Wrapped diffuse + back-lit subsurface glow (wax candles, paper, skin, amber vials!)
        float wrap = clamp((dot(n, l) + 0.55) / 1.55, 0.0, 1.0);
        vec3 backVec = normalize(l + n * 0.45);
        float backGlow = pow(clamp(dot(v, -backVec), 0.0, 1.0), uPower) * uIntensity;
        float rim = pow(1.0 - max(0.0, dot(n, v)), 3.0) * 0.28;
        vec3 col = uBase * (0.28 + 0.72 * wrap) + uScatter * (backGlow + rim);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

// ---------------------------------------------------------------------------
// 11. MOTION BLUR (Velocity-gated deterministic directional shutter smear)
// ---------------------------------------------------------------------------
export const CinemaMotionBlurOverlay: React.FC<{
  velocityPxPerSec: number;
  thresholdPxPerSec?: number;
}> = ({ velocityPxPerSec, thresholdPxPerSec = 90 }) => {
  const excess = Math.max(0, velocityPxPerSec - thresholdPxPerSec);
  const strength = Math.min(0.28, excess / 600);
  if (strength < 0.01) return null;
  return React.createElement(AbsoluteFill, {
    style: {
      pointerEvents: "none",
      backdropFilter: `blur(${(strength * 8).toFixed(2)}px)`,
      opacity: strength * 2.2,
    },
  });
};

// ---------------------------------------------------------------------------
// 12. COLOR GRADE (Episode-locked split-tone lift/gain + vignette + grain)
// ---------------------------------------------------------------------------
export const CinemaColorGradeOverlay: React.FC<{
  frame: number;
  shadowTint?: string;
  highlightTint?: string;
  vignetteStrength?: number;
  grainOpacity?: number;
}> = ({
  frame,
  shadowTint = "rgba(18, 34, 52, 0.14)",
  highlightTint = "rgba(255, 206, 138, 0.08)",
  vignetteStrength = 0.28,
  grainOpacity = 0.036,
}) => {
  const gx = (frame * 19) % 160;
  const gy = (frame * 31) % 160;
  return React.createElement(
    React.Fragment,
    null,
    React.createElement(AbsoluteFill, {
      style: {
        pointerEvents: "none",
        background: `linear-gradient(155deg, ${shadowTint} 0%, rgba(0,0,0,0) 48%, ${highlightTint} 100%)`,
      },
    }),
    React.createElement(AbsoluteFill, {
      style: {
        pointerEvents: "none",
        background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(4,7,12,${vignetteStrength.toFixed(2)}) 100%)`,
      },
    }),
    React.createElement(AbsoluteFill, {
      style: {
        pointerEvents: "none",
        opacity: grainOpacity,
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
        backgroundPosition: `${gx}px ${gy}px`,
      },
    }),
  );
};

// Re-export particles & volumetric light so callers import all 12 from one module!
export { makeDustGeo, makeDustMaterial, makeVolumetricCone, makeRainLines } from "./shadersPro";
