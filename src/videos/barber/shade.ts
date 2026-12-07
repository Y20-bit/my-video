import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.34, 1.24, 1.08) },
  uShadeCol: { value: new THREE.Vector3(0.40, 0.39, 0.54) },
  uShadeLift: { value: new THREE.Vector3(0.08, 0.075, 0.135) },
  uLambert: { value: 0.36 },
  uSideK: { value: 0.87 },
  uTerm: { value: 0.18 },
  uBounce: { value: new THREE.Vector3(0.11, 0.09, 0.05) },
  uSat: { value: 1.15 },
  uLampPos: { value: new THREE.Vector3(0.0, 3.4, -2.15) },
  uLampPos2: { value: new THREE.Vector3(0.0, 2.35, -3.55) },
  uLampPos3: { value: new THREE.Vector3(1.8, 3.15, 3.65) },
  uLampCol: { value: new THREE.Vector3(1.68, 1.36, 0.86) },
  uLampRad: { value: 7.5 },
  uLampStrength: { value: 0.92 },
};

export const CHAR = {
  uCharTint: { value: new THREE.Vector3(1.0, 0.96, 0.92) },
  uCharShade: { value: 0.90 },
  uGrad: { value: 0.08 },
  uBodyGrad: { value: 0.19 },
  uSideTint: { value: new THREE.Vector3(0.90, 0.90, 0.98) },
  uCardLampPos: { value: new THREE.Vector3(0.0, 3.4, -2.15) },
  uCardLampPos2: { value: new THREE.Vector3(0.0, 2.35, -3.55) },
  uCardLampPos3: { value: new THREE.Vector3(1.8, 3.15, 3.65) },
  uCardLampCol: { value: new THREE.Vector3(1.68, 1.36, 0.86) },
  uCardLampRad: { value: 7.5 },
  uCardLampStrength: { value: 0.92 },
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

  // Reflect world Z across mirror plane (Z = -4.0) so mirror chamber receives identical warm shop lamps!
  vec3 wp = vWorldPos;
  if ( wp.z < -4.0 ) wp.z = -8.0 - wp.z;

  vec3 lampAdd = vec3( 0.0 );
  if ( uLampStrength > 0.001 ) {
    vec3 toLampW = uLampPos - wp;
    float dLamp = length( toLampW );
    float att = 1.0 - smoothstep( 0.7, uLampRad, dLamp );
    att *= att;
    vec3 lampV = normalize( ( viewMatrix * vec4( toLampW, 0.0 ) ).xyz );
    float lndl = max( dot( geometryNormal, lampV ), 0.0 );
    lampAdd += uLampCol * uLampStrength * att * ( 0.55 + 0.45 * lndl );

    vec3 toLamp2 = uLampPos2 - wp;
    float dLamp2 = length( toLamp2 );
    float att2 = 1.0 - smoothstep( 0.6, uLampRad * 0.75, dLamp2 );
    att2 *= att2;
    lampAdd += uLampCol * uLampStrength * 0.52 * att2;

    if ( wp.z < 5.35 ) {
      vec3 toLamp3 = uLampPos3 - wp;
      float dLamp3 = length( toLamp3 );
      float att3 = 1.0 - smoothstep( 0.6, uLampRad * 0.85, dLamp3 );
      att3 *= att3;
      vec3 lamp3V = normalize( ( viewMatrix * vec4( toLamp3, 0.0 ) ).xyz );
      float l3ndl = max( dot( geometryNormal, lamp3V ), 0.0 );
      lampAdd += uLampCol * uLampStrength * 0.88 * att3 * ( 0.55 + 0.45 * l3ndl );
    }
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
uniform vec3 uLampPos; uniform vec3 uLampPos2; uniform vec3 uLampPos3; uniform vec3 uLampCol; uniform float uLampRad; uniform float uLampStrength;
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
  m.customProgramCacheKey = () => "barberTwoTone_" + liftK.toFixed(3);
  return m;
}

export const GRAD_K = 5.5;
export const GRAD_KB = 1.6;
export const TINT_K = 0.55;

const CARD = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );
outgoingLight = diffuseColor.rgb * tintK;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = sign( sunV.x ) * smoothstep( 0.0, 0.35, abs( sunV.x ) );
  float head = smoothstep( 0.565, 0.6, vMapUv.y );
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 );
  float t = uu * side;
  float g = mix( uBodyGrad * uGradKB, min( uGrad * uGradK, 0.4 ), head );
  float dark = smoothstep( -0.15, 0.9, -t );
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * clamp( g / max( min( uGrad * uGradK, 0.4 ), 1e-3 ), 0.0, 1.5 ) * 0.5 );
  float top = 1.0 + 0.05 * clamp( ( vMapUv.y - 0.69 ) / 0.11, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.04 * smoothstep( 0.0, 0.9, t );

  vec3 cwp = vCardWorldPos;
  if ( cwp.z < -4.0 ) cwp.z = -8.0 - cwp.z;

  vec3 cardLamp = vec3( 1.0 );
  if ( uCardLampStrength > 0.001 ) {
    float dL3 = cwp.z < 5.35 ? length( uCardLampPos3 - cwp ) : 99.0;
    float dL = min( min( length( uCardLampPos - cwp ), length( uCardLampPos2 - cwp ) ), dL3 );
    float att = 1.0 - smoothstep( 0.8, uCardLampRad, dL );
    att *= att;
    cardLamp = mix( vec3( 0.88, 0.90, 1.02 ), vec3( 1.18, 1.08, 0.92 ), att );
  }

  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift * cardLamp * uGain;
  #ifdef USE_MAP
  {
    float warm = smoothstep( 0.2, 0.4, 1.0 - uCharTint.b );
    float sl = length( sunV.xy );
    vec2 d2 = sunV.xy / max( sl, 1e-4 );
    vec2 duv = 2.0 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) );
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) );
    float skin = step( 0.5, c1.a ) * step( 0.3, c1.r ) * step( c1.b + 0.12, c1.r ) * step( c1.g, c1.r + 0.02 );
    float torso = step( 0.27, vMapUv.y ) * step( vMapUv.y, 0.57 ) * step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    float rim = warm * smoothstep( 0.1, 0.4, sl ) * edge * max( skin * head, torso ) * mix( 0.6, 1.0, sunVis );
    outgoingLight += vec3( 0.95, 0.52, 0.16 ) * rim;
  }
  #endif
}
#endif
`;

const CARD_DECL = `#include <common>
uniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;
uniform float uGradK; uniform float uGradKB; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform float uPx;
uniform vec3 uCardLampPos; uniform vec3 uCardLampPos2; uniform vec3 uCardLampPos3; uniform vec3 uCardLampCol; uniform float uCardLampRad; uniform float uCardLampStrength;
varying vec3 vCardWorldPos;`;

export const CARD_K = {
  uGradK: { value: GRAD_K },
  uGradKB: { value: GRAD_KB },
  uTintK: { value: TINT_K },
  uNorm: { value: 0.7 },
  uGain: { value: 1.05 },
  uPx: { value: 1.0 },
};

export function cardShade<T extends THREE.MeshLambertMaterial>(m: T): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR, CARD_K);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCardWorldPos;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvCardWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", CARD_DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_maps>", "")
      .replace("#include <opaque_fragment>", CARD + "\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "barberCardShade_v1";
  return m;
}

export function unlitSign(map: THREE.Texture, boost = 0.92): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ map });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      `outgoingLight *= ${boost.toFixed(3)};\n#include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => "barberUnlitSign_" + boost.toFixed(3);
  return m;
}
