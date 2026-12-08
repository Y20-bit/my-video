import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.0, 1.08, 1.38) },
  uShadeCol: { value: new THREE.Vector3(0.34, 0.37, 0.62) },
  uShadeLift: { value: new THREE.Vector3(0.10, 0.12, 0.24) },
  uLambert: { value: 0.36 },
  uSideK: { value: 0.85 },
  uTerm: { value: 0.22 },
  uBounce: { value: new THREE.Vector3(0.03, 0.04, 0.08) },
  uSat: { value: 1.08 },
  // Local interior light pools (hallway warm spill, bedroom lamp, new-house hallway)
  uLampPos1: { value: new THREE.Vector3(4.2, 2.35, -0.95) },
  uLampPos2: { value: new THREE.Vector3(-2.05, 1.12, -3.20) },
  uLampPos3: { value: new THREE.Vector3(44.2, 2.35, -0.95) },
  uLampCol: { value: new THREE.Vector3(1.65, 1.25, 0.72) },
  uLampRad: { value: 7.2 },
  uLampStrength: { value: 1.05 },
  // Dynamic phone / nuclear-blanket glow pool
  uPhonePos: { value: new THREE.Vector3(-0.85, 0.95, -2.55) },
  uPhoneCol: { value: new THREE.Vector3(0.42, 0.92, 1.35) },
  uPhoneStrength: { value: 0.95 },
  uPhoneRad: { value: 2.8 },
};

export const CHAR = {
  uCharTint: { value: new THREE.Vector3(0.92, 0.95, 1.08) },
  uCharShade: { value: 0.88 },
  uGrad: { value: 0.09 },
  uBodyGrad: { value: 0.20 },
  uSideTint: { value: new THREE.Vector3(0.84, 0.87, 1.04) },
  uCardPhonePos: { value: new THREE.Vector3(-0.85, 0.95, -2.55) },
  uCardPhoneCol: { value: new THREE.Vector3(0.42, 0.92, 1.35) },
  uCardPhoneStrength: { value: 0.95 },
  uCardHallPos: { value: new THREE.Vector3(4.2, 2.35, -0.95) },
  uCardHallStrength: { value: 0.85 },
};

export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace(
    "directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
    "sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]"
  )
  .replace(
    "vDirectionalShadowCoord[ i ] ) : 1.0;",
    "vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;"
  );
if (!LFB.includes("directLight.color *= sunVis")) {
  throw new Error("shade.ts: three lights_fragment_begin changed");
}

const TWO_TONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );
  float facing = max( dot( geometryNormal, geometryViewDir ), 0.0 );
  vec3 alb = max( mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uSat ), 0.0 );

  vec3 wp = vWorldPos;
  vec3 lampAdd = vec3( 0.0 );
  if ( uLampStrength > 0.001 ) {
    vec3 to1 = uLampPos1 - wp;
    float d1 = length( to1 );
    float a1 = 1.0 - smoothstep( 0.5, uLampRad, d1 ); a1 *= a1;
    vec3 l1v = normalize( ( viewMatrix * vec4( to1, 0.0 ) ).xyz );
    lampAdd += uLampCol * uLampStrength * a1 * ( 0.55 + 0.45 * max( dot( geometryNormal, l1v ), 0.0 ) );

    vec3 to2 = uLampPos2 - wp;
    float d2 = length( to2 );
    float a2 = 1.0 - smoothstep( 0.3, uLampRad * 0.52, d2 ); a2 *= a2;
    lampAdd += uLampCol * uLampStrength * 0.45 * a2;

    vec3 to3 = uLampPos3 - wp;
    float d3 = length( to3 );
    float a3 = 1.0 - smoothstep( 0.5, uLampRad, d3 ); a3 *= a3;
    vec3 l3v = normalize( ( viewMatrix * vec4( to3, 0.0 ) ).xyz );
    lampAdd += uLampCol * uLampStrength * a3 * ( 0.55 + 0.45 * max( dot( geometryNormal, l3v ), 0.0 ) );
  }

  if ( uPhoneStrength > 0.001 ) {
    vec3 toP = uPhonePos - wp;
    float dp = length( toP );
    float ap = 1.0 - smoothstep( 0.22, uPhoneRad, dp ); ap *= ap;
    vec3 lpv = normalize( ( viewMatrix * vec4( toP, 0.0 ) ).xyz );
    lampAdd += uPhoneCol * uPhoneStrength * ap * ( 0.65 + 0.35 * max( dot( geometryNormal, lpv ), 0.0 ) );
  }

  reflectedLight.directDiffuse = alb * ( mix( uShadeCol, lit, sunTerm ) * skyK + lampAdd
    + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm ) )
    + uShadeLift * LIFT_K * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse = vec3( 0.0 );
}
#endif
`;

const DECL = `#include <common>
uniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift;
uniform float uLambert; uniform float uSideK; uniform float uTerm;
uniform vec3 uBounce; uniform float uSat;
uniform vec3 uLampPos1; uniform vec3 uLampPos2; uniform vec3 uLampPos3;
uniform vec3 uLampCol; uniform float uLampRad; uniform float uLampStrength;
uniform vec3 uPhonePos; uniform vec3 uPhoneCol; uniform float uPhoneStrength; uniform float uPhoneRad;
varying vec3 vWorldPos;`;

export function twoTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(m: T, liftK = 1): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvec4 wp4 = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\nwp4 = instanceMatrix * wp4;\n#endif\nvWorldPos = ( modelMatrix * wp4 ).xyz;"
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL + `\n#define LIFT_K ${liftK.toFixed(3)}`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + TWO_TONE);
  };
  m.customProgramCacheKey = () => "scroll2amTwoTone_" + liftK.toFixed(3);
  return m;
}

const neutral = (c: number[]) => {
  const x = Math.min(c[0], c[1], c[2]), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  const v = c.map((k) => k - off), peak = Math.max(v[0], v[1], v[2]), S = 0.76;
  if (peak < S) return v;
  const d = 1 - S, np = 1 - (d * d) / (peak + d - S), g = 1 - 1 / (0.15 * (peak - np) + 1);
  return v.map((k) => (k * np) / peak * (1 - g) + np * g);
};

export const untone = (target: THREE.ColorRepresentation, out = new THREE.Color()) => {
  const t = new THREE.Color(target);
  const tt = [t.r, t.g, t.b].map((k) => Math.min(k, 0.985));
  let c = tt.slice();
  for (let i = 0; i < 60; i++) {
    const y = neutral(c);
    c = c.map((k, j) => Math.max(0, k + (tt[j] - y[j])));
  }
  return out.setRGB(c[0], c[1], c[2]);
};
