import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.18, 1.24, 1.48) },
  uShadeCol: { value: new THREE.Vector3(0.24, 0.28, 0.56) },
  uShadeLift: { value: new THREE.Vector3(0.04, 0.05, 0.12) },
  uLambert: { value: 0.36 },
  uSideK: { value: 0.84 },
  uTerm: { value: 0.18 },
  uBounce: { value: new THREE.Vector3(0.06, 0.05, 0.09) },
  uSat: { value: 1.08 },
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
  throw new Error("toetable/shade.ts: three lights_fragment_begin pattern changed");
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
  // Preserve real colored local point lights (red 2 AM clock, warm lamps, golden aura, cyan energy sword!)
  vec3 localLights = max( reflectedLight.directDiffuse - directionalLights[ 0 ].color * ndl, vec3( 0.0 ) );
  reflectedLight.directDiffuse = alb * ( mix( uShadeCol, lit, sunTerm ) * skyK
    + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm )
    + localLights * 0.72 )
    + uShadeLift * LIFT_K * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse *= 0.20;
}
#endif
`;

const DECL =
  "#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm; uniform vec3 uBounce; uniform float uSat;";

/** Stylized two-tone shader (supports real local golden/cyan anime lights + soft moonlight shadows). */
export function twoTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(
  m: T,
  liftK = 1.0
): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL + `\n#define LIFT_K ${liftK.toFixed(3)}`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + TWO_TONE);
  };
  m.customProgramCacheKey = () => "tt_twoTone_" + liftK.toFixed(3);
  return m;
}

/** Convert any GLB material into stylized two-tone, recoloring Kenney teal foliage to natural midnight greens. */
export function stylizeMaterial(src: THREE.Material): THREE.Material {
  const name = (src.name || "").toLowerCase();
  if (src instanceof THREE.MeshBasicMaterial) {
    return src;
  }
  const std = src as THREE.MeshStandardMaterial;
  const col = std.color ? std.color.clone() : new THREE.Color("#d8d0c4");

  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
  const looksTeal = hsl.h > 0.41 && hsl.h < 0.56 && hsl.s > 0.20;
  if (
    looksTeal ||
    name.includes("leaf") ||
    name.includes("leaves") ||
    name.includes("foliage") ||
    name.includes("bush") ||
    name.includes("grass")
  ) {
    col.setHSL(0.31, Math.min(0.58, Math.max(0.36, hsl.s)), Math.max(0.22, Math.min(0.42, hsl.l)));
  }

  const isGlossy =
    (typeof std.metalness === "number" && std.metalness > 0.35) ||
    (typeof std.roughness === "number" && std.roughness < 0.42) ||
    name.includes("metal") ||
    name.includes("glass") ||
    name.includes("screen") ||
    name.includes("chrome") ||
    name.includes("brass") ||
    name.includes("wood") ||
    name.includes("table");

  const mat = isGlossy
    ? new THREE.MeshPhongMaterial({
        name: src.name,
        color: col,
        map: std.map ?? null,
        transparent: std.transparent,
        opacity: std.opacity,
        alphaTest: std.alphaTest,
        side: std.side,
        emissive: std.emissive ? std.emissive.clone() : new THREE.Color(0x000000),
        emissiveIntensity: std.emissiveIntensity ?? 0,
        specular: new THREE.Color(name.includes("wood") || name.includes("table") ? "#ffe5c2" : "#b8d0e8"),
        shininess: name.includes("wood") || name.includes("table") ? 42 : 76,
      })
    : new THREE.MeshLambertMaterial({
        name: src.name,
        color: col,
        map: std.map ?? null,
        transparent: std.transparent,
        opacity: std.opacity,
        alphaTest: std.alphaTest,
        side: std.side,
        emissive: std.emissive ? std.emissive.clone() : new THREE.Color(0x000000),
        emissiveIntensity: std.emissiveIntensity ?? 0,
      });

  if (mat.map) {
    mat.map.colorSpace = THREE.SRGBColorSpace;
    mat.map.anisotropy = 8;
  }

  if (!mat.transparent) {
    twoTone(mat, 1.0);
  }
  return mat;
}
