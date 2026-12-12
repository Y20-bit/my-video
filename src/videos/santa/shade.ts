import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.5, 1.44, 1.32) },
  uShadeCol: { value: new THREE.Vector3(0.55, 0.56, 0.78) },
  uShadeLift: { value: new THREE.Vector3(0.06, 0.06, 0.12) },
  uLambert: { value: 0.35 },
  uSideK: { value: 0.85 },
  uTerm: { value: 0.2 },
  uBounce: { value: new THREE.Vector3(0.08, 0.04, 0.01) },
  uSat: { value: 1.06 },
};

export const CHAR = {
  uCharTint: { value: new THREE.Vector3(1, 0.94, 0.92) },
  uCharShade: { value: 0.88 },
  uGrad: { value: 0.08 },
  uBodyGrad: { value: 0.2 },
  uSideTint: { value: new THREE.Vector3(0.92, 0.9, 0.96) },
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
  throw new Error("shade.ts: three lights_fragment_begin pattern changed");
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
  // Include warm local point-light contribution (fireplace / lamp sconce / Rudolph nose) naturally atop stylized two-tone
  vec3 localLights = max( reflectedLight.directDiffuse - directionalLights[ 0 ].color * ndl, vec3( 0.0 ) );
  reflectedLight.directDiffuse = alb * ( mix( uShadeCol, lit, sunTerm ) * skyK
    + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm )
    + localLights * 0.42 )
    + uShadeLift * LIFT_K * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse *= 0.25;
}
#endif
`;

const DECL =
  "#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm; uniform vec3 uBounce; uniform float uSat;";

export function twoTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(
  m: T,
  liftK = 1
): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL + `\n#define LIFT_K ${liftK.toFixed(3)}`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + TWO_TONE);
  };
  m.customProgramCacheKey = () => "santa_twoTone_" + liftK.toFixed(3);
  return m;
}

export function applyWorldShadingToTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || mesh.userData.noShadeHook) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      if (
        (m instanceof THREE.MeshPhongMaterial || m instanceof THREE.MeshLambertMaterial) &&
        !m.userData.shadedHook &&
        !m.transparent
      ) {
        m.userData.shadedHook = true;
        twoTone(m, 1.0);
      }
    });
  });
}
