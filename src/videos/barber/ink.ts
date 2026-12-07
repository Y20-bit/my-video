import * as THREE from "three";
import { Pass } from "postprocessing";

/** Layer 3: 2D character cards, contact shadows, sky dome, clouds, transparent glass, and FX cards never receive world ink. */
export const NOINK = 3;

export type InkOptions = {
  color?: THREE.ColorRepresentation;
  strength?: number;
  widthNear?: number;
  widthFar?: number;
  distNear?: number;
  distFar?: number;
  creaseScale?: number;
  depthLo?: number;
  depthHi?: number;
  angleLo?: number;
  angleHi?: number;
  concaveGain?: number;
  farOpacity?: number;
  fadeNear?: number;
  fadeFar?: number;
};

const DEF: Required<InkOptions> = {
  color: "#0b0a0c",
  strength: 0.98,
  widthNear: 4.5,
  widthFar: 2.8,
  distNear: 5,
  distFar: 90,
  creaseScale: 0.78,
  depthLo: 0.014,
  depthHi: 0.038,
  angleLo: 34,
  angleHi: 52,
  concaveGain: 0.72,
  farOpacity: 0.88,
  fadeNear: 150,
  fadeFar: 420,
};

const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const NORMAL_VERT = /* glsl */ `
#include <common>
uniform mat3 cutUv;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  vN = transformedNormal;
  vCut = (cutUv * vec3(uv, 1.0)).xy;
  #include <begin_vertex>
  #include <project_vertex>
  vV = mvPosition.xyz;
}`;

const NORMAL_FRAG = /* glsl */ `
uniform sampler2D tCut;
uniform float cut;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  if (cut > 0.0 && texture2D(tCut, vCut).a < cut) discard;
  vec3 n;
  if (dot(vN, vN) < 1e-8) {
    n = normalize(cross(dFdx(vV), dFdy(vV)));
  } else {
    n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  }
  gl_FragColor = vec4(n, 1.0);
}`;

const MASK_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform sampler2D tMainDepth;
uniform vec2 texel;
uniform float pxScale;
uniform float cNear;
uniform float cFar;
uniform float p00;
uniform float p11;
uniform float wNear;
uniform float wFar;
uniform float dNear;
uniform float dFar;
uniform float creaseScale;
uniform float depthLo;
uniform float depthHi;
uniform float cosLo;
uniform float cosHi;
uniform float concaveGain;
uniform float farOpacity;
uniform float fadeNear;
uniform float fadeFar;
uniform float strength;
uniform float useMain;
uniform vec2 fogRange;
uniform float fogStart;
varying vec2 vUv;

const vec2 STEP[4] = vec2[4](vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0), vec2(1.0, -1.0));
const float SLEN[4] = float[4](1.0, 1.0, 1.41421356, 1.41421356);
#define RMAX 8

float dist(sampler2D t, vec2 uv) {
  return -perspectiveDepthToViewZ(textureLod(t, uv, 0.0).x, cNear, cFar);
}

vec3 viewPos(vec2 uv, float d) {
  vec2 n = uv * 2.0 - 1.0;
  return vec3(n.x * d / p00, n.y * d / p11, -d);
}

float crease(vec3 n0, vec3 P0, float zc, vec2 uq, float zq) {
  vec4 nq = textureLod(tNormal, uq, 0.0);
  if (nq.a < 0.5 || abs(zq - zc) > zc * depthLo) return 0.0;
  float k = 1.0 - smoothstep(cosHi, cosLo, dot(n0, nq.xyz));
  if (dot(viewPos(uq, zq) - P0, n0) > 0.0) k *= concaveGain;
  return k;
}

void main() {
  vec4 nc = textureLod(tNormal, vUv, 0.0);
  if (nc.a < 0.5) { gl_FragColor = vec4(0.0); return; }
  float zc = dist(tDepth, vUv);

  if (useMain > 0.5) {
    float zm = dist(tMainDepth, vUv);
    zm = min(zm, dist(tMainDepth, vUv + vec2(texel.x, 0.0)));
    zm = min(zm, dist(tMainDepth, vUv - vec2(texel.x, 0.0)));
    zm = min(zm, dist(tMainDepth, vUv + vec2(0.0, texel.y)));
    zm = min(zm, dist(tMainDepth, vUv - vec2(0.0, texel.y)));
    if (zm < zc * 0.985 - 0.03) { gl_FragColor = vec4(0.0); return; }
  }

  float t = clamp(log(max(zc, dNear) / dNear) / log(dFar / dNear), 0.0, 1.0);
  float w = mix(wNear, wFar, t) * pxScale;
  float hc = 0.5 * w * creaseScale;
  float Wc = 1.0 / max(zc, 0.05);
  vec3 n0 = nc.xyz;
  vec3 P0 = viewPos(vUv, zc);

  float eD = 0.0;
  float eN = 0.0;
  for (int a = 0; a < 4; a++) {
    for (int r = 1; r <= RMAX; r++) {
      vec2 o = STEP[a] * texel * float(r);
      float d = (float(r) - 0.5) * SLEN[a];

      float cov = clamp(w - d + 0.5, 0.0, 1.0);
      if (cov > 0.0) {
        float zp = dist(tDepth, vUv + o);
        float zm = dist(tDepth, vUv - o);
        float k = smoothstep(depthLo, depthHi, (max(zp, zm) - zc) * Wc);
        eD = max(eD, cov * k);
      }

      float cc = clamp(hc - d + 0.5, 0.0, 1.0);
      if (cc > 0.0) {
        float zp = dist(tDepth, vUv + o);
        float zm = dist(tDepth, vUv - o);
        float k = max(crease(n0, P0, zc, vUv + o, zp), crease(n0, P0, zc, vUv - o, zm));
        eN = max(eN, cc * k);
      }
    }
  }

  float ink = max(eD, eN);
  ink *= mix(1.0, farOpacity, t);
  ink *= 1.0 - smoothstep(fadeNear, fadeFar, zc);
  if (fogRange.y > fogRange.x) {
    float f = clamp((zc - fogRange.x) / (fogRange.y - fogRange.x), 0.0, 1.0);
    ink *= 1.0 - max(0.0, f - fogStart) / max(1.0 - fogStart, 0.001) * 0.45;
  }
  gl_FragColor = vec4(clamp(ink * strength, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

const COMP_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tBase;
uniform sampler2D tInk;
uniform sampler2D tDepth;
uniform vec2 texel;
uniform vec3 inkCol;
uniform vec3 fogCol;
uniform vec2 fogRange;
uniform float fogStart;
uniform float cNear;
uniform float cFar;
varying vec2 vUv;

float inkAt(vec2 uv) { return textureLod(tInk, uv, 0.0).r; }

void main() {
  vec4 base = textureLod(tBase, vUv, 0.0);
  float c = inkAt(vUv);
  float a = max(c, 0.25 * (inkAt(vUv + vec2(texel.x, 0.0)) + inkAt(vUv - vec2(texel.x, 0.0)) + inkAt(vUv + vec2(0.0, texel.y)) + inkAt(vUv - vec2(0.0, texel.y))));
  vec3 col = inkCol;
  if (fogRange.y > fogRange.x) {
    float zc = -perspectiveDepthToViewZ(textureLod(tDepth, vUv, 0.0).x, cNear, cFar);
    float f = clamp((zc - fogRange.x) / (fogRange.y - fogRange.x), 0.0, 1.0);
    float ft = max(0.0, f - fogStart) / max(1.0 - fogStart, 0.001) * 0.30;
    col = mix(inkCol, fogCol, ft);
  }
  vec3 g = pow(max(base.rgb, vec3(1e-6)), vec3(1.0 / 2.2));
  vec3 colG = pow(max(col, vec3(1e-6)), vec3(1.0 / 2.2));
  gl_FragColor = vec4(pow(max(mix(g, colG, a), vec3(1e-6)), vec3(2.2)), base.a);
}`;

const COPY_FRAG = /* glsl */ `
uniform sampler2D tSrc;
varying vec2 vUv;
void main() {
  gl_FragColor = textureLod(tSrc, vUv, 0.0);
}`;

function fsQuad(frag: string, uniforms: Record<string, THREE.IUniform>): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: FS_VERT,
    fragmentShader: frag,
    depthTest: false,
    depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  return m;
}

export class InkPass extends Pass {
  private opt: Required<InkOptions>;
  private inkCol = new THREE.Color();
  private fogCol = new THREE.Color();
  private geoRT: THREE.WebGLRenderTarget;
  private maskRT: THREE.WebGLRenderTarget;
  private compRT: THREE.WebGLRenderTarget;
  private normMats = new Map<string, THREE.ShaderMaterial>();
  private cutDummy: THREE.DataTexture;
  private maskScene = new THREE.Scene();
  private compScene = new THREE.Scene();
  private copyScene = new THREE.Scene();
  private fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private maskMat: THREE.ShaderMaterial;
  private compMat: THREE.ShaderMaterial;
  private copyMat: THREE.ShaderMaterial;
  private geoMask = new THREE.Layers();
  private w = 1;
  private h = 1;

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, opt: InkOptions = {}) {
    super("InkPass", scene, camera);
    this.needsSwap = false;
    this.needsDepthTexture = true;
    this.opt = { ...DEF, ...opt };
    this.inkCol.set(this.opt.color).convertSRGBToLinear();

    const depthTex = new THREE.DepthTexture(1, 1);
    depthTex.type = THREE.UnsignedIntType;
    depthTex.minFilter = THREE.NearestFilter;
    depthTex.magFilter = THREE.NearestFilter;

    this.geoRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
      depthTexture: depthTex,
    });
    this.maskRT = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });
    this.compRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: false,
    });

    this.cutDummy = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.cutDummy.needsUpdate = true;

    const toCos = (deg: number) => Math.cos((deg * Math.PI) / 180);
    const maskQuad = fsQuad(MASK_FRAG, {
      tNormal: { value: this.geoRT.texture },
      tDepth: { value: this.geoRT.depthTexture },
      tMainDepth: { value: null },
      texel: { value: new THREE.Vector2(1, 1) },
      pxScale: { value: 1 },
      cNear: { value: 0.2 },
      cFar: { value: 360 },
      p00: { value: 1 },
      p11: { value: 1 },
      wNear: { value: this.opt.widthNear },
      wFar: { value: this.opt.widthFar },
      dNear: { value: this.opt.distNear },
      dFar: { value: this.opt.distFar },
      creaseScale: { value: this.opt.creaseScale },
      depthLo: { value: this.opt.depthLo },
      depthHi: { value: this.opt.depthHi },
      cosLo: { value: toCos(this.opt.angleLo) },
      cosHi: { value: toCos(this.opt.angleHi) },
      concaveGain: { value: this.opt.concaveGain },
      farOpacity: { value: this.opt.farOpacity },
      fadeNear: { value: this.opt.fadeNear },
      fadeFar: { value: this.opt.fadeFar },
      strength: { value: this.opt.strength },
      useMain: { value: 0 },
      fogRange: { value: new THREE.Vector2(0, 0) },
      fogStart: { value: 0.45 },
    });
    this.maskMat = maskQuad.material as THREE.ShaderMaterial;
    this.maskScene.add(maskQuad);

    const compQuad = fsQuad(COMP_FRAG, {
      tBase: { value: null },
      tInk: { value: this.maskRT.texture },
      tDepth: { value: this.geoRT.depthTexture },
      texel: { value: new THREE.Vector2(1, 1) },
      inkCol: { value: new THREE.Vector3(this.inkCol.r, this.inkCol.g, this.inkCol.b) },
      fogCol: { value: new THREE.Vector3(0, 0, 0) },
      fogRange: { value: new THREE.Vector2(0, 0) },
      fogStart: { value: 0.45 },
      cNear: { value: 0.2 },
      cFar: { value: 360 },
    });
    this.compMat = compQuad.material as THREE.ShaderMaterial;
    this.compScene.add(compQuad);

    const copyQuad = fsQuad(COPY_FRAG, {
      tSrc: { value: this.compRT.texture },
    });
    this.copyMat = copyQuad.material as THREE.ShaderMaterial;
    this.copyScene.add(copyQuad);

    this.geoMask.set(0);
    this.geoMask.enable(1);
    this.geoMask.enable(2);
  }

  set(o: Partial<InkOptions>) {
    Object.assign(this.opt, o);
    const u = this.maskMat.uniforms;
    u.wNear.value = this.opt.widthNear;
    u.wFar.value = this.opt.widthFar;
    u.dNear.value = this.opt.distNear;
    u.dFar.value = this.opt.distFar;
    u.creaseScale.value = this.opt.creaseScale;
    u.depthLo.value = this.opt.depthLo;
    u.depthHi.value = this.opt.depthHi;
    u.cosLo.value = Math.cos((this.opt.angleLo * Math.PI) / 180);
    u.cosHi.value = Math.cos((this.opt.angleHi * Math.PI) / 180);
    u.concaveGain.value = this.opt.concaveGain;
    u.farOpacity.value = this.opt.farOpacity;
    u.fadeNear.value = this.opt.fadeNear;
    u.fadeFar.value = this.opt.fadeFar;
    u.strength.value = this.opt.strength;
    if (o.color !== undefined) {
      this.inkCol.set(this.opt.color).convertSRGBToLinear();
      (this.compMat.uniforms.inkCol.value as THREE.Vector3).set(this.inkCol.r, this.inkCol.g, this.inkCol.b);
    }
  }

  setSize(w: number, h: number) {
    this.w = Math.max(1, Math.round(w));
    this.h = Math.max(1, Math.round(h));
    this.geoRT.setSize(this.w, this.h);
    this.maskRT.setSize(this.w, this.h);
    this.compRT.setSize(this.w, this.h);
    const tx = new THREE.Vector2(1 / this.w, 1 / this.h);
    this.maskMat.uniforms.texel.value.copy(tx);
    this.compMat.uniforms.texel.value.copy(tx);
    this.maskMat.uniforms.pxScale.value = this.h / 1920;
  }

  setDepthTexture(t: THREE.Texture) {
    this.maskMat.uniforms.tMainDepth.value = t;
    this.maskMat.uniforms.useMain.value = t ? 1 : 0;
  }

  private normMat(m: THREE.Material): THREE.ShaderMaterial {
    const anyM = m as unknown as {
      side?: THREE.Side;
      alphaTest?: number;
      map?: THREE.Texture | null;
      transparent?: boolean;
    };
    const cut = !anyM.transparent && (anyM.alphaTest ?? 0) > 0 && anyM.map ? anyM.alphaTest! : 0;
    const key = `${anyM.side ?? THREE.FrontSide}_${cut > 0 ? anyM.map!.id : 0}`;
    let nm = this.normMats.get(key);
    if (!nm) {
      nm = new THREE.ShaderMaterial({
        uniforms: {
          tCut: { value: cut > 0 ? anyM.map! : this.cutDummy },
          cut: { value: cut },
          cutUv: { value: new THREE.Matrix3() },
        },
        vertexShader: NORMAL_VERT,
        fragmentShader: NORMAL_FRAG,
        side: anyM.side ?? THREE.FrontSide,
      });
      this.normMats.set(key, nm);
    }
    if (cut > 0 && anyM.map) {
      anyM.map.updateMatrix();
      (nm.uniforms.cutUv.value as THREE.Matrix3).copy(anyM.map.matrix);
    }
    return nm;
  }

  render(renderer: THREE.WebGLRenderer, input: THREE.WebGLRenderTarget) {
    const cam = this.camera as THREE.PerspectiveCamera;
    const savedMask = cam.layers.mask;
    const savedBg = this.scene.background;
    const savedFog = this.scene.fog;
    const savedOverride = this.scene.overrideMaterial;
    const savedTarget = renderer.getRenderTarget();
    const savedAutoClear = renderer.autoClear;
    const savedClearAlpha = renderer.getClearAlpha();
    const savedClearCol = new THREE.Color();
    renderer.getClearColor(savedClearCol);

    const hidden: Array<{ m: THREE.Mesh; mat: THREE.Material | THREE.Material[] }> = [];
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.visible || (m.layers.mask & this.geoMask.mask) === 0) return;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!mat) return;
      if ((mat as THREE.Material).transparent) {
        m.visible = false;
        hidden.push({ m, mat: m.material });
        return;
      }
      hidden.push({ m, mat: m.material });
      m.material = this.normMat(mat);
    });

    this.scene.background = null;
    this.scene.fog = null;
    this.scene.overrideMaterial = null;
    cam.layers.mask = this.geoMask.mask;
    renderer.setRenderTarget(this.geoRT);
    renderer.autoClear = true;
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, false);
    renderer.render(this.scene, cam);

    for (const h of hidden) {
      h.m.visible = true;
      h.m.material = h.mat;
    }
    this.scene.background = savedBg;
    this.scene.fog = savedFog;
    this.scene.overrideMaterial = savedOverride;
    cam.layers.mask = savedMask;

    const um = this.maskMat.uniforms;
    const uc = this.compMat.uniforms;
    um.cNear.value = uc.cNear.value = cam.near;
    um.cFar.value = uc.cFar.value = cam.far;
    um.p00.value = cam.projectionMatrix.elements[0];
    um.p11.value = cam.projectionMatrix.elements[5];
    if (savedFog instanceof THREE.Fog) {
      (um.fogRange.value as THREE.Vector2).set(savedFog.near, savedFog.far);
      (uc.fogRange.value as THREE.Vector2).set(savedFog.near, savedFog.far);
      this.fogCol.copy(savedFog.color);
      (uc.fogCol.value as THREE.Vector3).set(this.fogCol.r, this.fogCol.g, this.fogCol.b);
    } else {
      (um.fogRange.value as THREE.Vector2).set(0, 0);
      (uc.fogRange.value as THREE.Vector2).set(0, 0);
    }

    renderer.setRenderTarget(this.maskRT);
    renderer.setClearColor(0x000000, 1);
    renderer.clear(true, false, false);
    renderer.render(this.maskScene, this.fsCam);

    this.compMat.uniforms.tBase.value = input.texture;
    renderer.setRenderTarget(this.compRT);
    renderer.clear(true, false, false);
    renderer.render(this.compScene, this.fsCam);

    renderer.setRenderTarget(input);
    renderer.clear(true, false, false);
    renderer.render(this.copyScene, this.fsCam);

    renderer.autoClear = savedAutoClear;
    renderer.setClearColor(savedClearCol, savedClearAlpha);
    renderer.setRenderTarget(savedTarget);
  }

  dispose() {
    this.geoRT.dispose();
    this.maskRT.dispose();
    this.compRT.dispose();
    this.cutDummy.dispose();
    this.maskMat.dispose();
    this.compMat.dispose();
    this.copyMat.dispose();
    for (const m of this.normMats.values()) m.dispose();
    super.dispose();
  }
}
