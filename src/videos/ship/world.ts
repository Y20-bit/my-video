import * as THREE from "three";
import {
  buildCargoShip,
  buildKuwaitHarbor,
  buildOceanSurface,
  buildPatentOffice,
  buildPoolDiorama,
  buildSkyClouds,
  buildSkyDome,
  buildUnderwaterZone,
  CargoShipRig,
  CloudItem,
  HarborRig,
  OceanRig,
  OfficeRig,
  PoolRig,
  SkyDomeRig,
  UnderwaterRig,
} from "./build";
import {
  blinkAt,
  BOSS_OUTFIT,
  CartoonActor,
  CLERK_OUTFIT,
  KARL_OUTFIT,
  makePortOutfit,
  makeSpeechCard,
} from "./cast";
import { InkPass } from "./ink";
import { LIGHTS, LightMode, LOOK } from "./lights";
import { cloudHD } from "./paint";
import { CHAR, TONE } from "./shade";
import {
  BEATS,
  CamPose,
  clamp01,
  FPS,
  lerp,
  OFFICE_ORIGIN,
  POOL_ORIGIN,
  shipStateAt,
  shotAt,
  smootherstep,
  WorldZone,
} from "./story";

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
  shipHull: THREE.Vector3;
  craneHook: THREE.Vector3;
  wheelbarrow: THREE.Vector3;
  hoseNozzle: THREE.Vector3;
  beachBall: THREE.Vector3;
  cutawayCeiling: THREE.Vector3;
  patentPaper: THREE.Vector3;
  comicPanel: THREE.Vector3;
  bossHead: THREE.Vector3;
}

export class ShipWorld {
  readonly scene: THREE.Scene;
  readonly sunLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly skyRig: SkyDomeRig;
  readonly clouds: CloudItem[];
  readonly ocean: OceanRig;
  readonly ship: CargoShipRig;
  readonly harbor: HarborRig;
  readonly underwater: UnderwaterRig;
  readonly pool: PoolRig;
  readonly office: OfficeRig;

  readonly karl: CartoonActor;
  readonly boss: CartoonActor;
  readonly clerk: CartoonActor;
  readonly crew: CartoonActor[];

  readonly blobMesh: THREE.InstancedMesh;
  readonly blobMat: THREE.MeshBasicMaterial;
  readonly blobTex: THREE.CanvasTexture;
  readonly bossLaughCard: THREE.Mesh;
  readonly crowdBetCard: THREE.Mesh;

  private lastLightMode: LightMode | null = null;
  private lastShotId = "";
  private frozenSunDir = new THREE.Vector3(-0.48, 0.64, 0.60).normalize();
  private hoseCurveA: THREE.CatmullRomCurve3;
  private hoseCurveB: THREE.CatmullRomCurve3;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#b8d6f0", 34, 320);

    this.sunLight = new THREE.DirectionalLight("#fff4e2", 2.65);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.018;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight("#dcecff", "#b89f7d", 0.78);
    this.scene.add(this.hemiLight);

    this.skyRig = buildSkyDome();
    this.scene.add(this.skyRig.mesh);

    const cloudGroup = new THREE.Group();
    this.scene.add(cloudGroup);
    this.clouds = buildSkyClouds(cloudGroup);

    this.ocean = buildOceanSurface(this.scene);

    this.ship = buildCargoShip();
    this.ship.group.position.set(0, -4.6, -2.4);
    this.scene.add(this.ship.group);

    this.harbor = buildKuwaitHarbor();
    this.scene.add(this.harbor.group);

    this.underwater = buildUnderwaterZone();
    this.scene.add(this.underwater.group);

    this.pool = buildPoolDiorama();
    this.scene.add(this.pool.group);

    this.office = buildPatentOffice();
    this.scene.add(this.office.group);

    // Hose curves matching build.ts for sphere stream advection
    this.hoseCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.0, 2.45, 3.9),
      new THREE.Vector3(1.8, 2.38, 2.6),
      new THREE.Vector3(1.4, 0.4, 0.6),
      new THREE.Vector3(0.8, -2.6, -1.6),
      new THREE.Vector3(0.2, -3.7, -2.5),
    ]);
    this.hoseCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.6, 2.45, 3.9),
      new THREE.Vector3(0.8, 2.30, 2.4),
      new THREE.Vector3(-0.3, 0.2, 0.4),
      new THREE.Vector3(-1.1, -2.7, -1.7),
      new THREE.Vector3(-1.6, -3.7, -2.6),
    ]);

    // Cast
    this.karl = new CartoonActor(KARL_OUTFIT, 1.92, 1.25);
    this.boss = new CartoonActor(BOSS_OUTFIT, 1.98, 1.25);
    this.clerk = new CartoonActor(CLERK_OUTFIT, 1.90, 1.25);
    this.scene.add(this.karl.mesh, this.boss.mesh, this.clerk.mesh);

    this.bossLaughCard = makeSpeechCard("HAHA!", "#ffe564", "#241726");
    this.bossLaughCard.visible = false;
    this.crowdBetCard = makeSpeechCard("10 : 1", "#ffffff", "#d93c2c");
    this.crowdBetCard.visible = false;
    this.scene.add(this.bossLaughCard, this.crowdBetCard);

    this.crew = [];
    for (let i = 0; i < 6; i++) {
      const actor = new CartoonActor(makePortOutfit(i), 1.88, 1.0);
      this.crew.push(actor);
      this.scene.add(actor.mesh);
    }

    // Contact shadow blobs
    this.blobTex = makeBlobTexture();
    this.blobMat = new THREE.MeshBasicMaterial({
      map: this.blobTex,
      color: "#ffffff",
      transparent: true,
      depthWrite: false,
    });
    this.blobMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 0.45), this.blobMat, 12);
    this.blobMesh.layers.set(3);
    this.blobMesh.renderOrder = 2;
    this.scene.add(this.blobMesh);
  }

  private applyLightPreset(mode: LightMode, camPos: THREE.Vector3, camLook: THREE.Vector3, shotChanged: boolean, zone: WorldZone): void {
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

    if (this.lastLightMode !== mode) {
      this.lastLightMode = mode;

      TONE.uLitCol.value.set(...P.lit);
      TONE.uShadeCol.value.set(...P.shade);
      TONE.uShadeLift.value.set(...P.lift);
      TONE.uLambert.value = P.lambert;
      TONE.uSideK.value = P.sideK;
      TONE.uTerm.value = P.term;
      TONE.uBounce.value.set(...L.bounce);
      TONE.uSat.value = L.sat;
      TONE.uLampStrength.value = P.lampStrength;
      TONE.uLampCol.value.set(...P.lampCol);
      TONE.uLampRad.value = P.lampRad;

      CHAR.uCharTint.value.set(...P.charTint);
      CHAR.uCharShade.value = P.charShade;
      CHAR.uGrad.value = P.charGrad;
      CHAR.uBodyGrad.value = P.bodyGrad;
      CHAR.uSideTint.value.set(...P.sideTint);
      CHAR.uCardLampStrength.value = P.lampStrength;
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
      this.skyRig.uniforms.uSunCol.value.set(P.sunDisc === "#000000" ? P.sunCol : P.sunDisc);

      this.ocean.uniforms.uNearCol.value.set(L.water.near);
      this.ocean.uniforms.uMidCol.value.set(L.water.mid);
      this.ocean.uniforms.uFarCol.value.set(L.water.far);
      this.ocean.uniforms.uCrestCol.value.set(L.water.crest);
      this.ocean.uniforms.uTroughCol.value.set(L.water.trough);
      this.ocean.uniforms.uGlintCol.value.set(L.water.glint);

      for (const cl of this.clouds) {
        cl.mat.uniforms.uMap.value = cloudHD(cl.seed, L.cloud);
      }
      for (const h of this.harbor.lampHalos) {
        (h.material as THREE.MeshBasicMaterial).opacity = mode === "golden" ? 0.55 : 0.16;
      }
    }

    // Tighten shadow frustum dynamically to active zone target so shadows stay crisp!
    const target = zone === "pool"
      ? new THREE.Vector3(...POOL_ORIGIN)
      : zone === "office"
      ? new THREE.Vector3(OFFICE_ORIGIN[0], 0.9, 0.1)
      : new THREE.Vector3(0, 0.5, 1.0);
    const span = zone === "office" ? 2.8 : zone === "pool" ? 8.5 : 22.0;
    const sc = this.sunLight.shadow.camera;
    if (sc.right !== span) {
      sc.left = -span;
      sc.right = span;
      sc.top = span;
      sc.bottom = -span;
      sc.near = 1;
      sc.far = 90;
      sc.updateProjectionMatrix();
    }

    this.sunLight.position.copy(target).addScaledVector(this.frozenSunDir, 38);
    this.sunLight.target.position.copy(target);
    this.sunLight.target.updateMatrixWorld();

    this.skyRig.uniforms.uSunDir.value.copy(this.frozenSunDir);
    this.ocean.uniforms.uSunDir.value.copy(this.frozenSunDir);

    if (mode === "office") {
      TONE.uLampPos.value.set(OFFICE_ORIGIN[0] - 0.88, 1.44, -0.25);
      CHAR.uCardLampPos.value.set(OFFICE_ORIGIN[0] - 0.88, 1.44, -0.25);
    }

    const cast = P.actorShadow;
    this.karl.mesh.castShadow = cast;
    this.boss.mesh.castShadow = cast;
    this.clerk.mesh.castShadow = cast;
    for (const c of this.crew) c.mesh.castShadow = cast;
  }

  private updateSpheres(f: number, tSec: number): void {
    const seeds = this.underwater.sphereSeeds;
    const N = seeds.length;
    const shipPos = this.ship.group.position;

    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      let x = 0;
      let y = -50;
      let z = 0;
      let sc = s.size;

      // 1. HOOK (0..harborCut): vortex of spheres swirling around ocean-facing sunken hull
      if (f < BEATS.harborCut) {
        const reveal = f < BEATS.hookBallsReveal ? 0.18 : smootherstep(BEATS.hookBallsReveal, BEATS.hookBallsReveal + 24, f);
        if (i < N * reveal) {
          const ang = s.angle + tSec * (0.28 + s.speed * 0.18);
          const rad = 1.6 + s.radius * 2.1;
          x = Math.cos(ang) * rad * 2.2;
          z = -3.8 + Math.sin(ang) * rad * 1.1;
          const rise = ((s.heightFrac + tSec * 0.16 * s.speed) % 1) * 5.2;
          y = -6.8 + rise;
        }
      }
      // 2. PUMPING & BLIZZARD (pumpStart..hullPackCut): stream down hoses & erupt beneath hull; isolated heroBall in mystery_scale!
      else if (f >= BEATS.pumpStart && f < BEATS.hullPackCut) {
        const isMystery = f >= BEATS.mysteryCut && f < BEATS.poolCut;
        const prog = clamp01((f - BEATS.pumpStart) / 36);
        const activeN = Math.floor(N * prog);
        if (i < activeN && (!isMystery || i % 60 === 0)) {
          if (i % 5 === 0) {
            // Pouring through the twin Catmull-Rom hoses from pier into ship!
            const u = ((s.heightFrac + tSec * 0.65 * s.speed) % 1);
            const curve = s.hoseIdx === 0 ? this.hoseCurveA : this.hoseCurveB;
            const pt = curve.getPointAt(u);
            x = pt.x + Math.cos(s.angle + tSec * 6) * 0.08;
            y = pt.y + Math.sin(s.angle + tSec * 6) * 0.08;
            z = pt.z;
            sc *= 0.85;
          } else {
            // Blizzard erupting from underwater nozzles & swirling in front/under dark sunken ship!
            const flow = ((s.heightFrac + tSec * 0.28 * s.speed) % 1);
            const spreadX = Math.cos(s.angle) * (0.4 + flow * 5.8);
            const spreadZ = Math.sin(s.angle) * (0.3 + flow * 2.6);
            x = (s.hoseIdx === 0 ? 0.2 : -1.6) + spreadX;
            z = isMystery ? 0.8 + spreadZ * 0.35 : -3.4 + spreadZ;
            y = lerp(-4.4, -1.2, Math.pow(flow, 0.72)) + Math.sin(tSec * 3 + s.phase) * 0.18;
          }
        }
      }
      // 3. HULL CEILING PACK (hullPackCut..suddenlyCut): packed tightly inside -Z cutaway deckhead!
      else if (f >= BEATS.hullPackCut && f < BEATS.suddenlyCut) {
        const lx = -5.0 + ((i * 0.173) % 7.9);
        const lz = -1.9 + ((i * 0.431) % 3.7);
        const layerY = -0.06 - ((i % 7) * 0.22);
        const press = f >= BEATS.waterShove ? Math.sin(tSec * 14 + s.phase) * 0.04 : Math.sin(tSec * 3 + s.phase) * 0.02;
        const local = new THREE.Vector3(lx, layerY + press, lz);
        local.applyEuler(this.ship.group.rotation).add(shipPos);
        x = local.x;
        y = local.y;
        z = local.z;
      }
      // 4. BREACH & FLOATING HARBOR (suddenlyCut..patentCut): bubbling foam collar around surfaced ship!
      else if (f >= BEATS.suddenlyCut && f < BEATS.patentCut) {
        if (i % 2 === 0) {
          const ang = s.angle + tSec * 0.12;
          const rx = Math.cos(ang) * (4.2 + s.radius * 1.4);
          const rz = Math.sin(ang) * (2.6 + s.radius * 0.6);
          x = rx;
          z = -2.4 + rz;
          y = -0.02 + Math.sin(tSec * 3.5 + s.phase) * 0.08;
        }
      }

      _dummy.position.set(x, y, z);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      this.underwater.spheresMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.underwater.spheresMesh.instanceMatrix.needsUpdate = true;
  }

  update(f: number, cp: CamPose, ink: InkPass): LightMode {
    const shot = shotAt(f);
    const shotChanged = shot.id !== this.lastShotId;
    this.lastShotId = shot.id;
    const tSec = f / FPS;

    this.applyLightPreset(shot.light, cp.pos, cp.look, shotChanged, shot.zone);

    // Zone visibility switching for crisp frame times & clean isolation
    const isHarborOrUnder = shot.zone === "harbor" || shot.zone === "underwater";
    this.ship.group.visible = isHarborOrUnder;
    this.harbor.group.visible = isHarborOrUnder;
    this.underwater.group.visible = isHarborOrUnder;
    this.ocean.mesh.visible = isHarborOrUnder;
    this.pool.group.visible = shot.zone === "pool";
    this.office.group.visible = shot.zone === "office";
    this.skyRig.mesh.visible = shot.zone !== "office";
    for (const c of this.clouds) {
      c.mesh.visible = shot.zone === "harbor" || shot.zone === "pool";
      c.mesh.position.x = c.base.x + Math.sin(tSec * c.speed) * 4.5;
      billboardY(c.mesh, cp.pos);
    }
    this.skyRig.mesh.position.set(cp.pos.x, 0, cp.pos.z);

    // Ink pass settings per light/zone
    if (shot.zone === "office") {
      ink.set({ widthNear: 3.4, widthFar: 2.2, creaseScale: 0.72, fadeNear: 120, fadeFar: 240 });
    } else if (shot.zone === "underwater") {
      ink.set({ widthNear: 3.8, widthFar: 2.4, creaseScale: 0.74, fadeNear: 60, fadeFar: 160 });
    } else {
      ink.set({ widthNear: 4.3, widthFar: 2.7, creaseScale: 0.76, fadeNear: 150, fadeFar: 420 });
    }

    // Ocean wave vertex ripple
    this.ocean.uniforms.uTime.value = tSec;
    this.ocean.uniforms.uOpacity.value = shot.zone === "underwater" ? 0.58 : 0.94;
    const oPos = this.ocean.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const bY = this.ocean.baseY;
    for (let i = 0; i < oPos.count; i++) {
      const vx = oPos.getX(i);
      const vz = oPos.getZ(i);
      const swell = Math.sin(vx * 0.25 + tSec * 2.1) * 0.14 + Math.cos(vz * 0.28 - tSec * 1.7) * 0.11;
      oPos.setY(i, bY[i] + swell);
    }
    oPos.needsUpdate = true;

    // Simulation state
    const sim = shipStateAt(f);

    // 1. Cargo Ship Al Kuwait positioning & cutaway
    this.ship.group.position.set(0, sim.shipY, -2.4);
    this.ship.group.rotation.set(sim.shipRoll, 0, sim.shipPitch);
    this.ship.solidSidePanel.visible = sim.hullCutaway < 0.05;
    this.ship.cutawayPortholes.visible = sim.hullCutaway < 0.05;
    this.ship.cutawayGroup.visible = sim.hullCutaway >= 0.05;
    this.ship.ceilingArrows.visible = f >= BEATS.waterShove && f < BEATS.suddenlyCut;
    if (this.ship.ceilingArrows.visible) {
      const bounce = Math.sin(tSec * 9.0) * 0.12;
      this.ship.ceilingArrows.children.forEach((ar, idx) => {
        ar.position.y = -0.75 + bounce + Math.sin(tSec * 6 + idx) * 0.08;
      });
    }
    this.ship.propeller.rotation.x = tSec * (f < BEATS.harborCut ? 0.4 : 0);
    this.ship.flagMesh.rotation.y = Math.sin(tSec * 4.5) * 0.22;
    this.ship.group.updateMatrixWorld(true);

    // Breach splash plumes
    const showSplash = f >= BEATS.shipBreach && f < BEATS.shipBreach + 52;
    this.ship.splashRing.visible = showSplash;
    this.ship.splashPlumes.visible = showSplash;
    if (showSplash) {
      const u = clamp01((f - BEATS.shipBreach) / 52);
      const sc = 0.75 + u * 0.85;
      this.ship.splashRing.scale.set(1.5 * sc, 0.75 * sc, 1.0);
      this.ship.splashRing.position.y = -sim.shipY + 0.15;
      (this.ship.splashRing.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.88;
      this.ship.splashPlumes.children.forEach((sp, i) => {
        const rise = Math.sin(u * Math.PI) * (2.6 + (i % 3) * 0.9);
        sp.position.y = -sim.shipY - 0.3 + rise;
        sp.scale.setScalar(1.0 + Math.sin(u * Math.PI) * 0.85);
      });
    }

    // 2. Harbor Crane, Snap Cables & Environment Motion
    for (let i = 0; i < this.harbor.palmCrowns.length; i++) {
      this.harbor.palmCrowns[i].rotation.z = Math.sin(tSec * 1.4 + i) * 0.045;
    }
    for (let i = 0; i < this.harbor.dhowShips.length; i++) {
      this.harbor.dhowShips[i].position.y = 0.22 + Math.sin(tSec * 1.5 + i * 1.7) * 0.10;
      this.harbor.dhowShips[i].rotation.z = Math.sin(tSec * 1.2 + i) * 0.04;
    }
    for (let i = 0; i < this.harbor.waitingShips.length; i++) {
      this.harbor.waitingShips[i].position.y = Math.sin(tSec * 1.1 + i) * 0.08;
    }

    // Crane tension & violent snap recoil physics
    const boomStrain = sim.craneSnapped
      ? -0.68 - 0.22 * Math.exp(-sim.snapTime * 3.2) * Math.cos(sim.snapTime * 11.5)
      : -0.68 + sim.craneTension * 0.14;
    this.harbor.craneBoom.rotation.x = boomStrain;
    this.harbor.craneHouse.updateMatrixWorld(true);

    // Boom tip sheave world pos
    const tipLocal = new THREE.Vector3(0, 10.6, 0);
    const tipWorld = tipLocal.applyMatrix4(this.harbor.craneBoom.matrixWorld);
    const shackleWorld = new THREE.Vector3(-2.6, sim.shipY + 2.5, -1.6);

    this.harbor.craneHook.visible = f < BEATS.karlEnterCut;
    this.harbor.upperCables.visible = f < BEATS.bossLookCut;
    if (!sim.craneSnapped) {
      const mid = tipWorld.clone().lerp(shackleWorld, 0.55);
      this.harbor.craneHook.position.copy(mid);
      this.harbor.craneHook.rotation.set(0, 0, Math.sin(f * 1.9) * 0.05 * sim.craneTension);

      const updateCable = (grp: THREE.Group, a: THREE.Vector3, b: THREE.Vector3) => {
        const len = Math.max(0.1, a.distanceTo(b));
        grp.position.copy(a).add(b).multiplyScalar(0.5);
        grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        grp.scale.set(1, len, 1);
      };
      updateCable(this.harbor.upperCables, tipWorld, mid);
      updateCable(this.harbor.lowerCables, mid, shackleWorld);
      this.harbor.snapSparks.visible = false;
    } else {
      // Snapped! Upper cable whips upward toward boom, lower whips down into sea!
      const dt = Math.min(2.0, sim.snapTime);
      const whipUp = tipWorld.clone().add(new THREE.Vector3(Math.sin(dt * 14) * 0.65 * Math.exp(-dt * 2), -1.8 + Math.exp(-dt * 4) * 0.8, 0));
      this.harbor.craneHook.position.copy(whipUp);
      this.harbor.craneHook.rotation.set(Math.sin(dt * 12) * 0.5 * Math.exp(-dt * 2), 0, 0.35 * Math.exp(-dt * 2));

      const lenU = Math.max(0.1, tipWorld.distanceTo(whipUp));
      this.harbor.upperCables.position.copy(tipWorld).add(whipUp).multiplyScalar(0.5);
      this.harbor.upperCables.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), whipUp.clone().sub(tipWorld).normalize());
      this.harbor.upperCables.scale.set(1, lenU, 1);

      const whipLow = shackleWorld.clone().add(new THREE.Vector3(0, 0.6 * Math.exp(-dt * 5), 0));
      this.harbor.lowerCables.visible = f < BEATS.karlEnterCut;
      this.harbor.lowerCables.position.copy(shackleWorld).add(whipLow).multiplyScalar(0.5);
      this.harbor.lowerCables.scale.set(1, 0.7, 1);

      const showSpark = dt < 0.32;
      this.harbor.snapSparks.visible = showSpark;
      if (showSpark) {
        const midSnap = tipWorld.clone().lerp(shackleWorld, 0.58);
        this.harbor.snapSparks.position.copy(midSnap);
        this.harbor.snapSparks.children.forEach((sp, i) => {
          const a = (i / 10) * Math.PI * 2;
          const r = dt * 6.5;
          sp.position.set(Math.cos(a) * r, Math.sin(a) * r, (i % 2 ? 0.2 : -0.2));
          billboardY(sp, cp.pos);
        });
      }
    }

    // 3. Wheelbarrow, Diesel Blower & Hoses (positioned cleanly on open center promenade!)
    const karlWalkU = smootherstep(BEATS.karlEnterCut, BEATS.wheelbarrowReveal + 24, f);
    const karlX = f < BEATS.karlHoseCut ? lerp(-4.4, -1.6, karlWalkU) : 0.35;
    this.harbor.wheelbarrow.visible = f >= BEATS.karlEnterCut && f < BEATS.harborSavedCut;
    if (f < BEATS.karlHoseCut) {
      this.harbor.wheelbarrow.position.set(karlX + 1.15, 1.79, 4.9);
      this.harbor.wheelbarrowWheel.rotation.z = -karlWalkU * 8.0;
    } else {
      this.harbor.wheelbarrow.position.set(-0.95, 1.79, 5.15);
    }

    this.harbor.blowerGroup.visible = f >= BEATS.karlHoseCut && f < BEATS.harborSavedCut;
    this.harbor.hoseGroup.visible = f >= BEATS.hoseConnect && f < BEATS.harborSavedCut;
    if (sim.pumpActive) {
      this.harbor.blowerFlywheel.rotation.z = -tSec * 12.0;
      this.harbor.blowerNeedle.rotation.z = -1.2 + Math.sin(tSec * 9) * 0.14;
      this.harbor.hoseRings.forEach((ring, idx) => {
        const pulse = 1.0 + 0.12 * Math.max(0, Math.sin(tSec * 18.0 - idx * 0.7));
        ring.scale.setScalar(pulse);
      });
    } else {
      this.harbor.blowerNeedle.rotation.z = 1.0;
    }

    // 4. Underwater Spheres, Hero Ball, Kelp, God Rays & Bubbles
    this.updateSpheres(f, tSec);
    this.underwater.heroBall.visible = shot.id === "mystery_scale";
    this.underwater.heroBall.position.set(-4.4, -2.05 + Math.sin(tSec * 2.4) * 0.08, -7.8);
    this.underwater.kelpList.forEach((k, i) => {
      k.rotation.z = Math.sin(tSec * 1.5 + i) * 0.16;
    });
    this.underwater.godRays.forEach((ray, i) => {
      ray.visible = shot.zone === "underwater";
      ray.position.x = -8 + i * 3.6 + Math.sin(tSec * 0.4 + i) * 0.4;
      billboardY(ray, cp.pos);
    });
    for (let i = 0; i < this.underwater.bubbleSeeds.length; i++) {
      const b = this.underwater.bubbleSeeds[i];
      const by = -6.8 + (((b.y + 6.8 + tSec * b.speed) % 6.2));
      _dummy.position.set(b.x + Math.sin(tSec * 2 + i) * 0.12, by, b.z);
      _dummy.scale.setScalar(b.size);
      _dummy.updateMatrix();
      this.underwater.bubblesMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.underwater.bubblesMesh.instanceMatrix.needsUpdate = true;

    // 5. Swimming Pool Beach Ball & Archimedes Physics
    if (shot.zone === "pool") {
      this.pool.beachBall.position.set(0, sim.poolBallY, 0);
      this.pool.beachBall.rotation.z = Math.sin(tSec * 2.2) * 0.12;
      const pushVisible = f < BEATS.oneBallPush + 22;
      this.pool.pushHand.visible = pushVisible;
      this.pool.pushHand.position.set(0, sim.poolBallY + 0.08, 0);
      this.pool.waterBlock.position.y = -1.05 + sim.poolWaterRise * 0.5;
      this.pool.waterBlock.scale.y = 1.0 + sim.poolWaterRise * 0.55;
      this.pool.forceArrows.visible = sim.poolForceGlow > 0.12;
      this.pool.forceArrows.position.y = sim.poolBallY + 0.15 + Math.sin(tSec * 7) * 0.08;
      this.pool.forceArrows.scale.setScalar(0.65 + sim.poolForceGlow * 0.55);
      this.pool.bubbleRing.position.y = sim.poolBallY;
      this.pool.bubbleRing.rotation.y = tSec * 1.4;
    }

    // 6. Patent Office Stamp & Comic Book
    if (shot.zone === "office") {
      const stampY = lerp(1.42, 0.96, sim.stampDown);
      this.office.stampGroup.position.set(-0.14, stampY, 0.16);
      (this.office.patentPaper.material as THREE.MeshLambertMaterial).map = sim.stamped
        ? this.office.patentRejectedTex
        : this.office.patentCleanTex;
      (this.office.patentPaper.material as THREE.MeshLambertMaterial).needsUpdate = true;
      const showSpl = f >= BEATS.rejectStamp && f < BEATS.rejectStamp + 14;
      this.office.inkSplash.visible = showSpl;
      if (showSpl) {
        const u = (f - BEATS.rejectStamp) / 14;
        this.office.inkSplash.scale.setScalar(0.7 + u * 0.8);
        (this.office.inkSplash.material as THREE.MeshBasicMaterial).opacity = 1 - u;
      }
    }

    // 7. Expressive Characters + Contact Blobs
    this.updateCast(f, tSec, cp.pos, karlX, karlWalkU, sim.pumpActive);

    return shot.light;
  }

  private updateCast(f: number, tSec: number, camPos: THREE.Vector3, karlX: number, karlWalkU: number, pumpActive: boolean): void {
    const trans = [
      BEATS.harborCut,
      BEATS.cableSnap,
      BEATS.karlEnterCut,
      BEATS.bossLookCut,
      BEATS.bossLaugh,
      BEATS.karlHoseCut,
      BEATS.shipBreach,
      BEATS.harborSavedCut,
      BEATS.patentCut,
      BEATS.rejectStamp,
    ];
    const blobs: Array<[number, number, number, number]> = [];
    const showAll = (k: boolean, b: boolean, cl: boolean) => {
      this.karl.mesh.visible = k;
      this.boss.mesh.visible = b;
      this.clerk.mesh.visible = cl;
    };

    const shot = shotAt(f);

    if (shot.zone === "underwater" || shot.zone === "pool") {
      showAll(false, false, false);
      for (const c of this.crew) c.mesh.visible = false;
      this.bossLaughCard.visible = false;
      this.crowdBetCard.visible = false;
    } else if (shot.zone === "office") {
      showAll(true, false, true);
      for (const c of this.crew) c.mesh.visible = false;
      this.bossLaughCard.visible = false;
      this.crowdBetCard.visible = false;

      const ox = OFFICE_ORIGIN[0];
      const clerkExpr = f >= BEATS.comicCut ? "smug" : f >= BEATS.rejectStamp ? "deadpan" : "focused";
      const clerkPose = f >= BEATS.comicCut ? "comicHold" : "stamp";
      this.clerk.mesh.position.set(ox + 0.08, 0.0, -0.78);
      this.clerk.update(clerkExpr, clerkPose, -1, blinkAt(f, 47, trans), tSec);
      billboardY(this.clerk.mesh, camPos);

      this.karl.mesh.position.set(ox - 0.92, 0.0, 0.25);
      this.karl.update(f >= BEATS.rejectStamp ? "stunned" : "focused", "stand", 1, blinkAt(f, 17, trans), tSec);
      billboardY(this.karl.mesh, camPos);
    } else {
      // Harbor Pier!
      const pierY = 1.79;
      this.bossLaughCard.visible = f >= BEATS.bossLaugh && f < BEATS.karlHoseCut;
      this.crowdBetCard.visible = f >= BEATS.crowdBetCut && f < BEATS.mysteryCut;

      if (f < BEATS.karlEnterCut) {
        // Officials & Boss panicking on pier!
        showAll(false, true, false);
        this.boss.mesh.position.set(-1.3, pierY, 4.5);
        this.boss.update("panic", "panic", 1, blinkAt(f, 31, trans), tSec * 2.2);
        billboardY(this.boss.mesh, camPos);
        blobs.push([-1.3, pierY + 0.01, 4.5, 1.0]);

        const crewPos: Array<[number, number, -1 | 1]> = [
          [0.3, 4.7, -1],
          [1.4, 4.9, -1],
          [-2.0, 4.9, 1],
          [2.3, 5.2, -1],
        ];
        this.crew.forEach((c, idx) => {
          if (idx < crewPos.length) {
            const [cx, cz, dir] = crewPos[idx];
            c.mesh.visible = true;
            c.mesh.position.set(cx, pierY, cz);
            c.update("panic", idx % 2 === 0 ? "panic" : "clipboard", dir, blinkAt(f, 120 + idx, trans), tSec * 2.0 + idx);
            billboardY(c.mesh, camPos);
            blobs.push([cx, pierY + 0.01, cz, 0.9]);
          } else {
            c.mesh.visible = false;
          }
        });
      } else if (f < BEATS.karlHoseCut) {
        // Karl rolls up with wheelbarrow; Boss points and laughs!
        showAll(true, true, false);
        const walking = karlWalkU > 0.01 && karlWalkU < 0.98 && f < BEATS.bossLookCut;
        this.karl.mesh.position.set(karlX, pierY, 4.9);
        this.karl.update("deadpan", "wheelbarrow", 1, blinkAt(f, 17, trans), walking ? tSec * 2.6 : tSec * 0.2);
        billboardY(this.karl.mesh, camPos);
        blobs.push([karlX, pierY + 0.01, 4.9, 1.0]);

        const bossLaughing = f >= BEATS.bossLaugh;
        this.boss.mesh.position.set(0.75, pierY, 4.9);
        this.boss.update(
          bossLaughing ? "laugh" : "skeptical",
          bossLaughing ? "point" : "stand",
          -1,
          blinkAt(f, 31, trans),
          tSec * 2.0,
          bossLaughing ? Math.sin(tSec * 12) * 8 : 0
        );
        billboardY(this.boss.mesh, camPos);
        blobs.push([0.75, pierY + 0.01, 4.9, 1.0]);

        if (this.bossLaughCard.visible) {
          this.bossLaughCard.position.set(0.72, pierY + 2.02 + Math.sin(tSec * 10) * 0.04, 4.9);
          billboardY(this.bossLaughCard, camPos);
        }

        for (let i = 0; i < this.crew.length; i++) {
          if (i < 2) {
            this.crew[i].mesh.visible = true;
            this.crew[i].mesh.position.set(1.85 + i * 0.95, pierY, 5.2 + i * 0.3);
            this.crew[i].update(bossLaughing ? "laugh" : "skeptical", "stand", -1, blinkAt(f, 120 + i, trans), tSec + i);
            billboardY(this.crew[i].mesh, camPos);
            blobs.push([1.85 + i * 0.95, pierY + 0.01, 5.2 + i * 0.3, 0.9]);
          } else {
            this.crew[i].mesh.visible = false;
          }
        }
      } else if (f < BEATS.crowdBetCut) {
        // Karl hooking hoses & running diesel blower!
        showAll(true, true, false);
        this.karl.mesh.position.set(0.35, pierY, 4.65);
        this.karl.update("focused", pumpActive ? "valve" : "hose", 1, blinkAt(f, 17, trans), tSec * 1.8);
        billboardY(this.karl.mesh, camPos);
        blobs.push([0.35, pierY + 0.01, 4.65, 1.0]);

        this.boss.mesh.position.set(-2.4, pierY, 5.1);
        this.boss.update("smug", "stand", 1, blinkAt(f, 31, trans), tSec);
        billboardY(this.boss.mesh, camPos);
        blobs.push([-2.4, pierY + 0.01, 5.1, 1.0]);
        for (const c of this.crew) c.mesh.visible = false;
      } else if (f < BEATS.harborSavedCut) {
        // Skeptical crowds betting against Karl + breach awe!
        const breaching = f >= BEATS.suddenlyCut;
        showAll(true, true, false);
        this.karl.mesh.position.set(0.35, pierY, 4.6);
        this.karl.update(breaching ? "proud" : "focused", breaching ? "wave" : "valve", 1, blinkAt(f, 17, trans), tSec);
        billboardY(this.karl.mesh, camPos);
        blobs.push([0.35, pierY + 0.01, 4.6, 1.0]);

        this.boss.mesh.position.set(3.4, pierY, 4.8);
        this.boss.update(breaching ? "jawdrop" : "smug", breaching ? "panic" : "bet", -1, blinkAt(f, 31, trans), tSec * 1.5);
        billboardY(this.boss.mesh, camPos);
        blobs.push([3.4, pierY + 0.01, 4.8, 1.0]);

        if (this.crowdBetCard.visible) {
          this.crowdBetCard.position.set(4.5, pierY + 1.98 + Math.sin(tSec * 8) * 0.04, 4.9);
          billboardY(this.crowdBetCard, camPos);
        }

        const betPos: Array<[number, number]> = [[4.3, 5.0], [5.1, 4.8], [5.9, 5.1], [4.0, 5.6]];
        this.crew.forEach((c, idx) => {
          if (idx < betPos.length) {
            const [cx, cz] = betPos[idx];
            c.mesh.visible = true;
            c.mesh.position.set(cx, pierY, cz);
            c.update(breaching ? "jawdrop" : "laugh", breaching ? "cheer" : "bet", -1, blinkAt(f, 120 + idx, trans), tSec * 1.6 + idx);
            billboardY(c.mesh, camPos);
            blobs.push([cx, pierY + 0.01, cz, 0.9]);
          } else {
            c.mesh.visible = false;
          }
        });
      } else {
        // Golden Finale Celebration!
        showAll(true, true, false);
        this.karl.mesh.position.set(-0.55, pierY, 4.6);
        this.karl.update("proud", "wave", 1, blinkAt(f, 17, trans), tSec * 1.8);
        billboardY(this.karl.mesh, camPos);
        blobs.push([-0.55, pierY + 0.01, 4.6, 1.0]);

        this.boss.mesh.position.set(0.55, pierY, 4.8);
        this.boss.update("jawdrop", "stand", -1, blinkAt(f, 31, trans), tSec);
        billboardY(this.boss.mesh, camPos);
        blobs.push([0.55, pierY + 0.01, 4.8, 1.0]);

        const cheerPos: Array<[number, number, -1 | 1]> = [[-1.35, 5.05, 1], [1.35, 5.05, -1], [-1.95, 5.45, 1], [1.95, 5.45, -1], [0.0, 5.55, 1]];
        this.crew.forEach((c, idx) => {
          if (idx < cheerPos.length) {
            const [cx, cz, dir] = cheerPos[idx];
            c.mesh.visible = true;
            c.mesh.position.set(cx, pierY, cz);
            c.update("happy", "cheer", dir, blinkAt(f, 120 + idx, trans), tSec * 2.2 + idx);
            billboardY(c.mesh, camPos);
            blobs.push([cx, pierY + 0.01, cz, 0.9]);
          } else {
            c.mesh.visible = false;
          }
        });
      }
    }

    this.blobMesh.count = Math.min(12, blobs.length);
    for (let i = 0; i < this.blobMesh.count; i++) {
      const [bx, by, bz, sc] = blobs[i];
      _dummy.position.set(bx, by, bz);
      _dummy.rotation.set(-Math.PI / 2, 0, 0);
      _dummy.scale.set(sc, sc, 1);
      _dummy.updateMatrix();
      this.blobMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.blobMesh.instanceMatrix.needsUpdate = true;
  }

  getTrackingAnchors(f: number): TrackingAnchors {
    const sim = shipStateAt(f);
    const shot = shotAt(f);
    return {
      shipHull:
        shot.id === "mystery_scale"
          ? this.underwater.heroBall.position.clone()
          : new THREE.Vector3(1.2, sim.shipY + 1.0, -2.4),
      craneHook: this.harbor.craneHook.position.clone(),
      wheelbarrow: this.harbor.wheelbarrow.position.clone().add(new THREE.Vector3(0, 0.95, 0)),
      hoseNozzle:
        shot.zone === "harbor"
          ? new THREE.Vector3(1.5, 2.38, 2.6)
          : new THREE.Vector3(-0.6, -3.1, -2.6),
      beachBall: new THREE.Vector3(POOL_ORIGIN[0], sim.poolBallY + 0.45, 0),
      cutawayCeiling: new THREE.Vector3(-1.0, sim.shipY + 0.15, -1.6),
      patentPaper: new THREE.Vector3(OFFICE_ORIGIN[0] - 0.14, 0.95, 0.16),
      comicPanel: new THREE.Vector3(OFFICE_ORIGIN[0] + 0.42, 0.98, 0.14),
      bossHead: this.boss.mesh.position.clone().add(new THREE.Vector3(0, 1.75, 0)),
    };
  }
}
