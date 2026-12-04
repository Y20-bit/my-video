import * as THREE from "three";
import {
  AerialZoneRefs,
  buildAerialZone,
  buildDockWaterZone,
  buildFairgroundZone,
  buildParachute,
  buildSkyClouds,
  buildSkyDome,
  buildWorkshopZone,
  CloudItem,
  DockRefs,
  FairgroundRefs,
  ParachuteRig,
  setNoInk,
  SkyDomeRig,
  WorkshopRefs,
} from "./build";
import {
  blinkAt,
  CartoonActor,
  HERO_OUTFIT,
  makeSpeechCard,
  makeTownOutfit,
  RIVAL_OUTFIT,
} from "./cast";
import { InkPass } from "./ink";
import { LIGHTS, LightMode, LOOK } from "./lights";
import { cloudHD } from "./paint";
import { CHAR, TONE } from "./shade";
import { BEATS, CamPose, clamp01, parachuteSimAt, shotAt, smootherstep, WorldMode } from "./story";

const _wp = new THREE.Vector3();
const _pq = new THREE.Quaternion();
const _pe = new THREE.Euler();
const _dummy = new THREE.Object3D();

export interface TrackingAnchors {
  heroHead: THREE.Vector3;
  heroChest: THREE.Vector3;
  heroHole: THREE.Vector3;
  rivalHead: THREE.Vector3;
  rivalCanopy: THREE.Vector3;
  prizeChest: THREE.Vector3;
  easelBoard: THREE.Vector3;
  shearsBlade: THREE.Vector3;
  tankBowl: THREE.Vector3;
  tankJetTop: THREE.Vector3;
  mudTarget: THREE.Vector3;
}

function makeBlobTexture(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 6, 64, 64, 60);
  gr.addColorStop(0, "rgba(255,255,255,0.48)");
  gr.addColorStop(0.55, "rgba(255,255,255,0.20)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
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

export class ParachuteWorld {
  readonly scene: THREE.Scene;
  readonly sunLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly skyRig: SkyDomeRig;
  readonly clouds: CloudItem[];

  private _aerial?: AerialZoneRefs;
  private _fg?: FairgroundRefs;
  private _ws?: WorkshopRefs;
  private _dk?: DockRefs;
  private _crowdActors?: CartoonActor[];

  readonly heroChute: ParachuteRig;
  readonly rivalChute: ParachuteRig;
  readonly skyContainer: THREE.Group;

  readonly heroSky: CartoonActor;
  readonly rivalSky: CartoonActor;
  readonly heroFree: CartoonActor;
  readonly rivalFree: CartoonActor;

  readonly blobMesh: THREE.InstancedMesh;
  readonly blobMat: THREE.MeshBasicMaterial;
  readonly blobTex: THREE.CanvasTexture;

  private lastLightMode: LightMode = "day";
  private lastShotId = "";
  private frozenSunDir = new THREE.Vector3(-0.48, 0.64, 0.60).normalize();
  private waterTopBaseY?: Float32Array;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#b8d0ec", 28, 320);

    this.sunLight = new THREE.DirectionalLight("#fff4e2", 2.6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.bias = -0.00025;
    this.sunLight.shadow.normalBias = 0.015;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.75);
    this.scene.add(this.hemiLight);

    this.skyRig = buildSkyDome();
    this.scene.add(this.skyRig.mesh);

    const cloudGroup = new THREE.Group();
    this.scene.add(cloudGroup);
    this.clouds = buildSkyClouds(cloudGroup);

    this.skyContainer = new THREE.Group();
    this.scene.add(this.skyContainer);

    this.heroChute = buildParachute({
      id: "sky_hero",
      c1: "#e85648",
      c2: "#fcf3e4",
      hasHole: true,
      ribbonCol: "#90dcff",
    });
    this.skyContainer.add(this.heroChute.group);

    this.rivalChute = buildParachute({
      id: "sky_rival",
      c1: "#6a3a9c",
      c2: "#f4c542",
      hasHole: false,
      ribbonCol: "#ff8c42",
    });
    this.skyContainer.add(this.rivalChute.group);

    this.heroSky = new CartoonActor(HERO_OUTFIT, 1.92, 1.25);
    this.heroChute.attach.add(this.heroSky.mesh);

    this.rivalSky = new CartoonActor(RIVAL_OUTFIT, 1.92, 1.25);
    this.rivalChute.attach.add(this.rivalSky.mesh);

    this.heroFree = new CartoonActor(HERO_OUTFIT, 1.92, 1.25);
    this.rivalFree = new CartoonActor(RIVAL_OUTFIT, 1.92, 1.25);

    this.blobTex = makeBlobTexture();
    const blobGeo = new THREE.PlaneGeometry(1.18, 0.92);
    blobGeo.rotateX(-Math.PI / 2);
    this.blobMat = new THREE.MeshBasicMaterial({
      map: this.blobTex,
      color: "#382c42",
      transparent: true,
      depthWrite: false,
    });
    this.blobMesh = new THREE.InstancedMesh(blobGeo, this.blobMat, 20);
    setNoInk(this.blobMesh);
    this.blobMesh.renderOrder = 0;
    this.scene.add(this.blobMesh);
  }

  private getAerial(): AerialZoneRefs {
    if (!this._aerial) {
      this._aerial = buildAerialZone();
      this.scene.add(this._aerial.group);
    }
    return this._aerial;
  }

  private getFg(): { fg: FairgroundRefs; crowd: CartoonActor[] } {
    if (!this._fg) {
      this._fg = buildFairgroundZone();
      this.scene.add(this._fg.group);
      this._crowdActors = this._fg.crowdAnchors.map((anchor, idx) => {
        const a = new CartoonActor(makeTownOutfit(idx), idx % 5 === 0 ? 1.56 : 1.84, 0.72);
        anchor.add(a.mesh);
        return a;
      });
    }
    return { fg: this._fg, crowd: this._crowdActors! };
  }

  private getWs(): WorkshopRefs {
    if (!this._ws) {
      this._ws = buildWorkshopZone();
      for (let i = 0; i < 3; i++) {
        const card = makeSpeechCard("Z", "#bce6ff");
        card.scale.setScalar(0.75 + i * 0.12);
        this._ws.group.add(card);
        this._ws.zzzCards.push(card);
      }
      this.scene.add(this._ws.group);
    }
    return this._ws;
  }

  private getDk(): DockRefs {
    if (!this._dk) {
      this._dk = buildDockWaterZone();
      this.scene.add(this._dk.group);
      const wpAttr = this._dk.waterTopGeo.attributes.position as THREE.BufferAttribute;
      this.waterTopBaseY = new Float32Array(wpAttr.count);
      for (let i = 0; i < wpAttr.count; i++) {
        this.waterTopBaseY[i] = wpAttr.getY(i);
      }
    }
    return this._dk;
  }

  private ensureParent(child: THREE.Object3D, parent: THREE.Object3D): void {
    if (child.parent !== parent) parent.add(child);
  }

  private applyLightAndAtmosphere(
    f: number,
    mode: LightMode,
    worldMode: WorldMode,
    cam: CamPose,
    inkPass?: InkPass
  ): void {
    const sh = shotAt(f);
    const p = LIGHTS[mode];
    const lk = LOOK[mode];

    if (sh.id !== this.lastShotId) {
      this.lastShotId = sh.id;
      const fwd = cam.look.clone().sub(cam.pos);
      fwd.y = 0;
      if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
      fwd.normalize();
      const baseAz = Math.atan2(fwd.x, fwd.z);
      const az = baseAz + (p.az * Math.PI) / 180;
      const el = (p.el * Math.PI) / 180;
      this.frozenSunDir
        .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
        .normalize();
    }

    const sx = sh.subjectPos[0];
    const sy = sh.subjectPos[1];
    const sz = sh.subjectPos[2];
    this.sunLight.position.set(
      sx + this.frozenSunDir.x * 28,
      sy + this.frozenSunDir.y * 28,
      sz + this.frozenSunDir.z * 28
    );
    this.sunLight.target.position.set(sx, sy, sz);
    this.sunLight.target.updateMatrixWorld();

    this.sunLight.castShadow = true;
    this.sunLight.shadow.bias = p.bias;
    this.sunLight.shadow.normalBias = p.normalBias;
    const sc = this.sunLight.shadow.camera;
    const frustum = worldMode === "workshop" ? 5.5 : worldMode === "dock" ? 6.5 : worldMode === "sky" ? 14 : 13.5;
    sc.left = -frustum;
    sc.right = frustum;
    sc.top = frustum;
    sc.bottom = -frustum;
    sc.near = 2;
    sc.far = 70;
    sc.updateProjectionMatrix();

    this.sunLight.color.set(p.sunCol);
    this.sunLight.intensity = p.sunI;
    this.hemiLight.color.set(p.sky);
    this.hemiLight.groundColor.set(p.ground);
    this.hemiLight.intensity = p.hemiI;

    this.heroSky.mesh.castShadow = p.actorShadow;
    this.rivalSky.mesh.castShadow = p.actorShadow;
    this.heroFree.mesh.castShadow = p.actorShadow;
    this.rivalFree.mesh.castShadow = p.actorShadow;
    if (this._crowdActors) {
      for (const c of this._crowdActors) {
        c.mesh.castShadow = p.actorShadow;
      }
    }

    TONE.uLitCol.value.set(p.lit[0], p.lit[1], p.lit[2]);
    TONE.uShadeCol.value.set(p.shade[0], p.shade[1], p.shade[2]);
    TONE.uShadeLift.value.set(p.lift[0], p.lift[1], p.lift[2]);
    TONE.uLambert.value = p.lambert;
    TONE.uSideK.value = p.sideK;
    TONE.uTerm.value = p.term;
    TONE.uBounce.value.set(lk.bounce[0], lk.bounce[1], lk.bounce[2]);
    TONE.uSat.value = lk.sat;

    TONE.uLampPos.value.set(0.85, 2.68, -0.35);
    TONE.uLampCol.value.set(p.lampCol[0], p.lampCol[1], p.lampCol[2]);
    TONE.uLampRad.value = p.lampRad;
    TONE.uLampStrength.value = p.lampStrength;

    CHAR.uCharTint.value.set(p.charTint[0], p.charTint[1], p.charTint[2]);
    CHAR.uCharShade.value = p.charShade;
    CHAR.uGrad.value = p.charGrad;
    CHAR.uBodyGrad.value = p.bodyGrad;
    CHAR.uSideTint.value.set(p.sideTint[0], p.sideTint[1], p.sideTint[2]);
    CHAR.uCardLampPos.value.set(0.85, 2.68, -0.35);
    CHAR.uCardLampCol.value.set(p.lampCol[0], p.lampCol[1], p.lampCol[2]);
    CHAR.uCardLampRad.value = p.lampRad;
    CHAR.uCardLampStrength.value = p.lampStrength;

    this.blobMat.color.setRGB(p.blob[0] * 0.42, p.blob[1] * 0.40, p.blob[2] * 0.46);

    this.scene.fog = new THREE.Fog(p.fog, p.fogNear, p.fogFar);
    this.skyRig.uniforms.uHaze.value.set(lk.sky.c[0]);
    this.skyRig.uniforms.uHor.value.set(lk.sky.c[1]);
    this.skyRig.uniforms.uMid.value.set(lk.sky.c[3]);
    this.skyRig.uniforms.uZenith.value.set(lk.sky.c[4]);
    this.skyRig.uniforms.uSunDir.value.copy(this.frozenSunDir);
    this.skyRig.uniforms.uSunCol.value.set(p.sunCol);

    if (this._aerial) {
      this._aerial.riverMat.uniforms.uTime.value = f / 30;
    }
    if (this._dk) {
      this._dk.waterMat.uniforms.uTime.value = f / 30;
      this._dk.waterMat.uniforms.uBase.value.set(lk.water.mid);
      this._dk.waterMat.uniforms.uCrest.value.set(lk.water.crest);
      this._dk.waterMat.uniforms.uShade.value.set(lk.water.trough);
      this._dk.waterMat.uniforms.uGlint.value.set(lk.water.glint);
      this._dk.waterMat.uniforms.uFog.value.set(p.fog);
      this._dk.waterMat.uniforms.uFogD.value = 1.0 / Math.max(40, p.fogFar);
    }

    if (this.lastLightMode !== mode) {
      this.lastLightMode = mode;
      const cPal = { lit: lk.cloud.lit, mid: lk.cloud.mid, shade: lk.cloud.shade };
      for (const c of this.clouds) {
        c.mat.uniforms.uMap.value = cloudHD(c.seed, cPal);
      }
    }

    if (inkPass) {
      const gain = mode === "workshop" ? 0.44 : mode === "golden" ? 0.34 : 0.38;
      inkPass.configure(gain, p.fog, 0.98);
    }

    this.skyRig.mesh.position.copy(cam.pos);
    for (const c of this.clouds) {
      c.mesh.visible = worldMode !== "workshop";
      if (c.mesh.visible) {
        c.mesh.position.set(c.base.x + Math.sin(f * 0.008 + c.seed) * 1.4, c.base.y, c.base.z);
        billboardY(c.mesh, cam.pos);
      }
    }
  }

  update(f: number, cam: CamPose, inkPass?: InkPass): LightMode {
    const sh = shotAt(f);
    const transitions = [
      BEATS.hookOpen,
      BEATS.holeReveal,
      BEATS.prizeCut,
      BEATS.grandPrizeBeat,
      BEATS.copyCut,
      BEATS.snipHit,
      BEATS.rockLaugh,
      BEATS.morningCut,
      BEATS.heroShockCut,
      BEATS.lookUpHole,
      BEATS.blueSkyHole,
      BEATS.bowlCut,
      BEATS.bowlRock + 72,
      BEATS.heroSteadyCut,
      BEATS.mudHit,
    ];

    if (this._aerial) this._aerial.group.visible = false;
    if (this._fg) this._fg.group.visible = false;
    if (this._ws) this._ws.group.visible = false;
    if (this._dk) this._dk.group.visible = false;

    if (sh.mode === "sky") this.getAerial().group.visible = true;
    else if (sh.mode === "fairground") this.getFg().fg.group.visible = true;
    else if (sh.mode === "workshop") this.getWs().group.visible = true;
    else if (sh.mode === "dock") this.getDk().group.visible = true;

    this.applyLightAndAtmosphere(f, sh.light, sh.mode, cam, inkPass);

    this.heroChute.group.visible = false;
    this.rivalChute.group.visible = false;
    this.heroFree.mesh.visible = false;
    this.rivalFree.mesh.visible = false;

    const blobs: THREE.Vector3[] = [];

    if (sh.mode === "sky") {
      this.updateSky(f, cam, transitions);
    } else if (sh.mode === "fairground") {
      this.updateFairground(f, cam, transitions, blobs);
    } else if (sh.mode === "workshop") {
      this.updateWorkshop(f, cam, transitions, blobs);
    } else if (sh.mode === "dock") {
      this.updateDock(f, cam, transitions, blobs);
    }

    this.blobMesh.visible = blobs.length > 0;
    this.blobMesh.count = Math.min(blobs.length, 20);
    for (let i = 0; i < this.blobMesh.count; i++) {
      _dummy.position.copy(blobs[i]);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      this.blobMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.blobMesh.instanceMatrix.needsUpdate = true;

    return sh.light;
  }

  private updateWindRibbons(f: number, centerY: number): void {
    const aerial = this.getAerial();
    const period = 20;
    for (let i = 0; i < aerial.windRibbons.length; i++) {
      const m = aerial.windRibbons[i];
      const ang = (i / aerial.windRibbons.length) * Math.PI * 2;
      const rad = 3.0 + (i % 4) * 1.15;
      const t = ((f + i * 3.1) % period) / period;
      m.position.set(
        Math.cos(ang) * rad,
        centerY - 7.0 + t * 14.0,
        Math.sin(ang) * rad * 0.55 - 1.4
      );
      m.visible = true;
    }
  }

  private animateCanopyChevrons(rig: ParachuteRig, f: number, vented: boolean, visible: boolean): void {
    for (let i = 0; i < rig.airflowChevrons.length; i++) {
      const ch = rig.airflowChevrons[i];
      ch.visible = visible;
      if (!visible) continue;
      const cyc = (f * 0.055 + i / rig.airflowChevrons.length) % 1;
      if (vented) {
        const spread = ((i % 3) - 1) * 0.14;
        ch.position.set(spread, 0.25 + cyc * 2.15, ((i % 2) - 0.5) * 0.12);
        ch.rotation.set(0, 0, 0);
      } else {
        const side = i % 2 === 0 ? -1 : 1;
        ch.position.set(side * (1.25 + cyc * 1.15), -0.15 + cyc * 0.95, ((i % 3) - 1) * 0.16);
        ch.rotation.set(0, 0, -side * (Math.PI * 0.36 + cyc * 0.25));
      }
      const sc = Math.sin(cyc * Math.PI) * 1.15;
      ch.scale.setScalar(Math.max(0.05, sc));
    }
  }

  private updateSky(f: number, cam: CamPose, transitions: number[]): void {
    const aerial = this.getAerial();
    for (const b of aerial.windmillBlades) {
      b.rotation.z = -f * 0.04;
    }
    const sim = parachuteSimAt(f);

    if (f < BEATS.prizeCut) {
      this.updateWindRibbons(f, 44.2);
      aerial.aerialBalloon.group.visible = f < BEATS.holeReveal;
      aerial.aerialBalloon.group.position.set(0, 46.2 + Math.sin(f * 0.05) * 0.1, -2.5);
      aerial.aerialBalloon.flame.visible = true;
      aerial.aerialBalloon.flame.scale.set(1, 0.8 + Math.sin(f * 0.8) * 0.22, 1);

      if (f < BEATS.hookOpen) {
        const jt = smootherstep(0, BEATS.hookOpen, f);
        this.ensureParent(this.heroFree.mesh, this.skyContainer);
        this.ensureParent(this.rivalFree.mesh, this.skyContainer);
        this.heroFree.mesh.visible = true;
        this.rivalFree.mesh.visible = true;
        this.heroFree.mesh.position.set(-0.72 - jt * 0.15, 45.0 - jt * 2.2, 0.1 + jt * 0.45);
        this.rivalFree.mesh.position.set(0.76 + jt * 0.15, 44.8 - jt * 2.6, -0.1 + jt * 0.35);
        this.heroFree.update(
          f >= BEATS.hookOpen - 6 ? "focused" : "happy",
          f >= BEATS.hookOpen - 8 ? "ripcord" : "freefall",
          1,
          blinkAt(f, 11, transitions),
          f * 0.20,
          0
        );
        this.rivalFree.update("smug", "freefall", -1, blinkAt(f, 29, transitions), f * 0.18, 0);
        billboardY(this.heroFree.mesh, cam.pos);
        billboardY(this.rivalFree.mesh, cam.pos);
      } else {
        this.heroChute.group.visible = true;
        const openT = smootherstep(BEATS.hookOpen, BEATS.hookOpen + 18, f);
        const bounce = 1 + Math.sin(openT * Math.PI) * 0.12;
        this.heroChute.canopy.scale.set(
          (0.20 + openT * 0.80) * bounce,
          0.25 + openT * 0.75,
          (0.20 + openT * 0.80) * bounce
        );
        this.heroChute.airRibbons.visible = f >= BEATS.hookOpen + 12;
        this.heroChute.airRibbons.rotation.y = f * 0.06;
        this.animateCanopyChevrons(this.heroChute, f, true, f >= BEATS.holeReveal - 6);
        this.heroChute.group.position.set(0.0, 44.3 + Math.sin(f * 0.06) * 0.08, 0);
        this.heroChute.group.rotation.z = Math.sin(f * 0.05) * 0.02;
        const lookingUp = f >= BEATS.holeReveal - 2;
        this.heroSky.update(
          lookingUp ? "gasp" : "happy",
          "hang",
          0,
          blinkAt(f, 11, transitions),
          f * 0.05,
          lookingUp ? -14 : 0,
          0,
          lookingUp ? -0.85 : 0
        );
        billboardY(this.heroSky.mesh, cam.pos);
      }
      return;
    }

    aerial.aerialBalloon.group.visible = false;

    if (f < BEATS.heroShockCut) {
      this.updateWindRibbons(f, 41.5);
      this.rivalChute.group.visible = true;
      const openT = smootherstep(BEATS.rivalOpenCut, BEATS.rivalOpenCut + 14, f);
      this.rivalChute.canopy.scale.set(0.18 + openT * 0.82, 0.22 + openT * 0.78, 0.18 + openT * 0.82);
      const swayRad = (sim.rivalAngleDeg * Math.PI) / 180;
      this.rivalChute.group.position.set(swayRad * 1.15, 42.6 - Math.abs(swayRad) * 0.3, 0);
      this.rivalChute.group.rotation.z = swayRad;
      const wobbly = Math.abs(sim.rivalAngleDeg) > 6;
      this.rivalChute.airRibbons.visible = wobbly;
      this.rivalChute.airRibbons.rotation.y = -f * 0.11;
      this.animateCanopyChevrons(this.rivalChute, f, false, wobbly);
      const panic = f >= BEATS.rivalOpenCut + 45;
      this.rivalSky.update(panic ? "panic" : "smug", panic ? "flail" : "hang", 0, blinkAt(f, 29, transitions), f * 0.16, 0);
      billboardY(this.rivalSky.mesh, cam.pos);
      return;
    }

    if (f < BEATS.bowlCut) {
      this.updateWindRibbons(f, 41.8);
      if (f < BEATS.lookUpHole - 14) {
        this.ensureParent(this.heroFree.mesh, this.skyContainer);
        this.heroFree.mesh.visible = true;
        this.heroFree.mesh.position.set(0, 42.6 + Math.sin(f * 0.35) * 0.14, 0);
        this.heroFree.update("focused", "ripcord", 1, blinkAt(f, 11, transitions), f * 0.22, 0);
        billboardY(this.heroFree.mesh, cam.pos);
      } else {
        this.heroChute.group.visible = true;
        const popT = smootherstep(BEATS.lookUpHole - 14, BEATS.lookUpHole + 6, f);
        this.heroChute.canopy.scale.set(0.2 + popT * 0.8, 0.24 + popT * 0.76, 0.2 + popT * 0.8);
        this.heroChute.group.position.set(0, 43.1 + Math.sin(f * 0.06) * 0.08, 0);
        this.heroChute.group.rotation.z = Math.sin(f * 0.05) * 0.025;
        this.heroChute.airRibbons.visible = popT > 0.5;
        this.heroChute.airRibbons.rotation.y = f * 0.05;
        this.animateCanopyChevrons(this.heroChute, f, true, f >= BEATS.blueSkyHole - 6);
        const sawHole = f >= BEATS.lookUpHole;
        const tooLate = f >= BEATS.tooLateBeat;
        this.heroSky.update(
          tooLate ? "wince" : sawHole ? "gasp" : "happy",
          tooLate ? "chill" : "hang",
          0,
          blinkAt(f, 11, transitions),
          f * 0.06,
          sawHole ? -16 : 0,
          0,
          sawHole ? -0.9 : 0
        );
        billboardY(this.heroSky.mesh, cam.pos);
      }
      return;
    }

    if (f < BEATS.heroSteadyCut) {
      this.updateWindRibbons(f, 41.5);
      this.rivalChute.group.visible = true;
      this.rivalChute.canopy.scale.set(1, 1, 1);
      const swayRad = (sim.rivalAngleDeg * Math.PI) / 180;
      const latX = Math.sin(swayRad) * 0.48;
      this.rivalChute.group.position.set(latX, 42.6 - Math.abs(swayRad) * 0.42, 0);
      this.rivalChute.group.rotation.z = swayRad;
      this.rivalChute.airRibbons.visible = true;
      this.rivalChute.airRibbons.rotation.y = -f * 0.13;
      this.animateCanopyChevrons(this.rivalChute, f, false, true);
      this.rivalSky.update("panic", "flail", 0, blinkAt(f, 29, transitions), f * 0.24, 0);
      billboardY(this.rivalSky.mesh, cam.pos);
      return;
    }

    this.updateWindRibbons(f, 41.5);
    this.heroChute.group.visible = true;
    this.heroChute.canopy.scale.set(1, 1, 1);
    this.heroChute.group.position.set(0, 42.6 + Math.sin(f * 0.05) * 0.07, 0);
    this.heroChute.group.rotation.z = (sim.heroSteadinessDeg * Math.PI) / 180;
    this.heroChute.airRibbons.visible = true;
    this.heroChute.airRibbons.rotation.y = f * 0.05;
    this.animateCanopyChevrons(this.heroChute, f, true, true);
    this.heroSky.update("proud", "chill", 0, blinkAt(f, 11, transitions), f * 0.05, 0);
    billboardY(this.heroSky.mesh, cam.pos);
  }

  private updateFairground(
    f: number,
    cam: CamPose,
    transitions: number[],
    blobs: THREE.Vector3[]
  ): void {
    const { fg, crowd } = this.getFg();
    const wRot = f * 0.008;
    fg.ferrisWheel.rotation.z = wRot;
    for (const g of fg.ferrisGondolas) {
      g.rotation.z = -wRot;
    }

    const showFinaleConfetti = f >= BEATS.outroCut || f < BEATS.copyCut;
    for (let i = 0; i < fg.confetti.length; i++) {
      const st = fg.confetti[i];
      st.visible = showFinaleConfetti;
      if (st.visible) {
        const ang = f * 0.04 + i * 0.65;
        const rad = f >= BEATS.outroCut ? 1.45 + (i % 3) * 0.45 : 0.95 + (i % 3) * 0.35;
        const cx = f >= BEATS.outroCut ? 0.55 : 0.0;
        const cz = f >= BEATS.outroCut ? -0.45 : -4.8;
        const cy = f >= BEATS.outroCut ? 1.15 + ((f * 0.02 + i * 0.25) % 1.55) : 1.7 + Math.sin(ang * 2) * 0.28;
        st.position.set(cx + Math.cos(ang) * rad, cy, cz + Math.sin(ang) * rad * 0.6);
        st.rotation.z = Math.sin(f * 0.1 + i) * 0.5;
        billboardY(st, cam.pos);
      }
    }

    fg.mudSign.visible = f >= BEATS.landingCut;
    const splashWin = f >= BEATS.mudHit && f < BEATS.mudHit + 28;
    fg.mudSplash.visible = splashWin;
    fg.rivalMudChute.visible = f >= BEATS.mudHit;
    for (let i = 0; i < fg.mudDrops.length; i++) {
      const md = fg.mudDrops[i];
      if (f >= BEATS.mudHit && f < BEATS.mudHit + 28) {
        md.visible = true;
        const dt = (f - BEATS.mudHit) / 26;
        const a = (i / fg.mudDrops.length) * Math.PI * 2;
        md.position.set(
          Math.cos(a) * (0.42 + dt * 1.18),
          Math.max(0.06, 0.16 + dt * 1.28 - dt * dt * 1.55),
          Math.sin(a) * (0.42 + dt * 1.08)
        );
      } else {
        md.visible = false;
      }
    }
    if (splashWin) {
      const t = (f - BEATS.mudHit) / 28;
      const env = Math.sin(t * Math.PI);
      fg.mudSplash.scale.set(0.6 + t * 0.45, Math.max(0.08, env * 1.15), 0.6 + t * 0.45);
    }

    fg.trophyGroup.visible = f < BEATS.outroCut;

    const cheering = (f >= BEATS.morningCut && f < BEATS.rivalOpenCut) || f >= BEATS.landingCut;
    for (let i = 0; i < crowd.length; i++) {
      const act = crowd[i];
      const base = fg.crowdBasePos[i];
      const jump = cheering ? Math.abs(Math.sin(f * 0.22 + i * 0.9)) * 0.22 : 0;
      fg.crowdAnchors[i].position.set(base.x, base.y + jump, base.z);
      act.update(
        cheering ? "happy" : f >= BEATS.grandPrizeBeat && f < BEATS.copyCut ? "awe" : i % 3 === 0 ? "happy" : "neutral",
        cheering ? "wave" : "stand",
        base.x < 0 ? 1 : -1,
        blinkAt(f, 100 + i * 13, transitions),
        f * 0.14 + i * 0.4,
        0
      );
      billboardY(act.mesh, cam.pos);
      blobs.push(new THREE.Vector3(base.x, 0.055, base.z));
    }

    if (f < BEATS.copyCut) {
      fg.heroBalloon.group.position.set(-5.7, 0.04, -4.8);
      fg.rivalBalloon.group.position.set(5.7, 0.04, -4.8);
      fg.heroBalloon.flame.visible = false;
      fg.heroBalloon.flameHalo.visible = false;
      fg.rivalBalloon.flame.visible = false;
      fg.rivalBalloon.flameHalo.visible = false;

      this.ensureParent(this.heroFree.mesh, fg.heroAnchor);
      this.ensureParent(this.rivalFree.mesh, fg.rivalAnchor);
      fg.heroAnchor.position.set(-1.15, 0.04, -1.6);
      fg.rivalAnchor.position.set(1.18, 0.04, -2.5);
      this.heroFree.mesh.position.set(0, 0, 0);
      this.rivalFree.mesh.position.set(0, 0, 0);
      this.heroFree.mesh.visible = true;
      this.rivalFree.mesh.visible = true;

      const excited = f >= BEATS.grandPrizeBeat - 8;
      this.heroFree.update(
        excited ? "awe" : "deadpan",
        "wallet",
        1,
        blinkAt(f, 11, transitions),
        ((f - BEATS.prizeCut) * 0.025) % 1,
        0,
        excited ? 0.5 : 0,
        excited ? -0.2 : 0
      );
      this.rivalFree.update("smug", "stand", -1, blinkAt(f, 29, transitions), 0, 0);
      billboardY(this.heroFree.mesh, cam.pos);
      billboardY(this.rivalFree.mesh, cam.pos);
      blobs.push(new THREE.Vector3(-1.15, 0.058, -1.6), new THREE.Vector3(1.18, 0.058, -2.5));
      return;
    }

    if (f < BEATS.nightCut) {
      fg.heroBalloon.group.position.set(-5.7, 0.04, -4.8);
      fg.rivalBalloon.group.position.set(5.7, 0.04, -4.8);
      this.ensureParent(this.rivalFree.mesh, fg.rivalAnchor);
      fg.rivalAnchor.position.set(6.95, 0.04, -3.55);
      this.rivalFree.mesh.position.set(0, 0, 0);
      this.rivalFree.mesh.visible = true;
      this.rivalFree.update(
        f >= BEATS.copyCut + 58 ? "evil" : "smug",
        "sketch",
        1,
        blinkAt(f, 29, transitions),
        f * 0.14,
        0
      );
      billboardY(this.rivalFree.mesh, cam.pos);
      blobs.push(new THREE.Vector3(6.95, 0.058, -3.55));
      return;
    }

    if (f < BEATS.rivalOpenCut) {
      const burn = f >= BEATS.balloonRise - 18;
      const flicker = 0.78 + Math.sin(f * 0.85) * 0.22;
      fg.heroBalloon.flame.visible = burn;
      fg.heroBalloon.flameHalo.visible = burn;
      fg.rivalBalloon.flame.visible = burn;
      fg.rivalBalloon.flameHalo.visible = burn;
      fg.heroBalloon.flame.scale.set(1, flicker, 1);
      fg.rivalBalloon.flame.scale.set(1, 0.9 + Math.cos(f * 0.8) * 0.2, 1);

      const riseT = smootherstep(BEATS.balloonRise - 16, BEATS.waveCrowd - 6, f);
      const liftY = 0.04 + riseT * 12.2;
      fg.heroBalloon.group.position.set(-2.15, liftY, -3.4);
      fg.rivalBalloon.group.position.set(2.15, liftY + riseT * 0.35, -3.8);

      this.heroFree.mesh.visible = true;
      this.rivalFree.mesh.visible = true;

      if (f < BEATS.balloonRise - 28) {
        this.ensureParent(this.heroFree.mesh, fg.heroAnchor);
        this.ensureParent(this.rivalFree.mesh, fg.rivalAnchor);
        fg.heroAnchor.position.set(-1.15, 0.04, -1.6);
        fg.rivalAnchor.position.set(1.18, 0.04, -2.5);
        this.heroFree.mesh.position.set(0, 0, 0);
        this.rivalFree.mesh.position.set(0, 0, 0);
        this.heroFree.update("proud", "stand", 1, blinkAt(f, 11, transitions), 0, 0);
        this.rivalFree.update("smug", "stand", -1, blinkAt(f, 29, transitions), 0, 0);
        blobs.push(new THREE.Vector3(-1.15, 0.058, -1.6), new THREE.Vector3(1.18, 0.058, -2.5));
      } else if (f < BEATS.leapMoment) {
        this.ensureParent(this.heroFree.mesh, fg.heroBalloon.riderAnchor);
        this.ensureParent(this.rivalFree.mesh, fg.rivalBalloon.riderAnchor);
        this.heroFree.mesh.position.set(0, 0, 0);
        this.rivalFree.mesh.position.set(0, 0, 0);
        const waving = f >= BEATS.waveCrowd - 6;
        this.heroFree.update(waving ? "happy" : "proud", waving ? "wave" : "stand", 1, blinkAt(f, 11, transitions), f * 0.22, 0);
        this.rivalFree.update("smug", waving ? "wave" : "stand", -1, blinkAt(f, 29, transitions), f * 0.18, 0);
      } else {
        const jt = clamp01((f - BEATS.leapMoment) / 16);
        this.ensureParent(this.heroFree.mesh, fg.group);
        this.ensureParent(this.rivalFree.mesh, fg.group);
        this.heroFree.mesh.position.set(-1.65, liftY + 0.2 - jt * 4.8, -2.4);
        this.rivalFree.mesh.position.set(1.65, liftY + 0.4 - jt * 4.6, -2.6);
        this.heroFree.update("happy", "freefall", 1, blinkAt(f, 11, transitions), f * 0.25, 0);
        this.rivalFree.update("smug", "freefall", -1, blinkAt(f, 29, transitions), f * 0.25, 0);
      }
      billboardY(this.heroFree.mesh, cam.pos);
      billboardY(this.rivalFree.mesh, cam.pos);
      return;
    }

    fg.heroBalloon.group.position.set(-14.5, 0.04, -18.5);
    fg.rivalBalloon.group.position.set(14.5, 0.04, -18.5);
    fg.heroBalloon.flame.visible = false;
    fg.heroBalloon.flameHalo.visible = false;
    fg.rivalBalloon.flame.visible = false;
    fg.rivalBalloon.flameHalo.visible = false;

    if (f < BEATS.landingCut + 28) {
      const landT = smootherstep(BEATS.landingCut, BEATS.landingCut + 28, f);
      this.heroChute.group.visible = true;
      this.heroChute.canopy.scale.setScalar(1 - landT * 0.25);
      this.heroChute.group.position.set(0, 10.6 - landT * 7.36, 0);
      this.heroChute.group.rotation.z = 0;
      this.heroChute.airRibbons.visible = true;
      this.animateCanopyChevrons(this.heroChute, f, true, landT < 0.75);
      this.heroSky.update("happy", "hang", 0, blinkAt(f, 11, transitions), f * 0.05, 0);
      billboardY(this.heroSky.mesh, cam.pos);
    } else {
      const outroX = smootherstep(BEATS.outroCut - 6, BEATS.outroCut + 24, f) * 0.55;
      this.ensureParent(this.heroFree.mesh, fg.heroAnchor);
      fg.heroAnchor.position.set(outroX, 0.068, f >= BEATS.outroCut ? -0.45 : 0);
      this.heroFree.mesh.position.set(0, 0, 0);
      this.heroFree.mesh.visible = true;
      const isOutro = f >= BEATS.outroCut;
      this.heroFree.update(
        isOutro ? (f > BEATS.outroCut + 55 ? "happy" : "proud") : "happy",
        isOutro ? "trophy" : "wave",
        0,
        blinkAt(f, 11, transitions),
        f * 0.16,
        0
      );
      billboardY(this.heroFree.mesh, cam.pos);
      blobs.push(new THREE.Vector3(outroX, 0.075, fg.heroAnchor.position.z));
    }

    if (f >= BEATS.rivalSwingBeat && f < BEATS.mudHit) {
      const st = clamp01((f - BEATS.rivalSwingBeat) / (BEATS.mudHit - BEATS.rivalSwingBeat));
      this.rivalChute.group.visible = true;
      this.rivalChute.canopy.scale.set(1, 1, 1);
      this.rivalChute.group.position.set(3.2 + st * 1.4, 7.6 - st * 4.35, 0.25 + st * 0.15);
      this.rivalChute.group.rotation.z = Math.sin((f - BEATS.rivalSwingBeat) * 0.27) * 0.48;
      this.rivalChute.airRibbons.visible = true;
      this.animateCanopyChevrons(this.rivalChute, f, false, true);
      this.rivalSky.update(f > BEATS.mudHit - 12 ? "wince" : "panic", "flail", 0, blinkAt(f, 29, transitions), f * 0.25, 0);
      billboardY(this.rivalSky.mesh, cam.pos);
    } else if (f >= BEATS.mudHit) {
      this.ensureParent(this.rivalFree.mesh, fg.rivalAnchor);
      fg.rivalAnchor.position.set(4.6, -0.10, 0.4);
      this.rivalFree.mesh.position.set(0, 0, 0);
      this.rivalFree.mesh.visible = true;
      this.rivalFree.update("muddy", "mudSit", 0, blinkAt(f, 29, transitions), 0, 0);
      billboardY(this.rivalFree.mesh, cam.pos);
    }
  }

  private updateWorkshop(
    f: number,
    cam: CamPose,
    transitions: number[],
    blobs: THREE.Vector3[]
  ): void {
    const ws = this.getWs();
    this.ensureParent(this.heroFree.mesh, ws.heroAnchor);
    this.heroFree.mesh.position.set(0, 0, 0);
    this.heroFree.mesh.visible = true;
    this.heroFree.update("snore", "snoreSit", 1, 2, f * 0.05, Math.sin(f * 0.06) * 4);
    billboardY(this.heroFree.mesh, cam.pos);

    for (let i = 0; i < ws.zzzCards.length; i++) {
      const zc = ws.zzzCards[i];
      const cyc = (f * 0.025 + i * 0.33) % 1;
      zc.visible = true;
      zc.position.set(-1.38 + cyc * 0.35, 1.46 + cyc * 0.65, -0.68);
      const sc = Math.sin(cyc * Math.PI) * (0.7 + i * 0.12);
      zc.scale.setScalar(Math.max(0.01, sc));
      billboardY(zc, cam.pos);
    }

    ws.lampHalo.scale.setScalar(1 + Math.sin(f * 0.1) * 0.04);
    billboardY(ws.lampHalo, cam.pos);

    this.ensureParent(this.rivalFree.mesh, ws.rivalAnchor);
    this.rivalFree.mesh.visible = true;

    const cutDone = f >= BEATS.snipHit;
    const laughPhase = f >= BEATS.rockLaugh;

    if (f < BEATS.nightCut + 54) {
      const walkT = smootherstep(BEATS.nightCut, BEATS.nightCut + 54, f);
      ws.rivalAnchor.position.set(-0.35 + walkT * 0.88, 0.01, -1.78);
      this.rivalFree.update("evil", "sneak", 1, blinkAt(f, 29, transitions), f * 0.14, 0);
    } else if (!laughPhase) {
      ws.rivalAnchor.position.set(0.53, 0.01, -1.78);
      this.rivalFree.update("evil", "push", 0, blinkAt(f, 29, transitions), f * 0.14, 0);
    } else {
      ws.rivalAnchor.position.set(0.68, 0.01, -1.72);
      this.rivalFree.update("cackle", "stand", 0, blinkAt(f, 29, transitions), f * 0.14, -6);
    }
    this.rivalFree.mesh.position.set(0, 0, 0);
    billboardY(this.rivalFree.mesh, cam.pos);
    blobs.push(ws.rivalAnchor.position.clone().setY(0.015));

    ws.shearsGroup.visible = f >= BEATS.nightCut + 50 && f < BEATS.rockLaugh;
    if (ws.shearsGroup.visible) {
      ws.shearsGroup.position.set(0.53, 1.06, -0.58);
      ws.shearsGroup.rotation.set(0.32, 0.25, -0.2);
      const openA =
        f < BEATS.snipHit - 5
          ? 0.36
          : f < BEATS.snipHit
          ? 0.36 * (1 - clamp01((f - (BEATS.snipHit - 5)) / 5))
          : 0.03;
      ws.bladeA.rotation.z = openA;
      ws.bladeB.rotation.z = -openA;
    }

    if (!cutDone) {
      ws.cutoutDisc.position.set(-0.32, 0.947, 0.04);
      ws.cutoutDisc.rotation.set(-Math.PI / 2, 0, 0);
    } else {
      const flyT = smootherstep(BEATS.snipHit, BEATS.snipHit + 18, f);
      ws.cutoutDisc.position.set(
        -0.32 - flyT * 0.92,
        0.947 + Math.sin(flyT * Math.PI) * 0.35 + 0.008,
        0.04 + flyT * 0.38
      );
      ws.cutoutDisc.rotation.set(-Math.PI / 2, flyT * 0.5, 0);
    }

    ws.packFlap.rotation.x = -0.35;
    ws.thoughtBubble.visible = laughPhase;
    if (laughPhase) {
      const pop = smootherstep(BEATS.rockLaugh, BEATS.rockLaugh + 10, f);
      ws.thoughtBubble.position.set(-0.22, 2.24 + Math.sin(f * 0.12) * 0.05, -1.55);
      ws.thoughtBubble.scale.setScalar(0.15 + pop * 0.72);
      billboardY(ws.thoughtBubble, cam.pos);
    }
  }

  private updateDock(
    f: number,
    cam: CamPose,
    transitions: number[],
    blobs: THREE.Vector3[]
  ): void {
    const dk = this.getDk();
    const sim = parachuteSimAt(f);
    this.ensureParent(this.heroFree.mesh, dk.heroAnchor);
    this.heroFree.mesh.position.set(0, 0, 0);
    this.heroFree.mesh.visible = true;
    this.heroFree.update(
      sim.bowlVented ? "happy" : f >= BEATS.bowlRock ? "gasp" : "focused",
      "push",
      1,
      blinkAt(f, 11, transitions),
      0,
      0
    );
    billboardY(this.heroFree.mesh, cam.pos);
    blobs.push(new THREE.Vector3(-0.15, 0.87, -0.82));

    dk.lakeBoat.position.y = -0.45 + Math.sin(f * 0.06) * 0.06;
    dk.lakeBoat.rotation.z = Math.sin(f * 0.05) * 0.04;

    const depthT = smootherstep(BEATS.bowlCut + 12, BEATS.bowlRock - 6, f);
    const bowlY = 0.62 - depthT * 0.26;
    const tiltRad = (sim.bowlTiltDeg * Math.PI) / 180;

    dk.bowlGroup.position.set(0, bowlY, 0);
    dk.bowlGroup.rotation.z = tiltRad;

    const wp = dk.waterTopGeo.attributes.position as THREE.BufferAttribute;
    const baseY = this.waterTopBaseY!;
    const tSec = f * 0.14;
    const sloshAmp = f >= BEATS.bowlRock && !sim.bowlVented ? 0.032 : 0.012;
    for (let i = 0; i < wp.count; i++) {
      const vx = wp.getX(i);
      const vz = wp.getZ(i);
      const wave =
        Math.sin(vx * 5.2 + tSec) * Math.cos(vz * 4.8 - tSec * 0.8) * sloshAmp +
        (sim.bowlVented ? Math.exp(-(vx * vx + vz * vz) * 9) * 0.045 * (0.7 + 0.3 * Math.sin(tSec * 2)) : 0);
      wp.setY(i, baseY[i] + wave);
    }
    wp.needsUpdate = true;

    dk.ventCap.visible = !sim.bowlVented;
    dk.airPocket.visible = !sim.bowlVented;
    if (dk.airPocket.visible) {
      dk.airPocket.rotation.z = -tiltRad * 0.35;
    }

    const isRocking = f >= BEATS.bowlCut + 18 && !sim.bowlVented;
    for (let i = 0; i < dk.chaosArrows.length; i++) {
      const a = dk.chaosArrows[i];
      a.visible = isRocking;
      if (isRocking) {
        const cyc = (f * 0.07 + i / dk.chaosArrows.length) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        a.position.set(side * (0.28 + cyc * 0.34), bowlY + 0.02 + cyc * 0.44, ((i % 3) - 1) * 0.14);
        a.rotation.set(0, 0, -side * (0.65 - cyc * 0.35));
        a.scale.setScalar(Math.sin(cyc * Math.PI) * 1.15);
      }
    }

    dk.ventJetBeam.visible = sim.bowlVented;
    if (sim.bowlVented) {
      const pulse = 0.92 + Math.sin(f * 0.45) * 0.08;
      dk.ventJetBeam.position.set(0, bowlY + 0.62, 0);
      dk.ventJetBeam.scale.set(pulse, 1, pulse);
    }

    for (let i = 0; i < dk.ventJetArrows.length; i++) {
      const a = dk.ventJetArrows[i];
      a.visible = sim.bowlVented;
      if (sim.bowlVented) {
        const cyc = (f * 0.075 + i / dk.ventJetArrows.length) % 1;
        a.position.set(((i % 3) - 1) * 0.05, bowlY + 0.34 + cyc * 0.65, 0.05);
        a.rotation.set(0, 0, 0);
        a.scale.setScalar(Math.sin(cyc * Math.PI) * 1.15);
      }
    }

    for (let i = 0; i < dk.bubbles.length; i++) {
      const b = dk.bubbles[i];
      const cyc = (f * 0.045 + i * 0.17) % 1;
      b.visible = true;
      if (!sim.bowlVented) {
        const side = i % 2 === 0 ? -1 : 1;
        const bx = side * (0.26 + cyc * 0.15 + Math.sin(cyc * 8 + i) * 0.03);
        const by = bowlY + cyc * (0.85 - bowlY);
        const bz = Math.sin(i * 1.9) * 0.14;
        b.position.set(bx, Math.min(0.84, by), bz);
      } else {
        const bx = Math.sin(cyc * 6 + i) * 0.035;
        const by = bowlY + 0.33 + cyc * (0.88 - (bowlY + 0.33));
        const bz = Math.cos(i * 1.7) * 0.035;
        b.position.set(bx, Math.min(0.86, by), bz);
      }
      b.scale.setScalar(0.8 + Math.sin(cyc * Math.PI) * 0.45);
    }
  }

  getTrackingAnchors(f: number): TrackingAnchors {
    const sh = shotAt(f);
    this.scene.updateMatrixWorld(true);

    const heroPos = new THREE.Vector3();
    if (sh.mode === "sky" && this.heroChute.group.visible) {
      this.heroSky.mesh.getWorldPosition(heroPos);
    } else {
      this.heroFree.mesh.getWorldPosition(heroPos);
    }

    const rivalPos = new THREE.Vector3();
    if ((sh.mode === "sky" || sh.mode === "fairground") && this.rivalChute.group.visible) {
      this.rivalSky.mesh.getWorldPosition(rivalPos);
    } else {
      this.rivalFree.mesh.getWorldPosition(rivalPos);
    }

    const heroHole = new THREE.Vector3();
    this.heroChute.canopy.getWorldPosition(heroHole);
    heroHole.y += 1.32;

    const rivalCanopy = new THREE.Vector3();
    this.rivalChute.canopy.getWorldPosition(rivalCanopy);
    rivalCanopy.y += 0.9;

    const bowlPos = new THREE.Vector3();
    if (this._dk) this._dk.bowlGroup.getWorldPosition(bowlPos);

    const shearsPos = new THREE.Vector3(0.55, 1.0, -0.60);
    if (this._ws && f < BEATS.rockLaugh) {
      this._ws.shearsGroup.getWorldPosition(shearsPos);
    }

    return {
      heroHead: heroPos.clone().add(new THREE.Vector3(0, 1.72, 0)),
      heroChest: heroPos.clone().add(new THREE.Vector3(0, 1.08, 0)),
      heroHole,
      rivalHead: rivalPos.clone().add(new THREE.Vector3(0, 1.75, 0)),
      rivalCanopy,
      prizeChest: new THREE.Vector3(0.05, 1.65, -4.75),
      easelBoard: new THREE.Vector3(8.5, 1.65, -4.65),
      shearsBlade: shearsPos,
      tankBowl: bowlPos.clone().add(new THREE.Vector3(0, 0.15, 0)),
      tankJetTop: bowlPos.clone().add(new THREE.Vector3(0, 0.55, 0)),
      mudTarget: new THREE.Vector3(4.6, 0.95, 0.4),
    };
  }
}
