import * as THREE from "three";
import { buildSchoolWorld, buildSkyClouds, buildSkyDome, CloudItem, SchoolWorldRig, SkyDomeRig } from "./build";
import {
  blinkAt,
  BULLY_OUTFIT,
  CartoonActor,
  Expr,
  HERO_OUTFIT,
  makeIconFxCard,
  makeStudentOutfit,
  Pose,
  TEACHER_OUTFIT,
} from "./cast";
import { NOINK } from "./ink";
import { LIGHTS, LightMode, LOOK } from "./lights";
import { cloudHD } from "./paint";
import { CHAR, TONE } from "./shade";
import {
  BEATS,
  CamPose,
  clamp01,
  FPS,
  lerp,
  shotAt,
  simAt,
  smootherstep,
  TOTAL_FRAMES,
  voiceAmpAt,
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
  heroHead: THREE.Vector3;
  teacherHead: THREE.Vector3;
  bullyHead: THREE.Vector3;
  mugRim: THREE.Vector3;
  keysPos: THREE.Vector3;
  carRear: THREE.Vector3;
}

export class TeacherWorld {
  readonly scene: THREE.Scene;
  readonly sunLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly skyRig: SkyDomeRig;
  readonly clouds: CloudItem[];
  readonly school: SchoolWorldRig;

  readonly hero: CartoonActor;
  readonly teacher: CartoonActor;
  readonly bully: CartoonActor;
  readonly students: CartoonActor[];

  readonly fxBrokenHeart: THREE.Mesh;
  readonly fxSecretBaby: THREE.Mesh;
  readonly fxTwinEqual: THREE.Mesh;
  readonly fxDivorceRing: THREE.Mesh;
  readonly fxDizzyBully: THREE.Mesh;
  readonly fxDizzyTeacher: THREE.Mesh;

  readonly blobMesh: THREE.InstancedMesh;
  readonly blobMat: THREE.MeshBasicMaterial;
  readonly blobTex: THREE.CanvasTexture;

  private lastLightMode: LightMode | null = null;
  private lastShotId = "";
  private frozenSunDir = new THREE.Vector3(-0.48, 0.64, 0.60).normalize();

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#8ec2ee");
    this.scene.fog = new THREE.Fog("#cfe2f5", 28, 220);

    this.sunLight = new THREE.DirectionalLight("#fff2dc", 2.55);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.bias = -0.00025;
    this.sunLight.shadow.normalBias = 0.014;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight("#e4efff", "#b99a74", 0.88);
    this.scene.add(this.hemiLight);

    this.skyRig = buildSkyDome();
    this.scene.add(this.skyRig.mesh);

    const cloudGroup = new THREE.Group();
    this.scene.add(cloudGroup);
    this.clouds = buildSkyClouds(cloudGroup);

    this.school = buildSchoolWorld();
    this.scene.add(this.school.group);

    // Cast (crisp comic hierarchy: Teacher & Bully noticeably taller than Hero & peers)
    this.hero = new CartoonActor(HERO_OUTFIT, 1.92, 1.25);
    this.teacher = new CartoonActor(TEACHER_OUTFIT, 2.15, 1.25);
    this.bully = new CartoonActor(BULLY_OUTFIT, 2.28, 1.25);
    this.scene.add(this.hero.mesh, this.teacher.mesh, this.bully.mesh);

    const studentIndices = [0, 2, 3, 4, 5, 6]; // All student desks except Hero (1) & Bully (7)
    this.students = studentIndices.map((_, i) => {
      const a = new CartoonActor(makeStudentOutfit(i), 1.90, 1.0);
      this.scene.add(a.mesh);
      return a;
    });

    // Pure Icon Comic FX Cards (zero text!)
    this.fxBrokenHeart = makeIconFxCard("brokenHeart");
    this.fxSecretBaby = makeIconFxCard("secretBaby");
    this.fxTwinEqual = makeIconFxCard("twinEqual");
    this.fxDivorceRing = makeIconFxCard("divorceRing");
    this.fxDizzyBully = makeIconFxCard("dizzySwirl");
    this.fxDizzyTeacher = makeIconFxCard("dizzySwirl");
    this.scene.add(
      this.fxBrokenHeart,
      this.fxSecretBaby,
      this.fxTwinEqual,
      this.fxDivorceRing,
      this.fxDizzyBully,
      this.fxDizzyTeacher
    );

    // Contact shadow blobs under feet
    this.blobTex = makeBlobTexture();
    this.blobMat = new THREE.MeshBasicMaterial({
      map: this.blobTex,
      color: "#ffffff",
      transparent: true,
      depthWrite: false,
    });
    this.blobMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 0.42), this.blobMat, 12);
    this.blobMesh.layers.set(NOINK);
    this.blobMesh.renderOrder = 2;
    this.scene.add(this.blobMesh);
  }

  private applyLight(f: number, mode: LightMode, camPos: THREE.Vector3, camLook: THREE.Vector3, shotChanged: boolean): void {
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

    // Smoothly blend interior -> exterior lighting as Hero approaches/exits the school doors
    const outBlend = smootherstep(BEATS.sprintLot + 12, BEATS.doorBurst + 8, f);
    if (mode !== "doom") {
      const Pc = LIGHTS.classroom;
      const Pd = LIGHTS.day;
      TONE.uLitCol.value.set(
        lerp(Pc.lit[0], Pd.lit[0], outBlend),
        lerp(Pc.lit[1], Pd.lit[1], outBlend),
        lerp(Pc.lit[2], Pd.lit[2], outBlend)
      );
      TONE.uShadeCol.value.set(
        lerp(Pc.shade[0], Pd.shade[0], outBlend),
        lerp(Pc.shade[1], Pd.shade[1], outBlend),
        lerp(Pc.shade[2], Pd.shade[2], outBlend)
      );
      TONE.uShadeLift.value.set(
        lerp(Pc.lift[0], Pd.lift[0], outBlend),
        lerp(Pc.lift[1], Pd.lift[1], outBlend),
        lerp(Pc.lift[2], Pd.lift[2], outBlend)
      );
      TONE.uLampStrength.value = lerp(Pc.lampStrength, 0, outBlend);
      CHAR.uCardLampStrength.value = lerp(Pc.lampStrength, 0, outBlend);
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

      this.scene.background = new THREE.Color(L.sky.c[1]);
      this.scene.fog = new THREE.Fog(P.fog, P.fogNear, P.fogFar);

      this.skyRig.uniforms.uZenith.value.set(L.sky.c[4]);
      this.skyRig.uniforms.uMid.value.set(L.sky.c[2]);
      this.skyRig.uniforms.uHor.value.set(L.sky.c[0]);
      this.skyRig.uniforms.uHaze.value.set(P.fog);
      this.skyRig.uniforms.uSunCol.value.set(P.sunDisc === "#000000" ? P.sunCol : P.sunDisc);
      for (const cl of this.clouds) {
        cl.mat.uniforms.uMap.value = cloudHD(cl.seed, L.cloud);
      }
    }

    // Track interior light pool above current hero/teacher focus
    const sh = shotAt(f);
    const lx = mode === "doom" ? -0.55 : clamp01((f - BEATS.sprintLot) / 40) > 0 ? 10.5 : sh.subjectPos[0];
    const lz = mode === "doom" ? -0.70 : sh.subjectPos[2];
    TONE.uLampPos.value.set(lx, 3.65, lz);
    CHAR.uCardLampPos.value.set(lx, 3.65, lz);

    // Keep directional sun shadow frustum centered on active sprint/car subject outdoors
    const target = new THREE.Vector3(...sh.subjectPos);
    const liveSim = simAt(f);
    if (f >= BEATS.sprintLot && f < BEATS.driveHome - 2) {
      target.set(liveSim.heroX, 1.0, liveSim.heroZ);
    } else if (f >= BEATS.driveHome - 2) {
      target.set(liveSim.carX, 0.9, liveSim.carZ);
    }
    const span = mode === "day" ? 16.0 : 12.0;
    const sc = this.sunLight.shadow.camera;
    if (sc.right !== span) {
      sc.left = -span;
      sc.right = span;
      sc.top = span;
      sc.bottom = -span;
      sc.near = 1.0;
      sc.far = 48.0;
      sc.updateProjectionMatrix();
    }
    this.sunLight.target.position.copy(target);
    this.sunLight.target.updateMatrixWorld();
    this.sunLight.position.copy(target).addScaledVector(this.frozenSunDir, 22.0);
  }

  update(f: number, cam: CamPose): LightMode {
    const sh = shotAt(f);
    const shotChanged = sh.id !== this.lastShotId;
    this.lastShotId = sh.id;
    this.applyLight(f, sh.light, cam.pos, cam.look, shotChanged);

    this.skyRig.mesh.position.copy(cam.pos);
    this.skyRig.uniforms.uSunDir.value.copy(this.frozenSunDir);
    for (const cl of this.clouds) {
      cl.mesh.position.x = cl.base.x + f * cl.speed;
      cl.mesh.lookAt(cam.pos.x, cl.mesh.position.y, cam.pos.z);
    }

    const sim = simAt(f);
    const amp = voiceAmpAt(f);
    const transitionFrames = [
      BEATS.teacherMomWord,
      BEATS.diesHit,
      BEATS.sorryMom,
      BEATS.secretChildPop,
      BEATS.bullyReveal,
      BEATS.hitFreeze,
      BEATS.divorceHit,
      BEATS.chairImpact,
      BEATS.raiseHand,
      BEATS.keysGrab,
    ];

    // 1. CLOCK HANDS & SUNBEAMS & LAMP HALO
    this.school.clockMin.rotation.z = -f * 0.012;
    this.school.clockHour.rotation.z = -1.2 - f * 0.001;
    billboardY(this.school.lampHalo, cam.pos);
    for (const b of this.school.sunbeams) {
      (b.material as THREE.MeshBasicMaterial).opacity = sh.light === "doom" ? 0.02 : 0.09;
    }

    // 2. SNAPPING CHALK PHYSICS
    if (f >= BEATS.teacherMomWord - 2 && f < BEATS.step2Second) {
      const dt = (f - (BEATS.teacherMomWord - 2)) / FPS;
      const yFall = Math.max(0.03, 1.48 - 0.5 * 9.8 * dt * dt);
      const bounce = yFall <= 0.04 ? Math.abs(Math.sin(dt * 14)) * Math.exp(-(dt - 0.5) * 4) * 0.14 : 0;
      this.school.chalkA.visible = true;
      this.school.chalkB.visible = true;
      this.school.chalkA.position.set(-0.22 - dt * 0.45, yFall + bounce, -5.05);
      this.school.chalkA.rotation.set(dt * 8, 0, dt * 6);
      this.school.chalkB.position.set(-0.08 + dt * 0.42, yFall + bounce, -5.02);
      this.school.chalkB.rotation.set(-dt * 7, 0.5, -dt * 9);
    } else {
      this.school.chalkA.visible = false;
      this.school.chalkB.visible = false;
    }

    // 3. DOORS & CHAIR & MUG & KEYS PHYSICS
    this.school.doorPivot.rotation.y = -sim.doorAngle;
    this.school.exitDoorL.rotation.y = -sim.exitDoorAngle;
    this.school.exitDoorR.rotation.y = sim.exitDoorAngle;

    this.school.teacherChair.position.x = f < BEATS.divorceLine ? 0.68 : f >= BEATS.step4Finally ? -0.36 : 0.0;
    this.school.teacherChair.position.z = sim.teacherChairZ;
    this.school.teacherChair.rotation.x = -sim.teacherChairTilt;

    // Coffee mug lifting straight to Hero's mouth & extended grip
    const mugBase = new THREE.Vector3(0.38, 0.82, -3.28);
    const mugSip = new THREE.Vector3(0.45, 0.94, -2.81);
    this.school.coffeeMug.position.lerpVectors(mugBase, mugSip, sim.mugLift);
    this.school.coffeeMug.rotation.z = sim.mugLift * 0.42;
    this.school.steamSprites.forEach((st, i) => {
      const cyc = ((f * 0.045 + i * 0.33) % 1.0);
      st.position.y = 0.16 + cyc * 0.24;
      st.position.x = Math.sin(f * 0.12 + i * 2) * 0.025;
      (st.material as THREE.MeshBasicMaterial).opacity = (1 - cyc) * 0.44 * (1 - sim.mugLift * 0.5);
      billboardY(st, cam.pos);
    });

    // Keys on desk vs snatched (hide desk key tray item when Hero grabs it)
    this.school.deskKeys.children.forEach((ch, idx) => {
      if (idx > 0) ch.visible = !sim.keysSnatched;
    });

    // 4. CAR MOTION, WHEELS, DOOR & TIRE SMOKE
    this.school.carGroup.position.set(sim.carX, 0, sim.carZ);
    this.school.carGroup.rotation.set(sim.carPitch, sim.carYaw, sim.carRoll);
    this.school.carDoorPivot.rotation.y = -sim.carDoorOpen;
    for (const w of this.school.wheels) {
      w.rotation.x = sim.wheelSpin;
    }
    this.school.headlightGlows.forEach((hg) => {
      (hg.material as THREE.MeshBasicMaterial).opacity = f >= BEATS.driveHome ? 0.88 : 0.22;
      billboardY(hg, cam.pos);
    });
    this.school.tireSmoke.forEach((sm, i) => {
      if (f >= BEATS.carPeelOut && f < TOTAL_FRAMES) {
        const dt = f - BEATS.carPeelOut;
        const life = ((dt * 0.08 + i * 0.125) % 1.0);
        sm.visible = true;
        const rear = new THREE.Vector3((i % 2 === 0 ? -0.78 : 0.78), 0.28 + life * 0.65, -1.35 - life * 2.1);
        rear.applyAxisAngle(new THREE.Vector3(0, 1, 0), sim.carYaw);
        sm.position.set(sim.carX + rear.x, rear.y, sim.carZ + rear.z);
        sm.scale.setScalar(0.55 + life * 1.45);
        (sm.material as THREE.MeshBasicMaterial).opacity = (1 - life) * 0.58;
        billboardY(sm, cam.pos);
      } else {
        sm.visible = false;
      }
    });

    // 5. HERO ACTOR ACTING & POSITIONING
    let hExpr: Expr = "neutral";
    let hPose: Pose = "sit";
    let hFacing: -1 | 0 | 1 = 0;
    let hLook = 0;
    let hSpeak = 0;
    let hNoBlink = false;

    if (f < BEATS.teacherMomWord - 3) {
      hExpr = "neutral";
      hPose = "sit";
    } else if (f < BEATS.apologizeMistake) {
      hExpr = "panic";
      hPose = "sitHandsUp";
      hSpeak = amp;
    } else if (f < BEATS.diesHit) {
      hExpr = "panic";
      hPose = "sitHandsUp";
      hLook = (Math.sin(f * 0.5) > 0 ? 0.4 : -0.4);
    } else if (f < BEATS.fourSteps) {
      hExpr = "slump";
      hPose = "sitSlump";
    } else if (f < BEATS.step1First) {
      hExpr = "focused";
      hPose = "sit";
    } else if (f < BEATS.sighLoudly) {
      hExpr = "deadpan";
      hPose = "sit";
      hNoBlink = true;
    } else if (f < BEATS.secretChild) {
      hExpr = "innocent";
      hPose = "sitSighShrug";
      hSpeak = f >= BEATS.sorryMom ? amp : 0;
    } else if (f < BEATS.step2Second) {
      hExpr = "smug";
      hPose = "sitSighShrug";
    } else if (f < BEATS.step3Third) {
      hExpr = "smug";
      hPose = "lookBack";
      hFacing = 1;
      hSpeak = f >= BEATS.cleanYourRoom && f < BEATS.tooConfused ? amp : 0;
    } else if (f < BEATS.loudSip - 2) {
      hExpr = "smug";
      hPose = "walk";
      hFacing = -1;
    } else if (f < BEATS.divorceLine) {
      hExpr = "deadpan";
      hPose = "sipMug";
      hFacing = -1;
    } else if (f < BEATS.step4Finally) {
      hExpr = "smug";
      hPose = "leanDesk";
      hSpeak = amp;
    } else if (f < BEATS.snatchKeys) {
      hExpr = "innocent";
      hPose = "raiseHand";
      hSpeak = f >= BEATS.waitInCar ? amp : 0;
    } else if (f >= BEATS.snatchKeys && f < BEATS.sprintLot) {
      hExpr = "smug";
      hPose = "snatchKeys";
      hFacing = -1;
    } else if (f < BEATS.driveHome - 2) {
      hExpr = "happy";
      hPose = "sprint";
      hFacing = 1;
    } else {
      hExpr = "laugh";
      hPose = "driveCar";
      hFacing = 0;
    }

    if (sim.heroMode === "inCar") {
      // Positioned cleanly inside car cabin so smiling Hero is visible through windshield!
      const seatOff = new THREE.Vector3(-0.34, 0.44, 0.12);
      seatOff.applyAxisAngle(new THREE.Vector3(0, 1, 0), sim.carYaw);
      this.hero.mesh.position.set(sim.carX + seatOff.x, seatOff.y, sim.carZ + seatOff.z);
      this.hero.mesh.scale.setScalar(0.72);
    } else {
      const sitOffset = sim.heroMode === "desk" ? 0.06 : 0;
      this.hero.mesh.position.set(sim.heroX, sim.heroY + sitOffset, sim.heroZ);
      this.hero.mesh.scale.setScalar(1.0);
    }
    this.hero.update(hExpr, hPose, hFacing, blinkAt(f, HERO_OUTFIT.seed, transitionFrames, hNoBlink), sim.heroWalkCycle, {
      look: hLook,
      speakAmp: hSpeak,
    });
    billboardY(this.hero.mesh, cam.pos);

    // 6. TEACHER ACTING & POSITIONING
    let tExpr: Expr = "neutral";
    let tPose: Pose = "holdChalk";
    let tX = -0.58;
    let tY = 0;
    let tZ = -5.05;
    if (f >= BEATS.teacherMomWord - 2 && f < BEATS.step1First) {
      tExpr = "stunned";
      tPose = "gaspHands";
    } else if (f >= BEATS.step1First && f < BEATS.secretChildPop - 4) {
      tX = -0.15;
      tZ = -4.35;
      tExpr = "skeptical";
      tPose = "stand";
    } else if (f >= BEATS.secretChildPop - 4 && f < BEATS.step2Second) {
      tX = -0.15;
      tZ = -4.35;
      tExpr = "jawdrop";
      tPose = "gaspHands";
    } else if (f >= BEATS.step2Second && f < BEATS.divorceHit - 2) {
      tX = f >= BEATS.step3Third ? -0.58 : -0.15;
      tZ = -4.35;
      tExpr = "confused";
      tPose = "stand";
    } else if (f >= BEATS.divorceHit - 2 && f < BEATS.chairImpact) {
      tX = 0.0;
      tZ = -4.35;
      tExpr = "jawdrop";
      tPose = "gaspHands";
    } else if (f >= BEATS.chairImpact && f < BEATS.step4Finally) {
      tX = 0.0;
      tY = 0.06;
      tZ = sim.teacherChairZ + 0.04;
      tExpr = "stunned";
      tPose = "questioning";
    } else if (f >= BEATS.step4Finally) {
      tX = -0.36;
      tY = 0.06;
      tZ = sim.teacherChairZ + 0.04;
      tExpr = f >= BEATS.keysGrab ? "jawdrop" : "confused";
      tPose = "sitChair";
    }
    this.teacher.mesh.position.set(tX, tY, tZ);
    this.teacher.update(tExpr, tPose, 0, blinkAt(f, TEACHER_OUTFIT.seed, transitionFrames), f * 0.03);
    billboardY(this.teacher.mesh, cam.pos);

    // 7. BULLY ("TANK") IN BACK ROW (+1.95, 0, +4.1)
    let bExpr: Expr = "angry";
    let bPose: Pose = "sitLoom";
    let bY = 0.06;
    if (f >= BEATS.bullyReveal && f < BEATS.hitFreeze - 2) {
      const standU = smootherstep(BEATS.bullyReveal, BEATS.cleanYourRoom + 12, f);
      bY = lerp(0.06, 0.0, standU);
      bExpr = "angry";
      bPose = standU > 0.35 ? "raiseFist" : "sitLoom";
    } else if (f >= BEATS.hitFreeze - 2 && f < BEATS.step3Third) {
      bY = 0.0;
      bExpr = "confused";
      bPose = "confusedFreeze";
    } else if (f >= BEATS.step3Third) {
      bY = 0.06;
      bExpr = "confused";
      bPose = "sit";
    }
    this.bully.mesh.position.set(1.95, bY, 4.10);
    this.bully.update(bExpr, bPose, -1, blinkAt(f, BULLY_OUTFIT.seed, transitionFrames), f * 0.04);
    billboardY(this.bully.mesh, cam.pos);

    // 8. CLASSMATES REACTING IN UNISON
    const studentDesks = [0, 2, 3, 4, 5, 6];
    this.students.forEach((st, idx) => {
      const anchor = this.school.studentDeskAnchors[studentDesks[idx]];
      let sExpr: Expr = "neutral";
      let sPose: Pose = "sit";
      let sFacing: -1 | 0 | 1 = 0;

      if (f >= BEATS.teacherMomWord && f < BEATS.diesHit) {
        sExpr = idx % 2 === 0 ? "laugh" : "whisper";
        sPose = idx % 2 === 0 ? "sit" : "whisperClass";
      } else if (f >= BEATS.diesHit && f < BEATS.fourSteps) {
        sExpr = "laugh";
        sPose = "sit";
      } else if (f >= BEATS.secretChildPop - 4 && f < BEATS.step2Second) {
        sExpr = "jawdrop";
        sPose = "gaspHands";
      } else if (f >= BEATS.brotherReveal - 4 && f < BEATS.step3Third) {
        sExpr = "jawdrop";
        sPose = "pointTwin";
        sFacing = idx % 2 === 0 ? 1 : -1;
      } else if (f >= BEATS.divorceHit - 2 && f < BEATS.step4Finally) {
        sExpr = "jawdrop";
        sPose = "gaspHands";
      } else if (f >= BEATS.sprintLot) {
        sExpr = "happy";
        sPose = "sit";
      }
      st.mesh.position.set(anchor.x, 0.06, anchor.z);
      st.update(sExpr, sPose, sFacing, blinkAt(f, st.outfit.seed, transitionFrames), f * 0.03);
      billboardY(st.mesh, cam.pos);
    });

    // 9. PURE ICON COMIC FX CARDS (ZERO TEXT! Positioned cleanly inside 9:16 headroom)
    const showFx = (mesh: THREE.Mesh, show: boolean, x: number, y: number, z: number, sc = 1.0, rotZ = 0) => {
      mesh.visible = show;
      if (!show) return;
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(sc);
      billboardY(mesh, cam.pos);
      mesh.rotateZ(rotZ);
    };

    const heartU = smootherstep(BEATS.diesHit, BEATS.diesHit + 8, f) * (1 - smootherstep(BEATS.fourSteps - 6, BEATS.fourSteps, f));
    showFx(this.fxBrokenHeart, heartU > 0.02, -0.55, 1.38 + Math.sin(f * 0.25) * 0.03, -0.7, 0.78 * heartU);

    const babyU = smootherstep(BEATS.secretChild + 16, BEATS.secretChild + 28, f) * (1 - smootherstep(BEATS.step2Second - 6, BEATS.step2Second, f));
    showFx(this.fxSecretBaby, babyU > 0.02, 0.0, 1.82 + Math.sin(f * 0.18) * 0.04, 1.7, 1.05 * babyU);

    const twinU = smootherstep(BEATS.brotherReveal - 4, BEATS.brotherReveal + 6, f) * (1 - smootherstep(BEATS.step3Third - 6, BEATS.step3Third, f));
    showFx(this.fxTwinEqual, twinU > 0.02, 0.78, 1.86 + Math.sin(f * 0.2) * 0.04, 2.25, 1.08 * twinU);

    const divU = smootherstep(BEATS.divorceHit - 2, BEATS.divorceHit + 6, f) * (1 - smootherstep(BEATS.chairImpact + 8, BEATS.chairImpact + 16, f));
    showFx(this.fxDivorceRing, divU > 0.02, 0.0, 1.86, -4.35, 0.90 * divU);

    const dizB = smootherstep(BEATS.hitFreeze - 2, BEATS.hitFreeze + 6, f) * (1 - smootherstep(BEATS.step3Third - 4, BEATS.step3Third, f));
    showFx(this.fxDizzyBully, dizB > 0.02, 1.95, 1.80, 4.10, 0.85 * dizB, f * 0.22);

    const dizT = smootherstep(BEATS.questionMemories - 4, BEATS.questionMemories + 6, f) * (1 - smootherstep(BEATS.step4Finally - 4, BEATS.step4Finally, f));
    showFx(this.fxDizzyTeacher, dizT > 0.02, 0.0, 1.74, sim.teacherChairZ + 0.04, 0.82 * dizT, -f * 0.18);

    // 10. CONTACT SHADOW BLOBS
    const blobs: Array<[number, number, number]> = [];
    if (sim.heroMode !== "inCar") blobs.push([sim.heroX, 0.015, sim.heroZ]);
    blobs.push([tX, 0.015, tZ]);
    blobs.push([1.95, 0.015, 4.10]);
    this.students.forEach((st) => blobs.push([st.mesh.position.x, 0.015, st.mesh.position.z]));
    this.blobMesh.count = blobs.length;
    blobs.forEach(([bx, by, bz], i) => {
      _dummy.position.set(bx, by, bz);
      _dummy.rotation.set(-Math.PI / 2, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      this.blobMesh.setMatrixAt(i, _dummy.matrix);
    });
    this.blobMesh.instanceMatrix.needsUpdate = true;

    return sh.light;
  }

  getTrackingAnchors(f: number): TrackingAnchors {
    const sim = simAt(f);
    return {
      heroHead: new THREE.Vector3(
        this.hero.mesh.position.x,
        this.hero.mesh.position.y + (sim.heroMode === "inCar" ? 0.76 : 1.09),
        this.hero.mesh.position.z
      ),
      teacherHead: new THREE.Vector3(this.teacher.mesh.position.x, this.teacher.mesh.position.y + 1.42, this.teacher.mesh.position.z),
      bullyHead: new THREE.Vector3(this.bully.mesh.position.x, this.bully.mesh.position.y + 1.49, this.bully.mesh.position.z),
      mugRim: new THREE.Vector3(this.school.coffeeMug.position.x, this.school.coffeeMug.position.y + 0.13, this.school.coffeeMug.position.z),
      keysPos: sim.keysSnatched
        ? new THREE.Vector3(this.hero.mesh.position.x - 0.18, this.hero.mesh.position.y + 0.92, this.hero.mesh.position.z)
        : new THREE.Vector3(0.74, 0.85, -3.20),
      carRear: new THREE.Vector3(sim.carX - Math.sin(sim.carYaw) * 2.0, 0.65, sim.carZ - Math.cos(sim.carYaw) * 2.0),
    };
  }
}
