import * as THREE from "three";
import { NOINK } from "./ink";
import { TONE, CHAR } from "./shade";
import { LIGHTS, SKY } from "./lights";
import { ATT_POS, BOUNCER_STAGE, PASS_POS, camAt, shotAt, windowStateAt } from "./story";
import { WindowCutaway } from "./windowCutaway";
import { WindowCast } from "./cast";
import { WindowWorldSets } from "./build";

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uC0, uC1, uC2, uC3;
uniform vec3 uEl;
varying vec3 vDir;
void main() {
  float deg = degrees(asin(clamp(vDir.y, -1.0, 1.0)));
  vec3 col = uC0;
  col = mix(col, uC1, smoothstep(0.0, uEl.x, deg));
  col = mix(col, uC2, smoothstep(uEl.x, uEl.y, deg));
  col = mix(col, uC3, smoothstep(uEl.y, uEl.z, deg));
  gl_FragColor = vec4(col, 1.0);
}`;

function makeSunDiscTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0.0, "rgba(255,255,255,1.0)");
  gr.addColorStop(0.24, "rgba(255,244,220,0.95)");
  gr.addColorStop(0.55, "rgba(255,210,150,0.28)");
  gr.addColorStop(1.0, "rgba(255,210,150,0.0)");
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class WindowWorld {
  readonly root = new THREE.Group();
  readonly cutaway = new WindowCutaway();
  readonly sets = new WindowWorldSets();
  readonly cast = new WindowCast();

  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private sunDir = new THREE.Vector3(0.4, 0.7, 0.5).normalize();
  private skyMesh: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private sunSprite: THREE.Sprite;
  private sunSpriteMat: THREE.SpriteMaterial;
  private blobs: THREE.InstancedMesh;
  private blobMat: THREE.ShaderMaterial;
  private focusOut = new THREE.Vector3();
  private dummy = new THREE.Object3D();

  constructor(scene: THREE.Scene) {
    this.sun = new THREE.DirectionalLight("#fff3e0", 2.3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 160;
    this.root.add(this.sun, this.sun.target);

    this.hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.9);
    this.root.add(this.hemi);

    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false,
      uniforms: {
        uC0: { value: new THREE.Color(SKY.day.c[0]) },
        uC1: { value: new THREE.Color(SKY.day.c[1]) },
        uC2: { value: new THREE.Color(SKY.day.c[2]) },
        uC3: { value: new THREE.Color(SKY.day.c[3]) },
        uEl: { value: new THREE.Vector3(...SKY.day.e) },
      },
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(240, 32, 20), this.skyMat);
    this.skyMesh.layers.set(NOINK);
    this.skyMesh.renderOrder = -10;
    this.root.add(this.skyMesh);

    this.sunSpriteMat = new THREE.SpriteMaterial({
      map: makeSunDiscTexture(), color: new THREE.Color(3.0, 2.5, 1.9),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    });
    this.sunSprite = new THREE.Sprite(this.sunSpriteMat);
    this.sunSprite.scale.set(52, 52, 1);
    this.sunSprite.layers.set(NOINK);
    this.root.add(this.sunSprite);

    this.blobMat = new THREE.ShaderMaterial({
      uniforms: { uRatio: { value: new THREE.Color(0.62, 0.58, 0.58) } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uRatio; varying vec2 vUv; void main(){ float r = length(vUv * 2.0 - 1.0); float m = 1.0 - smoothstep(0.72, 1.0, r); gl_FragColor = vec4(mix(vec3(1.0), uRatio, m), 1.0); }",
      transparent: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const blobGeo = new THREE.PlaneGeometry(1, 1);
    blobGeo.rotateX(-Math.PI / 2);
    this.blobs = new THREE.InstancedMesh(blobGeo, this.blobMat, 8);
    this.blobs.renderOrder = 0.5;
    this.blobs.frustumCulled = false;
    this.blobs.layers.set(NOINK);
    this.root.add(this.blobs);

    this.root.add(this.cutaway.group, this.sets.group, this.cast.group);
    scene.add(this.root);
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const sh = shotAt(f);
    const L = LIGHTS[sh.light];
    const S = SKY[sh.light];
    const c = camAt(f);

    cam.layers.enable(0);
    cam.layers.enable(NOINK);

    cam.fov = c.fov;
    cam.near = sh.near ?? 0.05;
    cam.far = 420;
    cam.position.set(...c.pos);
    this.focusOut.set(...c.look);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.focusOut);
    if (c.roll !== 0) cam.rotateZ(THREE.MathUtils.degToRad(c.roll));
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);

    const c0 = camAt(sh.a);
    let fx = c0.look[0] - c0.pos[0], fz = c0.look[2] - c0.pos[2];
    const fn = Math.hypot(fx, fz) || 1;
    fx /= fn; fz /= fn;
    const az = THREE.MathUtils.degToRad(sh.sunAz ?? L.az);
    const el = THREE.MathUtils.degToRad(sh.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az);
    const hz = fz * Math.cos(az) + fx * Math.sin(az);
    this.sunDir.set(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();

    const dist = cam.position.distanceTo(this.focusOut);
    const Rr = THREE.MathUtils.clamp(dist * 1.4 + 4, 5, 45);
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    this.sun.position.copy(this.focusOut).addScaledVector(this.sunDir, 40);
    this.sun.target.position.copy(this.focusOut);
    this.sun.target.updateMatrixWorld();

    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;

    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);
    this.blobMat.uniforms.uRatio.value.setRGB(...L.blob);

    // Keep sky dome visible in Cutaway too (rich blueprint gradient + drifting sunlit clouds!)
    this.skyMesh.position.copy(cam.position);
    this.skyMesh.visible = true;
    this.skyMat.uniforms.uC0.value.set(S.c[0]);
    this.skyMat.uniforms.uC1.value.set(S.c[1]);
    this.skyMat.uniforms.uC2.value.set(S.c[2]);
    this.skyMat.uniforms.uC3.value.set(S.c[3]);
    this.skyMat.uniforms.uEl.value.set(...S.e);

    if (sh.mode === "cutaway" || sh.mode === "bouncer") {
      scene.fog = null;
    } else if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
    } else {
      scene.fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
    }

    const showSun = (sh.light === "golden" || sh.mode === "exterior") && sh.mode !== "cutaway";
    this.sunSprite.visible = showSun;
    if (showSun) {
      this.sunSprite.position.copy(cam.position).addScaledVector(this.sunDir, 180);
      this.sunSpriteMat.color.set(sh.light === "golden" ? L.sunDisc : "#fff5e0").multiplyScalar(sh.light === "golden" ? 2.5 : 1.5);
    }

    let bi = 0;
    const placeBlob = (x: number, y: number, z: number, rx: number, rz: number) => {
      this.dummy.position.set(x, y + 0.008, z);
      this.dummy.rotation.set(0, 0, 0);
      this.dummy.scale.set(rx, 1, rz);
      this.dummy.updateMatrix();
      this.blobs.setMatrixAt(bi++, this.dummy.matrix);
    };
    if (sh.mode === "cabin") {
      placeBlob(PASS_POS[0], 0, PASS_POS[2], 0.52, 0.44);
      placeBlob(ATT_POS[0], 0, ATT_POS[2], 0.56, 0.48);
    } else if (sh.mode === "bouncer") {
      placeBlob(BOUNCER_STAGE[0] - 0.36, 0, BOUNCER_STAGE[2], 0.68, 0.52);
      placeBlob(BOUNCER_STAGE[0] + 0.44, 0, BOUNCER_STAGE[2] + 0.15, 0.64, 0.5);
    }
    this.blobs.count = bi;
    this.blobs.instanceMatrix.needsUpdate = true;

    this.cutaway.update(windowStateAt(f), f, cam.position);
    this.sets.update(f);
    this.cast.update(f, cam, this.sunDir);
    return this.focusOut;
  }

  dispose() {
    this.cutaway.dispose(); this.sets.dispose(); this.cast.dispose();
    this.skyMesh.geometry.dispose(); this.skyMat.dispose();
    this.sunSpriteMat.map?.dispose(); this.sunSpriteMat.dispose();
    this.blobs.geometry.dispose(); this.blobMat.dispose();
  }
}
