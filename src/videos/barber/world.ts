import * as THREE from "three";
import {
  BarberWorldRig,
  buildBarberWorld,
  buildSkyClouds,
  buildSkyDome,
  CloudItem,
  make3DClippers,
  SkyDomeRig,
} from "./build";
import {
  BARBER_OUTFIT,
  blinkAt,
  CartoonActor,
  Expr,
  HairState,
  HERO_OUTFIT,
  makeIconFxCard,
  Pose,
  VICTIM_OUTFIT,
} from "./cast";
import { NOINK } from "./ink";
import { LIGHTS, LightMode, LOOK } from "./lights";
import { CHAR, TONE } from "./shade";
import {
  BEATS,
  CamPose,
  clamp01,
  lerp,
  shotAt,
  simAt,
  smootherstep,
  TOTAL_FRAMES,
  voiceAmpAt,
} from "./story";

const MIRROR_Z = -4.0;
const _wp = new THREE.Vector3();
const _pq = new THREE.Quaternion();
const _pe = new THREE.Euler();
const _dummy = new THREE.Object3D();

function makeBlobTexture(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60);
  gr.addColorStop(0, "rgba(36,23,38,0.44)");
  gr.addColorStop(0.55, "rgba(36,23,38,0.18)");
  gr.addColorStop(1, "rgba(36,23,38,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function billboardY(obj: THREE.Object3D, camPos: THREE.Vector3): void {
  obj.parent?.updateWorldMatrix(true, false);
  obj.getWorldPosition(_wp);
  const worldYaw = Math.atan2(camPos.x - _wp.x, camPos.z - _wp.z);
  if (obj.parent) {
    _pq.setFromRotationMatrix(obj.parent.matrixWorld);
    _pe.setFromQuaternion(_pq, "YXZ");
    obj.rotation.set(0, worldYaw - _pe.y, 0);
  } else {
    obj.rotation.set(0, worldYaw, 0);
  }
}

export interface TrackingAnchors {
  heroHead: THREE.Vector3;
  barberHead: THREE.Vector3;
  victimHead: THREE.Vector3;
  mirrorHeroHead: THREE.Vector3;
  mirrorBarberHead: THREE.Vector3;
  clipperTip: THREE.Vector3;
  chairCenter: THREE.Vector3;
  windowCenter: THREE.Vector3;
  walletPos: THREE.Vector3;
}

export class BarberWorld {
  readonly scene: THREE.Scene;
  readonly sunLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly skyRig: SkyDomeRig;
  readonly clouds: CloudItem[];
  readonly barberRig: BarberWorldRig;

  readonly hero: CartoonActor;
  readonly barberActor: CartoonActor;
  readonly barberSpinPivot: THREE.Group;
  readonly victim: CartoonActor;

  // Live optical mirror reflections in the virtual chamber (Z < -4.0)
  readonly heroMirror: CartoonActor;
  readonly barberMirror: CartoonActor;
  readonly victimMirror: CartoonActor;
  readonly clippersMirror: THREE.Group;

  readonly fxBrokenScissors: THREE.Mesh;
  readonly fxTwinEqual: THREE.Mesh;
  readonly fxDizzyBarber: THREE.Mesh;
  readonly fxElectricSpark: THREE.Mesh;

  readonly blobMesh: THREE.InstancedMesh;
  readonly blobMat: THREE.MeshBasicMaterial;
  readonly blobTex: THREE.CanvasTexture;

  private lastLightMode: LightMode | null = null;
  private lastShotId = "";
  private frozenSunDir = new THREE.Vector3(-0.48, 0.64, 0.60).normalize();

  private lastClipperPos = new THREE.Vector3(0.84, 1.05, -3.53);
  private lastWalletPos = new THREE.Vector3(-0.14, 0.90, -2.28);

  constructor() {
    this.scene = new THREE.Scene();

    this.skyRig = buildSkyDome();
    this.scene.add(this.skyRig.mesh);
    this.clouds = buildSkyClouds(this.scene);

    this.hemiLight = new THREE.HemisphereLight("#e6f1ff", "#c6a278", 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight("#fff4de", 2.55);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -18;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 18;
    this.sunLight.shadow.camera.bottom = -18;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 90;
    this.sunLight.shadow.radius = 2.0;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.barberRig = buildBarberWorld();
    this.scene.add(this.barberRig.group);

    this.hero = new CartoonActor(HERO_OUTFIT, 1.98, 1.25);
    this.barberActor = new CartoonActor(BARBER_OUTFIT, 2.04, 1.25);
    this.barberSpinPivot = new THREE.Group();
    this.barberSpinPivot.add(this.barberActor.mesh);
    this.victim = new CartoonActor(VICTIM_OUTFIT, 1.98, 1.25);
    this.scene.add(this.hero.mesh, this.barberSpinPivot, this.victim.mesh);

    this.heroMirror = new CartoonActor(HERO_OUTFIT, 1.98, 1.15);
    this.barberMirror = new CartoonActor(BARBER_OUTFIT, 2.04, 1.15);
    this.victimMirror = new CartoonActor(VICTIM_OUTFIT, 1.98, 1.15);
    this.heroMirror.mesh.castShadow = false;
    this.barberMirror.mesh.castShadow = false;
    this.victimMirror.mesh.castShadow = false;
    this.scene.add(this.heroMirror.mesh, this.barberMirror.mesh, this.victimMirror.mesh);

    this.clippersMirror = make3DClippers();
    this.clippersMirror.visible = false;
    this.clippersMirror.traverse((c) => {
      const m = c as THREE.Mesh;
      if (m.isMesh) m.castShadow = false;
    });
    this.scene.add(this.clippersMirror);

    this.fxBrokenScissors = makeIconFxCard("brokenScissors");
    this.fxTwinEqual = makeIconFxCard("twinEqual");
    this.fxDizzyBarber = makeIconFxCard("dizzySwirl");
    this.fxElectricSpark = makeIconFxCard("electricSpark");
    this.scene.add(
      this.fxBrokenScissors,
      this.fxTwinEqual,
      this.fxDizzyBarber,
      this.fxElectricSpark
    );

    this.blobTex = makeBlobTexture();
    this.blobMat = new THREE.MeshBasicMaterial({
      map: this.blobTex,
      color: "#ffffff",
      transparent: true,
      depthWrite: false,
    });
    this.blobMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 0.42), this.blobMat, 8);
    this.blobMesh.layers.set(NOINK);
    this.blobMesh.renderOrder = 2;
    this.scene.add(this.blobMesh);
  }

  private applyLight(
    f: number,
    mode: LightMode,
    camPos: THREE.Vector3,
    camLook: THREE.Vector3,
    shotChanged: boolean
  ): void {
    const P = LIGHTS[mode];
    const L = LOOK[mode];

    if (shotChanged || this.lastLightMode !== mode) {
      const viewDir = camLook.clone().sub(camPos);
      viewDir.y = 0;
      if (viewDir.lengthSq() < 1e-6) viewDir.set(0, 0, -1);
      viewDir.normalize();

      const azRad = (P.az * Math.PI) / 180;
      const elRad = (P.el * Math.PI) / 180;
      const horiz = new THREE.Vector3(
        viewDir.x * Math.cos(azRad) - viewDir.z * Math.sin(azRad),
        0,
        viewDir.x * Math.sin(azRad) + viewDir.z * Math.cos(azRad)
      ).normalize();
      this.frozenSunDir.set(horiz.x * Math.cos(elRad), Math.sin(elRad), horiz.z * Math.cos(elRad)).normalize();
    }

    // Blend interior barbershop lamps <-> sunny street daylight cleanly during tossWindow..runShop..waitVictim
    const goOut = smootherstep(BEATS.tossWindow + 4, BEATS.windowCrash + 6, f);
    const goIn = smootherstep(BEATS.runShop + 4, BEATS.waitVictim + 14, f);
    const outBlend = clamp01(goOut * (1 - goIn));

    if (mode !== "doom") {
      const Ps = LIGHTS.shop;
      const Pd = LIGHTS.day;
      TONE.uLitCol.value.set(
        lerp(Ps.lit[0], Pd.lit[0], outBlend),
        lerp(Ps.lit[1], Pd.lit[1], outBlend),
        lerp(Ps.lit[2], Pd.lit[2], outBlend)
      );
      TONE.uShadeCol.value.set(
        lerp(Ps.shade[0], Pd.shade[0], outBlend),
        lerp(Ps.shade[1], Pd.shade[1], outBlend),
        lerp(Ps.shade[2], Pd.shade[2], outBlend)
      );
      TONE.uShadeLift.value.set(
        lerp(Ps.lift[0], Pd.lift[0], outBlend),
        lerp(Ps.lift[1], Pd.lift[1], outBlend),
        lerp(Ps.lift[2], Pd.lift[2], outBlend)
      );
      TONE.uLampStrength.value = lerp(Ps.lampStrength, 0, outBlend);
      CHAR.uCardLampStrength.value = lerp(Ps.lampStrength, 0, outBlend);
    } else {
      TONE.uLitCol.value.set(...P.lit);
      TONE.uShadeCol.value.set(...P.shade);
      TONE.uShadeLift.value.set(...P.lift);
      TONE.uLampStrength.value = P.lampStrength;
      CHAR.uCardLampStrength.value = P.lampStrength;
    }

    if (this.lastLightMode !== mode) {
      this.lastLightMode = mode;
      TONE.uLambert.value = P.lambert;
      TONE.uSideK.value = P.sideK;
      TONE.uTerm.value = P.term;
      TONE.uBounce.value.set(...L.bounce);
      TONE.uSat.value = L.sat;
      TONE.uLampCol.value.set(...P.lampCol);
      TONE.uLampRad.value = P.lampRad;

      CHAR.uCharTint.value.set(...P.charTint);
      CHAR.uCharShade.value = P.charShade;
      CHAR.uGrad.value = P.charGrad;
      CHAR.uBodyGrad.value = P.bodyGrad;
      CHAR.uSideTint.value.set(...P.sideTint);
      CHAR.uCardLampCol.value.set(...P.lampCol);
      CHAR.uCardLampRad.value = P.lampRad;

      this.blobMat.color.setRGB(...P.blob);
      this.sunLight.color.set(P.sunCol);
      this.sunLight.intensity = P.sunI;
      this.sunLight.shadow.bias = P.bias;
      this.sunLight.shadow.normalBias = P.normalBias;
      this.hemiLight.color.set(P.sky);
      this.hemiLight.groundColor.set(P.ground);
      this.hemiLight.intensity = P.hemiI;
      this.scene.fog = new THREE.Fog(P.fog, P.fogNear, P.fogFar);

      this.skyRig.uniforms.uZenith.value.set(L.sky.c[4]);
      this.skyRig.uniforms.uMid.value.set(L.sky.c[2]);
      this.skyRig.uniforms.uHor.value.set(L.sky.c[0]);
      this.skyRig.uniforms.uHaze.value.set(P.fog);
      this.skyRig.uniforms.uSunCol.value.set(P.sunDisc);
    }

    const focusX = camLook.x;
    const focusZ = camLook.z;
    this.sunLight.position.set(
      focusX + this.frozenSunDir.x * 36,
      this.frozenSunDir.y * 36,
      focusZ + this.frozenSunDir.z * 36
    );
    this.sunLight.target.position.set(focusX, 0, focusZ);
    this.sunLight.target.updateMatrixWorld();
    this.skyRig.uniforms.uSunDir.value.copy(this.frozenSunDir);
    this.skyRig.mesh.position.copy(camPos);

    for (const c of this.clouds) {
      c.mesh.position.copy(c.base);
      c.mesh.lookAt(camPos.x, c.base.y, camPos.z);
    }
  }

  private setBlobs(items: Array<{ x: number; y: number; z: number; sx: number; op: number }>) {
    let idx = 0;
    for (const it of items) {
      if (idx >= 8 || it.op <= 0.02) continue;
      _dummy.position.set(it.x, 0.016, it.z);
      _dummy.rotation.set(-Math.PI / 2, 0, 0);
      _dummy.scale.set(it.sx, it.sx, 1);
      _dummy.updateMatrix();
      this.blobMesh.setMatrixAt(idx++, _dummy.matrix);
    }
    _dummy.scale.set(0, 0, 0);
    _dummy.updateMatrix();
    while (idx < 8) this.blobMesh.setMatrixAt(idx++, _dummy.matrix);
    this.blobMesh.instanceMatrix.needsUpdate = true;
  }

  private heroActAt(f: number): {
    expr: Expr;
    pose: Pose;
    facing: -1 | 0 | 1;
    look: number;
    hairState: HairState;
    headTilt: number;
  } {
    const speak = voiceAmpAt(f);

    if (f < BEATS.mostPeopleSmile) {
      return {
        expr: "slump",
        pose: "sitCape",
        facing: 0,
        look: -0.6,
        hairState: "ruined",
        headTilt: -4,
      };
    }
    if (f < BEATS.mistakeHit) {
      return {
        expr: "fakeSmile",
        pose: "sitCape",
        facing: 0,
        look: -0.4 + Math.sin(f * 0.25) * 0.2,
        hairState: "ruined",
        headTilt: 5,
      };
    }
    if (f < BEATS.youSee) {
      return {
        expr: "panic",
        pose: "sitCape",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: -8,
      };
    }
    if (f < BEATS.weakHit) {
      return {
        expr: "nervous",
        pose: "handMoney",
        facing: -1,
        look: -1.0,
        hairState: "ruined",
        headTilt: 3,
      };
    }
    if (f < BEATS.threeSteps) {
      return {
        expr: "angry",
        pose: "sitCape",
        facing: -1,
        look: -0.9,
        hairState: "ruined",
        headTilt: 4,
      };
    }
    if (f < BEATS.standUp) {
      return {
        expr: "focused",
        pose: "sitCape",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: 0,
      };
    }
    if (f < BEATS.grabClippers) {
      return {
        expr: "angry",
        pose: f < BEATS.standUp + 9 ? "ripCape" : "walk",
        facing: 1,
        look: 0.7,
        hairState: "ruined",
        headTilt: -3,
      };
    }
    if (f < BEATS.pointChair) {
      return {
        expr: "angry",
        pose: "grabClippers",
        facing: -1,
        look: -0.9,
        hairState: "ruined",
        headTilt: 2,
      };
    }
    if (f < BEATS.doNotBlink) {
      return {
        expr: "angry",
        pose: "pointChair",
        facing: -1,
        look: -1.0,
        hairState: "ruined",
        headTilt: 0,
      };
    }
    if (f < BEATS.step2Start) {
      return {
        expr: "focused",
        pose: "pointChair",
        facing: -1,
        look: -1.0,
        hairState: "ruined",
        headTilt: 0,
      };
    }
    if (f < BEATS.nowTwins) {
      // Seen from behind in real room, seen from front in the mirror!
      return {
        expr: "focused",
        pose: "backShave",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: 0,
      };
    }
    if (f < BEATS.step3Start) {
      return {
        expr: "smug",
        pose: "leanMirror",
        facing: 0,
        look: 0.5,
        hairState: "ruined",
        headTilt: 4,
      };
    }
    if (f < BEATS.tossWindow) {
      return {
        expr: "evilGrin",
        pose: f < BEATS.putApron + 12 ? "putApron" : "stand",
        facing: 1,
        look: 0.8,
        hairState: "ruined",
        headTilt: 2,
      };
    }
    if (f < BEATS.runShop) {
      return {
        expr: "angry",
        pose: "tossThrow",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: -5,
      };
    }
    if (f < BEATS.waitVictim) {
      return {
        expr: "laugh",
        pose: "walk",
        facing: -1,
        look: 0.2,
        hairState: "ruined",
        headTilt: 6,
      };
    }
    if (f < BEATS.ruinHairline) {
      return {
        expr: "happy",
        pose: "stand",
        facing: 1,
        look: 0.9,
        hairState: "ruined",
        headTilt: 3,
      };
    }
    if (f < BEATS.spinMirror) {
      return {
        expr: "evilGrin",
        pose: "shaveBarber",
        facing: 1,
        look: 0.8,
        hairState: "ruined",
        headTilt: -2,
      };
    }
    if (f < BEATS.reachesWallet) {
      return {
        expr: "smug",
        pose: "spinChair",
        facing: 1,
        look: 0.6,
        hairState: "ruined",
        headTilt: 4,
      };
    }
    if (f < BEATS.leanClose) {
      return {
        expr: "evilGrin",
        pose: "stand",
        facing: 1,
        look: 1.0,
        hairState: "ruined",
        headTilt: -4,
      };
    }
    return {
      expr: speak > 0.1 ? "smug" : "evilGrin",
      pose: "leanClose",
      facing: 1,
      look: 0.9,
      hairState: "ruined",
      headTilt: -6,
    };
  }

  private barberActAt(f: number): {
    expr: Expr;
    pose: Pose;
    facing: -1 | 0 | 1;
    look: number;
    hairState: HairState;
    headTilt: number;
  } {
    const hairState: HairState = f < BEATS.shaveDisaster + 14 ? "pompadour" : "ruined";

    if (f < BEATS.mostPeopleSmile) {
      return {
        expr: "smug",
        pose: "leanClose",
        facing: 1,
        look: 0.9,
        hairState,
        headTilt: -5,
      };
    }
    if (f < BEATS.youSee) {
      return {
        expr: f < BEATS.mistakeHit ? "happy" : "evilGrin",
        pose: "stand",
        facing: 1,
        look: 0.6,
        hairState,
        headTilt: 2,
      };
    }
    if (f < BEATS.godReveal) {
      return {
        expr: "smug",
        pose: "takeMoney",
        facing: 1,
        look: 0.9,
        hairState,
        headTilt: 4,
      };
    }
    if (f < BEATS.threeSteps) {
      return {
        expr: "laugh",
        pose: "godPose",
        facing: 0,
        look: 0,
        hairState,
        headTilt: -8,
      };
    }
    if (f < BEATS.pointChair) {
      return {
        expr: "jawdrop",
        pose: "stand",
        facing: 1,
        look: 0.9,
        hairState,
        headTilt: 6,
      };
    }
    if (f < BEATS.sitsDown) {
      return {
        expr: "nervous",
        pose: "walk",
        facing: 1,
        look: 0.8,
        hairState,
        headTilt: -4,
      };
    }
    if (f < BEATS.nowTwins) {
      return {
        expr: f < BEATS.stareMirror ? "panic" : "crying",
        pose: "backSit",
        facing: 0,
        look: 0,
        hairState,
        headTilt: f >= BEATS.stareMirror ? 6 : -3,
      };
    }
    if (f < BEATS.step3Start) {
      return {
        expr: "crying",
        pose: "cryingSit",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: 6,
      };
    }
    if (f < BEATS.tossWindow) {
      return {
        expr: "panic",
        pose: "stand",
        facing: -1,
        look: -1.0,
        hairState: "ruined",
        headTilt: -6,
      };
    }
    if (f < BEATS.windowCrash + 12) {
      return {
        expr: "jawdrop",
        pose: "ragdollFly",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: 14,
      };
    }
    return {
      expr: "jawdrop",
      pose: "sidewalkDizzy",
      facing: 0,
      look: 0,
      hairState: "ruined",
      headTilt: 12,
    };
  }

  private victimActAt(f: number): {
    expr: Expr;
    pose: Pose;
    facing: -1 | 0 | 1;
    look: number;
    hairState: HairState;
    headTilt: number;
  } {
    if (f < BEATS.ruinHairline) {
      return {
        expr: "happy",
        pose: "walk",
        facing: -1,
        look: -0.5,
        hairState: "neat",
        headTilt: 0,
      };
    }
    if (f < BEATS.spinMirror) {
      return {
        expr: f >= BEATS.ruinHairline + 12 ? "nervous" : "happy",
        pose: "sitCape",
        facing: 0,
        look: 0,
        hairState: f >= BEATS.ruinHairline + 12 ? "ruined" : "neat",
        headTilt: 2,
      };
    }
    if (f < BEATS.reachesWallet) {
      return {
        expr: "jawdrop",
        pose: "sitCape",
        facing: 0,
        look: 0,
        hairState: "ruined",
        headTilt: -5,
      };
    }
    if (f < BEATS.leanClose) {
      return {
        expr: "fakeSmile",
        pose: "reachWallet",
        facing: 0,
        look: -0.4,
        hairState: "ruined",
        headTilt: 4,
      };
    }
    return {
      expr: "slump",
      pose: "sitCape",
      facing: 0,
      look: -0.7,
      hairState: "ruined",
      headTilt: -4,
    };
  }

  update(f: number, cam: CamPose): LightMode {
    const sh = shotAt(f);
    const shotChanged = sh.id !== this.lastShotId;
    this.lastShotId = sh.id;
    this.applyLight(f, sh.light, cam.pos, cam.look, shotChanged);

    const sim = simAt(f);
    const speak = voiceAmpAt(f);

    // 1. Stationary Barbershop Mechanics + Seamless Loop Animations (Exact integer turns per TOTAL_FRAMES!)
    const loopFrac = (f % TOTAL_FRAMES) / TOTAL_FRAMES;
    this.barberRig.barberPoleTex.offset.y = loopFrac * 6;
    this.barberRig.clockMin.rotation.z = -loopFrac * Math.PI * 2;
    this.barberRig.clockHour.rotation.z = -Math.PI * 0.45 - (loopFrac * Math.PI * 2) / 12;

    this.barberRig.chairBase.position.y = sim.chairDropY;
    this.barberRig.chairPivot.rotation.y = sim.chairYaw;
    this.barberRig.chairPedal.rotation.x = 0.2 + sim.pedalAngle;
    this.barberRig.mirrorChairBase.position.y = sim.chairDropY;
    this.barberRig.mirrorChairPivot.rotation.y = Math.PI - sim.chairYaw;

    this.barberRig.wallApron.visible = sim.wallApronVisible;
    if (this.barberRig.dockClippers) {
      this.barberRig.dockClippers.visible = sim.clippersHeldBy === "dock";
    }
    // Swing door outward toward exterior street so interior doorway stays unobstructed
    this.barberRig.shopDoorPivot.rotation.y = sim.doorAngle;
    this.barberRig.shopBellPivot.rotation.z = sim.bellAngle;
    this.barberRig.awningPivot.rotation.x = sim.awningBounce;

    // 2. Storefront Glass & Ballistic 3D Shatter Physics
    this.barberRig.windowGlassIntact.visible = !sim.windowBroken;
    this.barberRig.windowJaggedRim.visible = sim.windowBroken;
    if (sim.windowBroken && f < BEATS.waitVictim + 15) {
      const t = (f - BEATS.windowCrash) / 30;
      for (const shd of this.barberRig.glassShards) {
        const py = shd.y0 + shd.vy * t - 4.9 * t * t;
        if (py > 0.02) {
          shd.mesh.visible = true;
          shd.mesh.position.set(shd.x0 + shd.vx * t, py, shd.z0 + shd.vz * t);
          shd.mesh.rotation.set(t * shd.rx, t * shd.ry, t * shd.rz);
        } else {
          shd.mesh.visible = false;
        }
      }
    } else {
      for (const shd of this.barberRig.glassShards) shd.mesh.visible = false;
    }

    // 3. Update Hero (real + virtual mirror reflection)
    const hAct = this.heroActAt(f);
    const disableHeroBlink = f >= BEATS.doNotBlink - 2 && f < BEATS.step2Start;
    const hBlink = blinkAt(f, 11, [BEATS.mistakeHit, BEATS.standUp, BEATS.nowTwins, BEATS.putApron], disableHeroBlink);
    const hPhase = f * 0.05 + sim.heroWalkCycle;
    const hSpeak =
      (f >= BEATS.iLoveIt && f < BEATS.thatsMistake) || f >= BEATS.threeSteps ? speak * 0.72 : 0;

    this.hero.mesh.position.set(sim.heroX, sim.heroY, sim.heroZ);
    this.hero.mesh.rotation.set(0, 0, 0);
    billboardY(this.hero.mesh, cam.pos);
    this.hero.update(hAct.expr, hAct.pose, hAct.facing, hBlink, hPhase, {
      look: hAct.look,
      speakAmp: hSpeak,
      headTiltDeg: hAct.headTilt,
      hairState: hAct.hairState,
      hasCape: sim.heroHasCape,
      hasApron: sim.heroHasApron,
    });

    const showHeroMirror = sim.heroZ < 4.5 && f < BEATS.tossWindow;
    this.heroMirror.mesh.visible = showHeroMirror;
    if (showHeroMirror) {
      const hzMirror = MIRROR_Z * 2 - sim.heroZ;
      this.heroMirror.mesh.position.set(sim.heroX, sim.heroY, hzMirror);
      this.heroMirror.mesh.rotation.set(0, 0, 0);
      billboardY(this.heroMirror.mesh, cam.pos);
      const mirrorPose: Pose =
        hAct.pose === "backShave" ? "shaveBarber" : hAct.pose === "backStand" ? "stand" : hAct.pose;
      this.heroMirror.update(hAct.expr, mirrorPose, (-hAct.facing) as -1 | 0 | 1, hBlink, hPhase, {
        look: -hAct.look,
        speakAmp: hSpeak,
        headTiltDeg: hAct.headTilt,
        hairState: hAct.hairState,
        hasCape: sim.heroHasCape,
        hasApron: sim.heroHasApron,
      });
    }

    // 4. Update Barber (real + virtual mirror reflection + true torso-centered 3D ragdoll spin)
    this.barberSpinPivot.visible = sim.barberVisible;
    this.barberActor.mesh.visible = sim.barberVisible;
    const bAct = this.barberActAt(f);
    const bBlink = blinkAt(f, 29, [BEATS.pointChair, BEATS.nowTwins, BEATS.windowCrash]);
    const bPhase = f * 0.055;
    if (sim.barberVisible) {
      const isFly = f >= BEATS.tossWindow && f < BEATS.windowCrash + 14;
      const chestH = 0.94;
      this.barberSpinPivot.position.set(sim.barberX, sim.barberY + chestH, sim.barberZ);
      this.barberSpinPivot.rotation.set(0, 0, 0);
      billboardY(this.barberSpinPivot, cam.pos);
      if (isFly) {
        const dt = f - BEATS.tossWindow;
        this.barberSpinPivot.rotateZ(-dt * 0.24);
      } else {
        this.barberSpinPivot.rotateZ(sim.barberRotZ);
      }
      this.barberActor.mesh.position.set(0, -chestH, 0);
      this.barberActor.mesh.rotation.set(0, 0, 0);
      this.barberActor.update(bAct.expr, bAct.pose, bAct.facing, bBlink, bPhase, {
        look: bAct.look,
        speakAmp: f >= BEATS.asksHowLooks && f < BEATS.mostPeopleSmile ? speak * 0.78 : 0,
        headTiltDeg: bAct.headTilt,
        tiltDeg: isFly ? 0 : undefined,
        hairState: bAct.hairState,
        hasApron: sim.barberHasApron,
        shavePct: sim.barberShavePct,
      });
    }

    const showBarberMirror = sim.barberVisible && sim.barberZ < 4.5;
    this.barberMirror.mesh.visible = showBarberMirror;
    if (showBarberMirror) {
      const bzMirror = MIRROR_Z * 2 - sim.barberZ;
      this.barberMirror.mesh.position.set(sim.barberX, sim.barberY, bzMirror);
      this.barberMirror.mesh.rotation.set(0, 0, 0);
      billboardY(this.barberMirror.mesh, cam.pos);
      const bMirrorPose: Pose =
        bAct.pose === "backSit" ? (f >= BEATS.stareMirror ? "cryingSit" : "sit") : bAct.pose;
      this.barberMirror.update(bAct.expr, bMirrorPose, (-bAct.facing) as -1 | 0 | 1, bBlink, bPhase, {
        look: -bAct.look,
        headTiltDeg: bAct.headTilt,
        hairState: bAct.hairState,
        hasApron: sim.barberHasApron,
        shavePct: sim.barberShavePct,
      });
    }

    // 5. Update Victim (real + virtual mirror reflection)
    this.victim.mesh.visible = sim.victimVisible;
    const vAct = this.victimActAt(f);
    const vBlink = blinkAt(f, 47, [BEATS.ruinHairline + 12, BEATS.spinMirror, BEATS.reachesWallet]);
    const vPhase = f * 0.05 + sim.victimWalkCycle;
    if (sim.victimVisible) {
      this.victim.mesh.position.set(sim.victimX, sim.victimY, sim.victimZ);
      this.victim.mesh.rotation.set(0, 0, 0);
      billboardY(this.victim.mesh, cam.pos);
      this.victim.update(vAct.expr, vAct.pose, vAct.facing, vBlink, vPhase, {
        look: vAct.look,
        headTiltDeg: vAct.headTilt,
        hairState: vAct.hairState,
        hasCape: sim.victimHasCape,
      });
    }

    const showVictimMirror = sim.victimVisible && sim.victimZ < 4.5;
    this.victimMirror.mesh.visible = showVictimMirror;
    if (showVictimMirror) {
      const vzMirror = MIRROR_Z * 2 - sim.victimZ;
      this.victimMirror.mesh.position.set(sim.victimX, sim.victimY, vzMirror);
      this.victimMirror.mesh.rotation.set(0, 0, 0);
      billboardY(this.victimMirror.mesh, cam.pos);
      this.victimMirror.update(vAct.expr, vAct.pose, (-vAct.facing) as -1 | 0 | 1, vBlink, vPhase, {
        look: -vAct.look,
        headTiltDeg: vAct.headTilt,
        hairState: vAct.hairState,
        hasCape: sim.victimHasCape,
      });
    }

    // 6. Held Clippers (hero/barber hand) + buzzing mirror clone
    const buzzX = sim.clippersHeldBy === "hero" ? Math.sin(f * 2.4) * 0.014 : 0;
    const buzzY = sim.clippersHeldBy === "hero" ? Math.cos(f * 2.9) * 0.012 : 0;
    if (sim.clippersHeldBy === "barber") {
      this.barberRig.heldClippers.visible = true;
      this.barberRig.heldClippers.position.set(sim.barberX + 0.36, sim.barberY + 1.08, sim.barberZ - 0.06);
      this.barberRig.heldClippers.rotation.set(0.3, 0.2, -0.4);
      this.lastClipperPos.copy(this.barberRig.heldClippers.position);
      this.clippersMirror.visible = false;
    } else if (sim.clippersHeldBy === "hero") {
      this.barberRig.heldClippers.visible = true;
      if (f >= BEATS.step2Start && f < BEATS.nowTwins) {
        // Hovering & shaving right over Barber's scalp!
        const cx = lerp(sim.heroX + 0.32, 0.06, smootherstep(BEATS.step2Start, BEATS.shaveDisaster + 14, f)) + buzzX;
        const cy = 1.66 + buzzY;
        const cz = lerp(sim.heroZ - 0.08, -2.14, smootherstep(BEATS.step2Start, BEATS.shaveDisaster + 14, f));
        this.barberRig.heldClippers.position.set(cx, cy, cz);
        this.barberRig.heldClippers.rotation.set(-0.55, 0.2, 0.45);
        this.clippersMirror.visible = true;
        this.clippersMirror.position.set(cx, cy, MIRROR_Z * 2 - cz);
        this.clippersMirror.rotation.set(0.55, -0.2, 0.45);
      } else if (f >= BEATS.ruinHairline - 8 && f < BEATS.spinMirror + 8) {
        const cx = sim.heroX + 0.38 + buzzX;
        const cy = 1.56 + buzzY;
        const cz = sim.heroZ - 0.14;
        this.barberRig.heldClippers.position.set(cx, cy, cz);
        this.barberRig.heldClippers.rotation.set(0.45, -0.35, -0.55);
        this.clippersMirror.visible = true;
        this.clippersMirror.position.set(cx, cy, MIRROR_Z * 2 - cz);
        this.clippersMirror.rotation.set(-0.45, 0.35, -0.55);
      } else {
        const cx = sim.heroX + 0.34 + buzzX;
        const cy = 1.12 + Math.sin(f * 0.22) * 0.03 + buzzY;
        const cz = sim.heroZ - 0.10;
        this.barberRig.heldClippers.position.set(cx, cy, cz);
        this.barberRig.heldClippers.rotation.set(0.25, 0.15, -0.35);
        this.clippersMirror.visible = false;
      }
      this.lastClipperPos.copy(this.barberRig.heldClippers.position);
    } else {
      this.barberRig.heldClippers.visible = false;
      this.clippersMirror.visible = false;
    }

    // 7. Hand Mirror (identical world spot (-0.42, 1.24, -2.02) on f=0 & f=976!)
    if (sim.mirrorHeldBy !== "none") {
      this.barberRig.handMirror.visible = true;
      this.barberRig.handMirror.position.set(-0.42, 1.24 + Math.sin(f * 0.15) * 0.015, -2.02);
      this.barberRig.handMirror.lookAt(0, 1.44, -2.15);
    } else {
      this.barberRig.handMirror.visible = false;
    }

    // 8. Cash Bill (Hero -> Barber paying proof of weakness) & Victim's Wallet
    if (f >= BEATS.youSee && f < BEATS.thinksGod) {
      const u = smootherstep(BEATS.youSee, BEATS.weakHit + 8, f);
      this.barberRig.cashBill.visible = true;
      this.barberRig.cashBill.position.set(lerp(-0.18, -0.62, u), lerp(1.02, 1.14, u), lerp(-2.08, -1.92, u));
      this.barberRig.cashBill.rotation.set(0.25, u * 0.5, -0.18);
    } else {
      this.barberRig.cashBill.visible = false;
    }

    if (f >= BEATS.reachesWallet - 4) {
      const pop = smootherstep(BEATS.reachesWallet - 4, BEATS.walletGrab + 4, f);
      const wy = 0.84 + Math.sin(f * 0.2) * 0.02 + pop * 0.08;
      this.barberRig.walletGroup.visible = true;
      this.barberRig.walletGroup.position.set(-0.14, wy, -2.28);
      this.barberRig.walletGroup.rotation.set(0.2, 0.35 + pop * 0.25, -0.12);
      this.barberRig.walletGroup.scale.setScalar(0.85 + pop * 0.25);
      this.lastWalletPos.copy(this.barberRig.walletGroup.position);
    } else {
      this.barberRig.walletGroup.visible = false;
    }

    // 9. God-Complex Crown & Sunburst Rays
    const showCrown = f >= BEATS.godReveal - 6 && f < BEATS.threeSteps;
    this.barberRig.godCrown.visible = showCrown;
    this.barberRig.godSunburst.visible = showCrown;
    if (showCrown) {
      const pop = smootherstep(BEATS.godReveal - 6, BEATS.godReveal + 4, f);
      const hover = Math.sin(f * 0.22) * 0.025;
      this.barberRig.godCrown.position.set(sim.barberX, sim.barberY + 1.84 + hover, sim.barberZ);
      this.barberRig.godCrown.rotation.y = f * 0.08;
      this.barberRig.godCrown.scale.setScalar(pop * 1.10);

      this.barberRig.godSunburst.position.set(sim.barberX, sim.barberY + 1.56, sim.barberZ + 0.14);
      billboardY(this.barberRig.godSunburst, cam.pos);
      this.barberRig.godSunburst.rotateZ(f * 0.04);
      this.barberRig.godSunburst.scale.setScalar(pop * 1.25);
    }

    // 10. Flying Hair Tufts (placed neatly around reflected head during mirror shot & around victim during cut!)
    const shavingBarber = f >= BEATS.shaveDisaster && f < BEATS.nowTwins;
    const shavingVictim = f >= BEATS.ruinHairline && f < BEATS.spinMirror + 4;
    if (shavingBarber || shavingVictim) {
      const originY = 1.50;
      const baseZ = shavingBarber ? MIRROR_Z * 2 - (-2.15) : -2.15;
      for (const ht of this.barberRig.hairTufts) {
        const cyc = ((f * 0.065 + ht.seed * 0.17) % 1);
        ht.mesh.visible = true;
        ht.mesh.position.set(
          ht.dx * (0.25 + cyc * 1.1),
          originY + ht.dy * cyc - 0.65 * cyc * cyc,
          baseZ + ht.dz * cyc
        );
        ht.mesh.rotation.set(cyc * 5.0 * ht.seed, cyc * 3.5, cyc * 4.2);
      }
    } else {
      for (const ht of this.barberRig.hairTufts) ht.mesh.visible = false;
    }

    // 11. Animated Fountain Tear Droplets on Crying Barber
    const showTears = f >= BEATS.nowTwins && f < BEATS.step3Start;
    if (showTears) {
      for (const td of this.barberRig.tearDrops) {
        const u = ((f - BEATS.nowTwins) * 0.085 + td.phase) % 1;
        td.mesh.visible = true;
        td.mesh.position.set(
          sim.barberX + td.side * (0.12 + u * 0.34),
          sim.barberY + 1.36 + Math.sin(u * Math.PI) * 0.18 - u * 0.42,
          sim.barberZ - 0.05
        );
        td.mesh.rotation.z = td.side * (-0.3 - u * 0.9);
      }
    } else {
      for (const td of this.barberRig.tearDrops) td.mesh.visible = false;
    }

    // 12. Pure Icon Comic FX Cards (ZERO text!)
    this.fxBrokenScissors.visible = f >= BEATS.mistakeHit && f < BEATS.youSee;
    if (this.fxBrokenScissors.visible) {
      const pop = smootherstep(BEATS.mistakeHit, BEATS.mistakeHit + 5, f);
      this.fxBrokenScissors.position.set(0.36, 1.78, -2.05);
      this.fxBrokenScissors.scale.setScalar(0.75 * pop);
      billboardY(this.fxBrokenScissors, cam.pos);
    }

    this.fxElectricSpark.visible = f >= BEATS.grabClippers && f < BEATS.nowTwins;
    if (this.fxElectricSpark.visible) {
      this.fxElectricSpark.position.set(
        this.lastClipperPos.x,
        this.lastClipperPos.y + 0.22,
        this.lastClipperPos.z - 0.04
      );
      this.fxElectricSpark.scale.setScalar(0.45 + 0.08 * Math.sin(f * 0.8));
      billboardY(this.fxElectricSpark, cam.pos);
    }

    this.fxTwinEqual.visible = f >= BEATS.nowTwins && f < BEATS.step3Start;
    if (this.fxTwinEqual.visible) {
      const pop = smootherstep(BEATS.nowTwins, BEATS.nowTwins + 6, f);
      this.fxTwinEqual.position.set(-0.08, 1.94 + Math.sin(f * 0.22) * 0.025, -2.02);
      this.fxTwinEqual.scale.setScalar(0.85 * pop);
      billboardY(this.fxTwinEqual, cam.pos);
    }

    this.fxDizzyBarber.visible = f >= BEATS.windowCrash + 12 && f < BEATS.waitVictim + 14;
    if (this.fxDizzyBarber.visible) {
      this.fxDizzyBarber.position.set(sim.barberX, sim.barberY + 1.15, sim.barberZ);
      this.fxDizzyBarber.scale.setScalar(0.82);
      billboardY(this.fxDizzyBarber, cam.pos);
      this.fxDizzyBarber.rotateZ(f * 0.18);
    }

    // 13. Contact Shadow Blobs
    const blobs: Array<{ x: number; y: number; z: number; sx: number; op: number }> = [];
    if (!sim.heroInChair) {
      blobs.push({ x: sim.heroX, y: sim.heroY, z: sim.heroZ, sx: 1.0, op: 0.9 });
    }
    if (sim.barberVisible && !sim.barberInChair) {
      blobs.push({
        x: sim.barberX,
        y: sim.barberY,
        z: sim.barberZ,
        sx: sim.barberY > 0.3 ? Math.max(0.4, 1 - sim.barberY * 0.25) : 1.05,
        op: 0.9,
      });
    }
    if (sim.victimVisible && !sim.victimInChair) {
      blobs.push({ x: sim.victimX, y: sim.victimY, z: sim.victimZ, sx: 1.0, op: 0.9 });
    }
    this.setBlobs(blobs);

    return sh.light;
  }

  getTrackingAnchors(f: number): TrackingAnchors {
    const sim = simAt(f);
    const hEyeY = sim.heroY + (sim.heroInChair ? 1.44 : 1.50);
    const bEyeY = sim.barberY + (sim.barberInChair ? 1.46 : 1.54);
    const vEyeY = sim.victimY + (sim.victimInChair ? 1.44 : 1.50);
    return {
      heroHead: new THREE.Vector3(sim.heroX, hEyeY, sim.heroZ),
      barberHead: new THREE.Vector3(sim.barberX, bEyeY, sim.barberZ),
      victimHead: new THREE.Vector3(sim.victimX, vEyeY, sim.victimZ),
      mirrorHeroHead: new THREE.Vector3(sim.heroX, hEyeY, MIRROR_Z * 2 - sim.heroZ),
      mirrorBarberHead: new THREE.Vector3(sim.barberX, bEyeY, MIRROR_Z * 2 - sim.barberZ),
      clipperTip: this.lastClipperPos.clone(),
      chairCenter: new THREE.Vector3(0, 1.15, -2.15),
      windowCenter: new THREE.Vector3(-0.10, 1.95, 5.20),
      walletPos: this.lastWalletPos.clone(),
    };
  }
}
