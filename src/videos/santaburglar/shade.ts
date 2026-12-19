import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.52, 1.44, 1.30) },
  uShadeCol: { value: new THREE.Vector3(0.42, 0.44, 0.68) },
  uShadeLift: { value: new THREE.Vector3(0.05, 0.05, 0.11) },
  uLambert: { value: 0.36 },
  uSideK: { value: 0.84 },
  uTerm: { value: 0.18 },
  uBounce: { value: new THREE.Vector3(0.10, 0.06, 0.02) },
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
  throw new Error("santaburglar/shade.ts: three lights_fragment_begin pattern changed");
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
  // Preserve real colored local point lights (fireplace, lamps, alarm strobe, TV glow, jet burners)
  vec3 localLights = max( reflectedLight.directDiffuse - directionalLights[ 0 ].color * ndl, vec3( 0.0 ) );
  reflectedLight.directDiffuse = alb * ( mix( uShadeCol, lit, sunTerm ) * skyK
    + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm )
    + localLights * 0.62 )
    + uShadeLift * LIFT_K * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse *= 0.20;
}
#endif
`;

const DECL =
  "#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm; uniform vec3 uBounce; uniform float uSat;";

/** Stylized two-tone shader (preserves Phong specular highlights on wet roads, metal, glass). */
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
  m.customProgramCacheKey = () => "sb_twoTone_" + liftK.toFixed(3);
  return m;
}

/** Convert any Standard/Basic/Lambert/Phong GLB material into stylized two-tone (with teal foliage fix). */
export function stylizeMaterial(src: THREE.Material): THREE.Material {
  const name = (src.name || "").toLowerCase();
  if (src instanceof THREE.MeshBasicMaterial) {
    return src;
  }
  const std = src as THREE.MeshStandardMaterial;
  const col = std.color ? std.color.clone() : new THREE.Color("#d8d0c4");

  // Recolor default Kenney teal foliage/leaves into natural winter pine green
  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
  const looksTeal = hsl.h > 0.42 && hsl.h < 0.56 && hsl.s > 0.22;
  if (looksTeal || name.includes("leaf") || name.includes("foliage") || name.includes("pine") || name.includes("needle")) {
    if (hsl.l > 0.72) {
      col.set("#eef4ff"); // snow cap preserved
    } else if (looksTeal) {
      col.setHSL(0.35, Math.min(0.62, hsl.s * 0.95), Math.max(0.22, Math.min(0.42, hsl.l)));
    }
  }

  // Keep slight glossy specular on metal/glass/ceramic/TV screen/chrome
  const isGlossy =
    (typeof std.metalness === "number" && std.metalness > 0.35) ||
    (typeof std.roughness === "number" && std.roughness < 0.42) ||
    name.includes("metal") ||
    name.includes("glass") ||
    name.includes("screen") ||
    name.includes("chrome") ||
    name.includes("brass") ||
    name.includes("lamp");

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
        specular: new THREE.Color("#b8c8dc"),
        shininess: 68,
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
