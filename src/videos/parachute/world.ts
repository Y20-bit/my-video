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
import { BEATS, CamPose, clamp01, shotAt, smootherstep, WorldMode } from "./story";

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
  readonly aerial: AerialZoneRefs;
  readonly fg: FairgroundRefs;
  readonly ws: WorkshopRefs;
  readonly dk: DockRefs;

  readonly heroChute: ParachuteRig;
  readonly rivalChute: ParachuteRig;
  readonly skyContainer: THREE.Group;

  readonly heroSky: CartoonActor;
  readonly rivalSky: CartoonActor;
  readonly heroFree: CartoonActor;
  readonly rivalFree: CartoonActor;
  readonly crowdActors: CartoonActor[];

  readonly blobMesh: THREE.InstancedMesh;
  readonly blobMat: THREE.MeshBasicMaterial;
  readonly blobTex: THREE.CanvasTexture;

  private lastLightMode: LightMode | null = null;
  private lastShotId = "";
  private frozenSunDir = new THREE.Vector3(-0.48, 0.64, 0.60).normalize();

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#b8d0ec", 28, 320);

    this.sunLight = new THREE.DirectionalLight("#fff4e2", 2.6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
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

    this.aerial = buildAerialZone();
    this.scene.add(this.aerial.group);

    this.fg = buildFairgroundZone();
    this.scene.add(this.fg.group);

    this.ws = buildWorkshopZone();
    for (let i = 0; i < 3; i++) {
      const card = makeSpeechCard("Z", "#bce6ff");
      card.scale.setScalar(0.75 + i * 0.12);
      this.ws.group.add(card);
      this.ws.zzzCards.push(card);
    }
    this.scene.add(this.ws.group);

    this.dk = buildDockWaterZone();
    this.scene.add(this.dk.group);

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

    this.crowdActors = this.fg.crowdAnchors.map((anchor, idx) => {
      const a = new CartoonActor(makeTownOutfit(idx), idx % 5 === 0 ? 1.56 : 1.84, 1);
      anchor.add(a.mesh);
      return a;
    });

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

    this.sunLight.castShadow = mode !== "day";
    this.sunLight.shadow.bias = p.bias;
    this.sunLight.shadow.normalBias = p.normalBias;
    const sc = this.sunLight.shadow.camera;
    const frustum = worldMode === "workshop" ? 6.5 : worldMode === "dock" ? 7.5 : 15;
    sc.left = -frustum;
    sc.right = frustum;
    sc.top = frustum;
    sc.bottom = -frustum;
    sc.near = 2;
    sc.far = 75;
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
    for (const c of this.crowdActors) {
      c.mesh.castShadow = p.actorShadow;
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

    this.dk.waterMat.uniforms.uTime.value = f / 30;
    this.dk.waterMat.uniforms.uBase.value.set(lk.water.mid);
    this.dk.waterMat.uniforms.uCrest.value.set(lk.water.crest);
    this.dk.waterMat.uniforms.uShade.value.set(lk.water.trough);
    this.dk.waterMat.uniforms.uGlint.value.set(lk.water.glint);
    this.dk.waterMat.uniforms.uFog.value.set(p.fog);
    this.dk.waterMat.uniforms.uFogD.value = 1.0 / Math.max(40, p.fogFar);

    if (this.lastLightMode !== mode) {
      this.lastLightMode = mode;
      const cPal = { lit: lk.cloud.lit, mid: lk.cloud.mid, shade: lk.cloud.shade };
      for (const c of this.clouds) {
        const oldTex = c.mat.uniforms.uMap.value as THREE.Texture | null;
        c.mat.uniforms.uMap.value = cloudHD(c.seed, cPal);
        if (oldTex) oldTex.dispose();
      }
    }

    if (inkPass) {
      const gain = mode === "workshop" ? 0.44 : mode === "golden" ? 0.34 : 0.38;
      inkPass.configure(gain, p.fog, 0.98);
    }

    // Center sky dome around camera & drift clouds smoothly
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
      BEATS.holeReveal,
      BEATS.prizeCut,
      BEATS.copyCut,
      BEATS.snipHit,
      BEATS.morningCut,
      BEATS.heroShockCut,
      BEATS.lookUpHole,
      BEATS.bowlCut,
      BEATS.heroSteadyCut,
      BEATS.mudHit,
    ];

    this.applyLightAndAtmosphere(f, sh.light, sh.mode, cam, inkPass);

    // Mutually exclusive zone isolation -> ZERO overlap bugs!
    this.aerial.group.visible = sh.mode === "sky";
    this.fg.group.visible = sh.mode === "fairground";
    this.ws.group.visible = sh.mode === "workshop";
    this.dk.group.visible = sh.mode === "dock";

    this.heroChute.group.visible = false;
    this.rivalChute.group.visible = false;
    this.aerial.skyRock.visible = false;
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

    // Update contact shadow blobs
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

  private updateWindLines(f: number, centerY: number): void {
    const period = 18;
    for (let i = 0; i < this.aerial.windLines.length; i++) {
      const m = this.aerial.windLines[i];
      const ang = (i / this.aerial.windLines.length) * Math.PI * 2;
      const rad = 2.6 + (i % 5) * 1.15;
      const t = ((f + i * 3.7) % period) / period;
      m.position.set(
        Math.cos(ang) * rad,
        centerY - 7.5 + t * 15.0,
        Math.sin(ang) * rad * 0.55 - 1.2
      );
      m.visible = true;
    }
  }

  private updateSky(f: number, cam: CamPose, transitions: number[]): void {
    // 1. Hook sky fall (0..127)
    if (f < BEATS.prizeCut) {
      this.updateWindLines(f, 43);
      if (f < 42) {
        this.ensureParent(this.heroFree.mesh, this.skyContainer);
        this.ensureParent(this.rivalFree.mesh, this.skyContainer);
        this.heroFree.mesh.visible = true;
        this.rivalFree.mesh.visible = true;
        const dropOffset = smootherstep(0, 42, f);
        this.heroFree.mesh.position.set(-0.95, 43.2 + Math.sin(f * 0.25) * 0.14, 0.2);
        this.rivalFree.mesh.position.set(1.05, 43.0 - dropOffset * 1.4, -0.3);
        this.heroFree.update("focused", "flail", 1, blinkAt(f, 11, transitions), f * 0.18, 0);
        this.rivalFree.update("smug", "flail", -1, blinkAt(f, 29, transitions), f * 0.16, 0);
        billboardY(this.heroFree.mesh, cam.pos);
        billboardY(this.rivalFree.mesh, cam.pos);
      } else {
        this.heroChute.group.visible = true;
        const openT = smootherstep(42, 66, f);
        this.heroChute.canopy.scale.set(0.18 + openT * 0.82, 0.25 + openT * 0.75, 0.18 + openT * 0.82);
        this.heroChute.airRibbons.visible = f >= 60;
        this.heroChute.airRibbons.rotation.y = f * 0.06;
        this.heroChute.group.position.set(-0.2, 44.3 + Math.sin(f * 0.08) * 0.12, 0);
        this.heroChute.group.rotation.z = Math.sin(f * 0.06) * 0.04;
        this.heroSky.update(
          f >= BEATS.holeReveal ? "focused" : "happy",
          "hang",
          0,
          blinkAt(f, 11, transitions),
          f * 0.05,
          f >= BEATS.holeReveal ? -12 : 0
        );
        billboardY(this.heroSky.mesh, cam.pos);
      }
      return;
    }

    // 2. Rival open sky (782..887)
    if (f < BEATS.heroShockCut) {
      this.updateWindLines(f, 41);
      this.rivalChute.group.visible = true;
      const openT = smootherstep(BEATS.rivalOpenCut, BEATS.rivalOpenCut + 14, f);
      this.rivalChute.canopy.scale.set(0.18 + openT * 0.82, 0.22 + openT * 0.78, 0.18 + openT * 0.82);
      const whipAmt = smootherstep(BEATS.rivalOpenCut + 28, BEATS.rivalOpenCut + 75, f);
      const sway = Math.sin((f - BEATS.rivalOpenCut) * 0.18) * 0.30 * whipAmt;
      this.rivalChute.group.position.set(sway * 1.15, 43.3, 0);
      this.rivalChute.group.rotation.z = sway;
      this.rivalChute.airRibbons.visible = whipAmt > 0.2;
      this.rivalChute.airRibbons.rotation.y = -f * 0.10;
      const panic = f >= BEATS.rivalOpenCut + 42;
      this.rivalSky.update(panic ? "panic" : "smug", panic ? "flail" : "hang", 0, blinkAt(f, 29, transitions), f * 0.15, 0);
      billboardY(this.rivalSky.mesh, cam.pos);
      return;
    }

    // 3. Hero shock & hole reveal (887..1045)
    if (f < BEATS.bowlCut) {
      this.updateWindLines(f, 41.5);
      if (f < BEATS.heroShockCut + 28) {
        // Hero freefall panic as rock falls cleanly out of open pack!
        this.ensureParent(this.heroFree.mesh, this.skyContainer);
        this.heroFree.mesh.visible = true;
        this.heroFree.mesh.position.set(0, 42.4 + Math.sin(f * 0.3) * 0.15, 0);
        this.heroFree.update("panic", "flail", 0, blinkAt(f, 11, transitions), f * 0.25, 0);
        billboardY(this.heroFree.mesh, cam.pos);

        const rt = clamp01((f - BEATS.heroShockCut) / 26);
        this.aerial.skyRock.visible = true;
        this.aerial.skyRock.position.set(0.35 * rt, 42.9 - rt * 5.8, 0.5 + rt * 1.4);
        this.aerial.skyRock.rotation.set(f * 0.2, f * 0.16, f * 0.12);
      } else {
        this.heroChute.group.visible = true;
        const popT = smootherstep(BEATS.heroShockCut + 28, BEATS.lookUpHole + 8, f);
        this.heroChute.canopy.scale.set(0.2 + popT * 0.8, 0.24 + popT * 0.76, 0.2 + popT * 0.8);
        this.heroChute.group.position.set(0, 43.2 + Math.sin(f * 0.06) * 0.08, 0);
        this.heroChute.group.rotation.z = Math.sin(f * 0.05) * 0.03;
        this.heroChute.airRibbons.visible = true;
        this.heroChute.airRibbons.rotation.y = f * 0.05;
        const calm = f >= BEATS.tooLateBeat;
        this.heroSky.update(
          calm ? "relieved" : "panic",
          calm ? "chill" : "hang",
          0,
          blinkAt(f, 11, transitions),
          f * 0.06,
          -14
        );
        billboardY(this.heroSky.mesh, cam.pos);
      }
      return;
    }

    // 4. Rival whips violently (1311..1440)
    if (f < BEATS.heroSteadyCut) {
      this.updateWindLines(f, 41.5);
      this.rivalChute.group.visible = true;
      this.rivalChute.canopy.scale.set(1, 1, 1);
      const t = f - BEATS.rivalWhipCut;
      const sway = Math.sin(t * 0.20) * 0.34;
      this.rivalChute.group.position.set(sway * 0.65, 43.1 - Math.abs(sway) * 0.45, 0);
      this.rivalChute.group.rotation.z = sway;
      this.rivalChute.airRibbons.visible = true;
      this.rivalChute.airRibbons.rotation.y = -f * 0.12;
      this.rivalSky.update("panic", "flail", 0, blinkAt(f, 29, transitions), f * 0.22, 0);
      billboardY(this.rivalSky.mesh, cam.pos);
      return;
    }

    // 5. Hero glides smoothly (1440..1584)
    this.updateWindLines(f, 41.5);
    this.heroChute.group.visible = true;
    this.heroChute.canopy.scale.set(1, 1, 1);
    this.heroChute.group.position.set(0, 42.9 + Math.sin(f * 0.05) * 0.08, 0);
    this.heroChute.group.rotation.z = Math.sin(f * 0.04) * 0.025;
    this.heroChute.airRibbons.visible = true;
    this.heroChute.airRibbons.rotation.y = f * 0.05;
    this.heroSky.update("happy", "chill", 0, blinkAt(f, 11, transitions), f * 0.05, 0);
    billboardY(this.heroSky.mesh, cam.pos);
  }

  private updateFairground(
    f: number,
    cam: CamPose,
    transitions: number[],
    blobs: THREE.Vector3[]
  ): void {
    // Rotate Ferris wheel smoothly while keeping gondolas upright!
    const wRot = f * 0.008;
    this.fg.ferrisWheel.rotation.z = wRot;
    for (const g of this.fg.ferrisGondolas) {
      g.rotation.z = -wRot;
    }

    const showFinaleConfetti = f >= BEATS.outroCut || f < BEATS.copyCut;
    for (let i = 0; i < this.fg.confetti.length; i++) {
      const st = this.fg.confetti[i];
      st.visible = showFinaleConfetti;
      if (st.visible) {
        const ang = f * 0.04 + i * 0.65;
        const rad = f >= BEATS.outroCut ? 1.35 + (i % 3) * 0.45 : 0.9 + (i % 3) * 0.32;
        const cz = f >= BEATS.outroCut ? -0.6 : -4.8;
        const cy = f >= BEATS.outroCut ? 1.15 + ((f * 0.02 + i * 0.25) % 1.45) : 1.7 + Math.sin(ang * 2) * 0.28;
        st.position.set(Math.cos(ang) * rad, cy, cz + Math.sin(ang) * rad * 0.6);
        st.rotation.z = Math.sin(f * 0.1 + i) * 0.5;
        billboardY(st, cam.pos);
      }
    }

    this.fg.mudSign.visible = f >= BEATS.landingCut;
    this.fg.mudSplash.visible = f >= BEATS.mudHit;
    this.fg.rivalMudChute.visible = f >= BEATS.mudHit;
    for (let i = 0; i < this.fg.mudDrops.length; i++) {
      const md = this.fg.mudDrops[i];
      if (f >= BEATS.mudHit && f < BEATS.mudHit + 32) {
        md.visible = true;
        const dt = (f - BEATS.mudHit) / 28;
        const a = (i / this.fg.mudDrops.length) * Math.PI * 2;
        md.position.set(
          Math.cos(a) * (0.42 + dt * 1.15),
          Math.max(0.06, 0.16 + dt * 1.25 - dt * dt * 1.55),
          Math.sin(a) * (0.42 + dt * 1.05)
        );
      } else {
        md.visible = false;
      }
    }
    if (f >= BEATS.mudHit) {
      const pop = clamp01((f - BEATS.mudHit) / 8);
      this.fg.mudSplash.scale.set(0.6 + pop * 0.5, 0.4 + pop * 0.6, 0.6 + pop * 0.5);
    }

    this.fg.trophyGroup.visible = f < BEATS.outroCut;

    // Crowd cheering during Morning Launch & Fairground Landing/Outro; calm otherwise
    const cheering = (f >= BEATS.morningCut && f < BEATS.rivalOpenCut) || f >= BEATS.landingCut;
    for (let i = 0; i < this.crowdActors.length; i++) {
      const act = this.crowdActors[i];
      const base = this.fg.crowdBasePos[i];
      const jump = cheering ? Math.abs(Math.sin(f * 0.22 + i * 0.9)) * 0.22 : 0;
      this.fg.crowdAnchors[i].position.set(base.x, base.y + jump, base.z);
      act.update(
        cheering ? "happy" : i % 3 === 0 ? "happy" : "neutral",
        cheering ? "wave" : "stand",
        base.x < 0 ? 1 : -1,
        blinkAt(f, 100 + i * 13, transitions),
        f * 0.14 + i * 0.4,
        0
      );
      billboardY(act.mesh, cam.pos);
      blobs.push(new THREE.Vector3(base.x, 0.055, base.z));
    }

    // Sub-scenes within Fairground:
    // A. Prize Plaza (127..269) — keep balloons flanked neatly outside banner width!
    if (f < BEATS.copyCut) {
      this.fg.heroBalloon.group.position.set(-5.7, 0.04, -4.6);
      this.fg.rivalBalloon.group.position.set(5.7, 0.04, -4.6);
      this.fg.heroBalloon.flame.visible = false;
      this.fg.heroBalloon.flameHalo.visible = false;
      this.fg.rivalBalloon.flame.visible = false;
      this.fg.rivalBalloon.flameHalo.visible = false;

      this.ensureParent(this.heroFree.mesh, this.fg.heroAnchor);
      this.ensureParent(this.rivalFree.mesh, this.fg.rivalAnchor);
      this.fg.heroAnchor.position.set(-1.35, 0.04, -1.6);
      this.fg.rivalAnchor.position.set(1.45, 0.04, -2.5);
      this.heroFree.mesh.position.set(0, 0, 0);
      this.rivalFree.mesh.position.set(0, 0, 0);
      this.heroFree.mesh.visible = true;
      this.rivalFree.mesh.visible = true;

      const excited = f >= BEATS.prizeCut + 85;
      this.heroFree.update(
        excited ? "happy" : "deadpan",
        "wallet",
        1,
        blinkAt(f, 11, transitions),
        ((f - BEATS.prizeCut) * 0.025) % 1,
        0
      );
      this.rivalFree.update("smug", "stand", -1, blinkAt(f, 29, transitions), 0, 0);
      billboardY(this.heroFree.mesh, cam.pos);
      billboardY(this.rivalFree.mesh, cam.pos);
      blobs.push(new THREE.Vector3(-1.35, 0.058, -1.6), new THREE.Vector3(1.45, 0.058, -2.5));
      return;
    }

    // B. Copy Booth (269..375)
    if (f < BEATS.nightCut) {
      this.fg.heroBalloon.group.position.set(-5.7, 0.04, -4.6);
      this.fg.rivalBalloon.group.position.set(5.7, 0.04, -4.6);
      this.ensureParent(this.rivalFree.mesh, this.fg.rivalAnchor);
      this.fg.rivalAnchor.position.set(6.85, 0.04, -3.35);
      this.rivalFree.mesh.position.set(0, 0, 0);
      this.rivalFree.mesh.visible = true;
      this.rivalFree.update(
        f > BEATS.copyCut + 65 ? "evil" : "smug",
        "sketch",
        1,
        blinkAt(f, 29, transitions),
        f * 0.14,
        0
      );
      billboardY(this.rivalFree.mesh, cam.pos);
      blobs.push(new THREE.Vector3(6.85, 0.058, -3.35));
      return;
    }

    // C. Morning Launch (589..782)
    if (f < BEATS.rivalOpenCut) {
      const burn = f >= BEATS.balloonRise - 12;
      const flicker = 0.78 + Math.sin(f * 0.85) * 0.22;
      this.fg.heroBalloon.flame.visible = burn;
      this.fg.heroBalloon.flameHalo.visible = burn;
      this.fg.rivalBalloon.flame.visible = burn;
      this.fg.rivalBalloon.flameHalo.visible = burn;
      this.fg.heroBalloon.flame.scale.set(1, flicker, 1);
      this.fg.rivalBalloon.flame.scale.set(1, 0.9 + Math.cos(f * 0.8) * 0.2, 1);

      const riseT = smootherstep(BEATS.balloonRise, BEATS.waveCrowd + 10, f);
      const liftY = 0.04 + riseT * 16.5;
      this.fg.heroBalloon.group.position.set(-5.3 - riseT * 0.4, liftY, -4.2);
      this.fg.rivalBalloon.group.position.set(5.3 + riseT * 0.4, liftY + riseT * 0.8, -4.2);

      this.heroFree.mesh.visible = true;
      this.rivalFree.mesh.visible = true;

      if (f < BEATS.balloonRise - 28) {
        this.ensureParent(this.heroFree.mesh, this.fg.heroAnchor);
        this.ensureParent(this.rivalFree.mesh, this.fg.rivalAnchor);
        this.fg.heroAnchor.position.set(-1.35, 0.04, -1.6);
        this.fg.rivalAnchor.position.set(1.45, 0.04, -2.5);
        this.heroFree.mesh.position.set(0, 0, 0);
        this.rivalFree.mesh.position.set(0, 0, 0);
        this.heroFree.update("proud", "stand", 1, blinkAt(f, 11, transitions), 0, 0);
        this.rivalFree.update("smug", "stand", -1, blinkAt(f, 29, transitions), 0, 0);
        blobs.push(new THREE.Vector3(-1.35, 0.058, -1.6), new THREE.Vector3(1.45, 0.058, -2.5));
      } else if (f < BEATS.leapMoment) {
        this.ensureParent(this.heroFree.mesh, this.fg.heroBalloon.riderAnchor);
        this.ensureParent(this.rivalFree.mesh, this.fg.rivalBalloon.riderAnchor);
        this.heroFree.mesh.position.set(0, 0, 0);
        this.rivalFree.mesh.position.set(0, 0, 0);
        const waving = f >= BEATS.waveCrowd;
        this.heroFree.update(waving ? "happy" : "proud", waving ? "wave" : "stand", 1, blinkAt(f, 11, transitions), f * 0.22, 0);
        this.rivalFree.update("smug", waving ? "wave" : "stand", -1, blinkAt(f, 29, transitions), f * 0.18, 0);
      } else {
        // Both jump out cleanly downward from balloon baskets
        const jt = clamp01((f - BEATS.leapMoment) / 16);
        this.ensureParent(this.heroFree.mesh, this.fg.group);
        this.ensureParent(this.rivalFree.mesh, this.fg.group);
        this.heroFree.mesh.position.set(-3.6, liftY - 0.8 - jt * 6.5, -2.4);
        this.rivalFree.mesh.position.set(3.7, liftY - 0.5 - jt * 6.2, -2.4);
        this.heroFree.update("happy", "flail", 1, blinkAt(f, 11, transitions), f * 0.25, 0);
        this.rivalFree.update("smug", "flail", -1, blinkAt(f, 29, transitions), f * 0.25, 0);
      }
      billboardY(this.heroFree.mesh, cam.pos);
      billboardY(this.rivalFree.mesh, cam.pos);
      return;
    }

    // D. Fairground Landing, Mud Splat & Trophy Outro (1584..1888)
    this.fg.heroBalloon.group.position.set(-14.5, 0.04, -18.5);
    this.fg.rivalBalloon.group.position.set(14.5, 0.04, -18.5);
    this.fg.heroBalloon.flame.visible = false;
    this.fg.heroBalloon.flameHalo.visible = false;
    this.fg.rivalBalloon.flame.visible = false;
    this.fg.rivalBalloon.flameHalo.visible = false;

    if (f < BEATS.landingCut + 28) {
      const landT = smootherstep(BEATS.landingCut, BEATS.landingCut + 28, f);
      this.heroChute.group.visible = true;
      this.heroChute.canopy.scale.setScalar(1 - landT * 0.25);
      this.heroChute.group.position.set(0, 12.2 - landT * 8.38, 0);
      this.heroChute.group.rotation.z = 0;
      this.heroChute.airRibbons.visible = true;
      this.heroSky.update("happy", "hang", 0, blinkAt(f, 11, transitions), f * 0.05, 0);
      billboardY(this.heroSky.mesh, cam.pos);
    } else {
      this.ensureParent(this.heroFree.mesh, this.fg.heroAnchor);
      this.fg.heroAnchor.position.set(0, 0.068, f >= BEATS.outroCut ? -0.75 : 0);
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
      blobs.push(new THREE.Vector3(0, 0.075, this.fg.heroAnchor.position.z));
    }

    if (f >= BEATS.rivalSwingBeat && f < BEATS.mudHit) {
      const st = smootherstep(BEATS.rivalSwingBeat, BEATS.mudHit, f);
      this.rivalChute.group.visible = true;
      this.rivalChute.canopy.scale.set(1, 1, 1);
      this.rivalChute.group.position.set(8.8 - st * 4.2, 11.4 - st * 7.6, 0.4);
      this.rivalChute.group.rotation.z = Math.sin(f * 0.26) * 0.48;
      this.rivalChute.airRibbons.visible = true;
      this.rivalSky.update("panic", "flail", 0, blinkAt(f, 29, transitions), f * 0.25, 0);
      billboardY(this.rivalSky.mesh, cam.pos);
    } else if (f >= BEATS.mudHit) {
      // Rival sits cleanly inside mud pit with unobstructed face & top hat!
      this.ensureParent(this.rivalFree.mesh, this.fg.rivalAnchor);
      this.fg.rivalAnchor.position.set(4.6, 0.08, 0.4);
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
    // Sleeping Hero in plush armchair (-2.22, 0.18, -0.78)
    this.ensureParent(this.heroFree.mesh, this.ws.heroAnchor);
    this.heroFree.mesh.position.set(0, 0, 0);
    this.heroFree.mesh.visible = true;
    this.heroFree.update("snore", "snoreSit", 1, 2, f * 0.05, Math.sin(f * 0.06) * 4);
    billboardY(this.heroFree.mesh, cam.pos);

    for (let i = 0; i < this.ws.zzzCards.length; i++) {
      const zc = this.ws.zzzCards[i];
      const cyc = ((f * 0.025 + i * 0.33) % 1);
      zc.visible = true;
      zc.position.set(-1.32 + cyc * 0.35, 1.38 + cyc * 0.65, -0.72);
      const sc = Math.sin(cyc * Math.PI) * (0.7 + i * 0.12);
      zc.scale.setScalar(Math.max(0.01, sc));
      billboardY(zc, cam.pos);
    }

    // Lamp halo subtle pulse
    this.ws.lampHalo.scale.setScalar(1 + Math.sin(f * 0.1) * 0.04);
    billboardY(this.ws.lampHalo, cam.pos);

    // Rival stands cleanly BEHIND workbench (z=-1.75) so benchtop chute, shears & rock stay 100% unobstructed!
    this.ensureParent(this.rivalFree.mesh, this.ws.rivalAnchor);
    this.rivalFree.mesh.visible = true;

    const cutDone = f >= BEATS.snipHit;
    const hoistPhase = f >= BEATS.rockLaugh && f < BEATS.rockThud;
    const slamDone = f >= BEATS.rockThud;

    if (f < BEATS.nightCut + 65) {
      const walkT = smootherstep(BEATS.nightCut, BEATS.nightCut + 65, f);
      this.ws.rivalAnchor.position.set(-0.35 + walkT * 0.88, 0.01, -1.78);
      this.rivalFree.update("evil", "sneak", 1, blinkAt(f, 29, transitions), f * 0.14, 0);
    } else if (f < BEATS.rockLaugh) {
      this.ws.rivalAnchor.position.set(0.53, 0.01, -1.78);
      this.rivalFree.update("evil", "snip", -1, blinkAt(f, 29, transitions), f * 0.12, 0);
    } else if (hoistPhase) {
      const moveR = smootherstep(BEATS.rockLaugh, BEATS.rockLaugh + 16, f);
      this.ws.rivalAnchor.position.set(0.53 + moveR * 0.65, 0.01, -1.78);
      this.rivalFree.update("evil", "rockHoist", 1, blinkAt(f, 29, transitions), 0, 0);
    } else {
      this.ws.rivalAnchor.position.set(1.18, 0.01, -1.78);
      this.rivalFree.update("evil", "stand", 1, blinkAt(f, 29, transitions), 0, 0);
    }
    this.rivalFree.mesh.position.set(0, 0, 0);
    billboardY(this.rivalFree.mesh, cam.pos);
    blobs.push(this.ws.rivalAnchor.position.clone().setY(0.015));

    // Shears animation around snipHit (465)
    this.ws.shearsGroup.visible = f >= BEATS.nightCut + 65 && f < BEATS.rockLaugh;
    if (this.ws.shearsGroup.visible) {
      this.ws.shearsGroup.position.set(0.53, 1.06, -0.58);
      this.ws.shearsGroup.rotation.set(0.32, 0.25, -0.2);
      const openA =
        f < BEATS.snipHit - 4
          ? 0.36
          : f < BEATS.snipHit
          ? 0.36 * (1 - clamp01((f - (BEATS.snipHit - 4)) / 4))
          : 0.03;
      this.ws.bladeA.rotation.z = openA;
      this.ws.bladeB.rotation.z = -openA;
    }

    // Center cutout disc in flat parachute (bench at 0.85, 0, -0.65)
    if (!cutDone) {
      this.ws.cutoutDisc.position.set(-0.32, 0.947, 0.04);
      this.ws.cutoutDisc.rotation.set(-Math.PI / 2, 0, 0);
    } else {
      const flyT = smootherstep(BEATS.snipHit, BEATS.snipHit + 18, f);
      this.ws.cutoutDisc.position.set(
        -0.32 - flyT * 0.92,
        0.947 + Math.sin(flyT * Math.PI) * 0.35 + 0.008,
        0.04 + flyT * 0.38
      );
      this.ws.cutoutDisc.rotation.set(-Math.PI / 2, flyT * 0.5, 0);
    }

    // Granite Rock & Open Backpack (bench pack at 1.93, 0.94, -0.59 world)
    if (f < BEATS.rockLaugh) {
      this.ws.rock.visible = true;
      this.ws.rock.position.set(2.38, 1.20, -0.35);
      this.ws.packFlap.rotation.x = -1.25;
    } else if (hoistPhase) {
      const ht = smootherstep(BEATS.rockLaugh, BEATS.rockThud - 6, f);
      this.ws.rock.visible = true;
      this.ws.rock.position.set(
        2.38 - ht * 0.45,
        1.20 + Math.sin(ht * Math.PI) * 0.72,
        -0.35 - ht * 0.24
      );
      this.ws.packFlap.rotation.x = -1.25;
    } else {
      this.ws.rock.visible = f < BEATS.rockThud + 8;
      this.ws.rock.position.set(1.93, 1.18, -0.59);
      const shutT = smootherstep(BEATS.rockThud + 2, BEATS.rockThud + 11, f);
      this.ws.packFlap.rotation.x = -1.25 + shutT * 1.18;
    }

    // Dust burst at rockThud (575)
    for (let i = 0; i < this.ws.dustPuffs.length; i++) {
      const dp = this.ws.dustPuffs[i];
      if (slamDone && f < BEATS.rockThud + 14) {
        dp.visible = true;
        const dt = (f - BEATS.rockThud) / 14;
        const a = (i / this.ws.dustPuffs.length) * Math.PI * 2;
        dp.position.set(1.93 + Math.cos(a) * dt * 0.75, 1.24 + dt * 0.35, -0.59 + Math.sin(a) * dt * 0.6);
        dp.scale.setScalar(Math.max(0.1, 1.2 - dt * 0.9));
      } else {
        dp.visible = false;
      }
    }
  }

  private updateDock(
    f: number,
    cam: CamPose,
    transitions: number[],
    blobs: THREE.Vector3[]
  ): void {
    this.ensureParent(this.heroFree.mesh, this.dk.heroAnchor);
    this.heroFree.mesh.position.set(0, 0, 0);
    this.heroFree.mesh.visible = true;
    const vented = f >= BEATS.bowlRock + 82;
    this.heroFree.update(
      vented ? "happy" : "focused",
      "push",
      0,
      blinkAt(f, 11, transitions),
      0,
      0
    );
    billboardY(this.heroFree.mesh, cam.pos);
    blobs.push(new THREE.Vector3(0, 0.69, -0.82));

    // Plunge bowl downward steadily into turquoise tank water (waterTop y=0.82)
    const depthT = smootherstep(BEATS.bowlCut + 12, BEATS.bowlRock, f);
    const bowlY = 0.62 - depthT * 0.28;
    const isRocking = f >= BEATS.bowlRock && !vented;
    const tilt = isRocking ? Math.sin((f - BEATS.bowlRock) * 0.24) * 0.42 : 0;

    this.dk.bowlGroup.position.set(0, bowlY, 0);
    this.dk.bowlGroup.rotation.z = tilt;
    this.dk.waterTop.position.y = 0.82 + Math.sin(f * 0.14) * 0.010;

    this.dk.ventCap.visible = !vented;
    this.dk.airRibbons.visible = !vented;

    // Animated air bubbles: chaotic alternate-rim leaks while rocking, straight apex stream when vented!
    for (let i = 0; i < this.dk.bubbles.length; i++) {
      const b = this.dk.bubbles[i];
      const cyc = ((f * 0.045 + i * 0.17) % 1);
      b.visible = true;
      if (!vented) {
        const side = i % 2 === 0 ? -1 : 1;
        const bx = side * (0.24 + cyc * 0.12 + Math.sin(cyc * 8 + i) * 0.03);
        const by = bowlY + cyc * (0.81 - bowlY);
        const bz = Math.sin(i * 1.9) * 0.14;
        b.position.set(bx, Math.min(0.81, by), bz);
      } else {
        const bx = Math.sin(cyc * 6 + i) * 0.03;
        const by = bowlY + 0.27 + cyc * (0.81 - (bowlY + 0.27));
        const bz = Math.cos(i * 1.7) * 0.03;
        b.position.set(bx, Math.min(0.81, by), bz);
      }
      b.scale.setScalar(0.8 + Math.sin(cyc * Math.PI) * 0.4);
    }
  }
}
