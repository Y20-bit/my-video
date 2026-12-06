import { BlendFunction, Effect } from "postprocessing";
import { Uniform, Vector2, Vector3 } from "three";
import { LightMode } from "./lights";

const FRAG = /* glsl */ `
uniform float gradeKy[7];
uniform float gradeKm[7];
uniform vec3 gradeSat;
uniform vec3 gradeTintS;
uniform vec3 gradeTintM;
uniform vec3 gradeTintH;
uniform vec2 gradeVig;
uniform float gradeAmount;

vec3 gradeEncode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
vec3 gradeDecode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
float gradeHermite(float v, float x0, float x1, float y0, float y1, float m0, float m1) {
  float h = x1 - x0, t = clamp((v - x0) / h, 0.0, 1.0), t2 = t * t, t3 = t2 * t;
  return (2.0 * t3 - 3.0 * t2 + 1.0) * y0 + (t3 - 2.0 * t2 + t) * h * m0 + (-2.0 * t3 + 3.0 * t2) * y1 + (t3 - t2) * h * m1;
}
float gradeCurve(float v) {
  v = clamp(v, 0.0, 1.0);
  if (v < 0.1)  return gradeHermite(v, 0.0, 0.1, gradeKy[0], gradeKy[1], gradeKm[0], gradeKm[1]);
  if (v < 0.25) return gradeHermite(v, 0.1, 0.25, gradeKy[1], gradeKy[2], gradeKm[1], gradeKm[2]);
  if (v < 0.5)  return gradeHermite(v, 0.25, 0.5, gradeKy[2], gradeKy[3], gradeKm[2], gradeKm[3]);
  if (v < 0.75) return gradeHermite(v, 0.5, 0.75, gradeKy[3], gradeKy[4], gradeKm[3], gradeKm[4]);
  if (v < 0.9)  return gradeHermite(v, 0.75, 0.9, gradeKy[4], gradeKy[5], gradeKm[4], gradeKm[5]);
  return gradeHermite(v, 0.9, 1.0, gradeKy[5], gradeKy[6], gradeKm[5], gradeKm[6]);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 src = gradeEncode(inputColor.rgb);
  vec3 c = vec3(gradeCurve(src.r), gradeCurve(src.g), gradeCurve(src.b));
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  float y = dot(c, W);
  float wS = 1.0 - smoothstep(0.0, 0.55, y);
  float wH = smoothstep(0.45, 1.0, y);
  float wM = max(0.0, 1.0 - wS - wH);
  float s = gradeSat.y + (gradeSat.x - gradeSat.y) * wS + (gradeSat.z - gradeSat.y) * wH;
  c = vec3(y) + s * (c - vec3(y));
  c += wS * gradeTintS + wM * gradeTintM + wH * gradeTintH;
  vec2 p = uv * 2.0 - 1.0;
  float r = length(p) * 0.70710678;
  c *= 1.0 - gradeVig.x * smoothstep(gradeVig.y, 1.0, r);
  c = clamp(c, 0.0, 1.0);
  outputColor = vec4(gradeDecode(mix(src, c, gradeAmount)), inputColor.a);
}`;

const E_CB: [number, number, number] = [0.0, -0.18733, 1.8556];
const E_CR: [number, number, number] = [1.5748, -0.46813, 0.0];
export const tintRGB = (cb: number, cr: number) =>
  new Vector3(cb * E_CB[0] + cr * E_CR[0], cb * E_CB[1] + cr * E_CR[1], cb * E_CB[2] + cr * E_CR[2]);

export const KX = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
export function monoTangents(ky: number[]): number[] {
  const n = KX.length;
  const h: number[] = [];
  const d: number[] = [];
  const m = new Array(n).fill(0);
  for (let k = 0; k < n - 1; k++) {
    h.push(KX[k + 1] - KX[k]);
    d.push((ky[k + 1] - ky[k]) / h[k]);
  }
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let k = 1; k < n - 1; k++) {
    if (d[k - 1] * d[k] <= 0) {
      m[k] = 0;
      continue;
    }
    const w1 = 2 * h[k] + h[k - 1];
    const w2 = h[k] + 2 * h[k - 1];
    m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
  }
  return m;
}

export type GradeParams = {
  ky: number[];
  sat: [number, number, number];
  tintS: [number, number];
  tintM: [number, number];
  tintH: [number, number];
  vig: [number, number];
};

export const GRADES: Record<LightMode, GradeParams> = {
  classroom: {
    ky: [0, 0.095, 0.258, 0.520, 0.790, 0.946, 1],
    sat: [1.06, 1.18, 1.08],
    tintS: [0.010, 0.004],
    tintM: [0.002, 0.003],
    tintH: [-0.002, 0.002],
    vig: [0.23, 0.34],
  },
  doom: {
    ky: [0, 0.125, 0.290, 0.550, 0.800, 0.950, 1],
    sat: [1.00, 1.10, 1.02],
    tintS: [0.022, -0.008],
    tintM: [0.012, -0.004],
    tintH: [0.004, 0.0],
    vig: [0.28, 0.30],
  },
  day: {
    ky: [0, 0.11, 0.29, 0.58, 0.83, 0.955, 1],
    sat: [1.00, 1.06, 1.02],
    tintS: [0.008, 0.002],
    tintM: [0, 0],
    tintH: [0.003, 0],
    vig: [0.22, 0.34],
  },
};

export const GRADE_STRENGTH: Record<LightMode, number> = {
  classroom: 0.96,
  doom: 0.96,
  day: 1.0,
};

export class GradeEffect extends Effect {
  private lastMode: LightMode | null = null;

  constructor(mode: LightMode = "classroom") {
    const p = GRADES[mode];
    super("GradeEffect", FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["gradeKy", new Uniform(p.ky.slice())],
        ["gradeKm", new Uniform(monoTangents(p.ky))],
        ["gradeSat", new Uniform(new Vector3(...p.sat))],
        ["gradeTintS", new Uniform(tintRGB(...p.tintS))],
        ["gradeTintM", new Uniform(tintRGB(...p.tintM))],
        ["gradeTintH", new Uniform(tintRGB(...p.tintH))],
        ["gradeVig", new Uniform(new Vector2(...p.vig))],
        ["gradeAmount", new Uniform(GRADE_STRENGTH[mode])],
      ]),
    });
    this.lastMode = mode;
  }

  setMode(mode: LightMode) {
    if (this.lastMode === mode) return;
    this.lastMode = mode;
    const p = GRADES[mode];
    const u = this.uniforms;
    u.get("gradeKy")!.value = p.ky.slice();
    u.get("gradeKm")!.value = monoTangents(p.ky);
    (u.get("gradeSat")!.value as Vector3).set(...p.sat);
    (u.get("gradeTintS")!.value as Vector3).copy(tintRGB(...p.tintS));
    (u.get("gradeTintM")!.value as Vector3).copy(tintRGB(...p.tintM));
    (u.get("gradeTintH")!.value as Vector3).copy(tintRGB(...p.tintH));
    (u.get("gradeVig")!.value as Vector2).set(...p.vig);
    u.get("gradeAmount")!.value = GRADE_STRENGTH[mode];
  }
}
