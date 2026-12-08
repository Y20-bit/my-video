import * as THREE from "three";
import {
  Actor, ActorSpec, Fx, FxSpec, Pool, stageActors, lidAt,
  fxSweatSplat, fxSpookyEyes, fxSleepBreath,
} from "./cast";
import { Scroll2amAssets } from "./assets";
import { NOINK } from "./ink";
import { LIGHTS, LightMode, LightPreset, LOOK } from "./lights";
import { CHAR, TONE, untone } from "./shade";
import {
  BEATS, CamPose, clamp01, lerp, NEW_X, shotAt, simAt,
} from "./story";
import {
  BedroomRig, buildBedroomUnit, buildHallway, buildSuburbanYardAndTruck,
} from "./build";
import { windowBackdropTex } from "./paint";
import { CharacterPose, Expr } from "./toon";

export interface TrackingAnchors {
  heroHead: THREE.Vector3;
  momHead: THREE.Vector3;
  dadHead: THREE.Vector3;
  blanketCenter: THREE.Vector3;
  darkCorner: THREE.Vector3;
  doorHandle: THREE.Vector3;
  sweatDrop: THREE.Vector3;
  phonePos: THREE.Vector3;
}

function lerpNum(a: number, b: number, t: number) { return a + (b - a) * t; }
function lerpC3(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [lerpNum(a[0], b[0], t), lerpNum(a[1], b[1], t), lerpNum(a[2], b[2], t)];
}
function lerpHex(a: string, b: string, t: number): string {
  return "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
}

function blendPreset(a: LightPreset, b: LightPreset, t: number): LightPreset {
  if (t <= 0.001) return a;
  if (t >= 0.999) return b;
  return {
    az: lerpNum(a.az, b.az, t),
    el: lerpNum(a.el, b.el, t),
    lit: lerpC3(a.lit, b.lit, t),
    shade: lerpC3(a.shade, b.shade, t),
    lift: lerpC3(a.lift, b.lift, t),
    lambert: lerpNum(a.lambert, b.lambert, t),
    sideK: lerpNum(a.sideK, b.sideK, t),
    term: lerpNum(a.term, b.term, t),
    charTint: lerpC3(a.charTint, b.charTint, t),
    charShade: lerpNum(a.charShade, b.charShade, t),
    charGrad: lerpNum(a.charGrad, b.charGrad, t),
    bodyGrad: lerpNum(a.bodyGrad, b.bodyGrad, t),
    sideTint: lerpC3(a.sideTint, b.sideTint, t),
    blob: lerpC3(a.blob, b.blob, t),
    actorShadow: t < 0.5 ? a.actorShadow : b.actorShadow,
    fog: lerpHex(a.fog, b.fog, t),
    fogNear: lerpNum(a.fogNear, b.fogNear, t),
    fogFar: lerpNum(a.fogFar, b.fogFar, t),
    sunDisc: lerpHex(a.sunDisc, b.sunDisc, t),
    sunCol: lerpHex(a.sunCol, b.sunCol, t),
    sunI: lerpNum(a.sunI, b.sunI, t),
    sky: lerpHex(a.sky, b.sky, t),
    ground: lerpHex(a.ground, b.ground, t),
    hemiI: lerpNum(a.hemiI, b.hemiI, t),
    bias: lerpNum(a.bias, b.bias, t),
    normalBias: lerpNum(a.normalBias, b.normalBias, t),
    lampStrength: lerpNum(a.lampStrength, b.lampStrength, t),
    lampCol: lerpC3(a.lampCol, b.lampCol, t),
    lampRad: lerpNum(a.lampRad, b.lampRad, t),
  };
}

export class Scroll2amWorld {
  scene = new THREE.Scene();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private oldRoom: BedroomRig;
  private newRoom: BedroomRig;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#131938", 12, 90);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sunDir = new THREE.Vector3();
  private sweatMesh: THREE.Mesh;
  private dustPoints: THREE.Points;
  private dustBase: Float32Array;
  private newWinNight = false;

  constructor(assets: Scroll2amAssets) {
    this.scene.fog = this.fog;

    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() },
        c1: { value: new THREE.Color() },
        c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() },
        c4: { value: new THREE.Color() },
        e: { value: new THREE.Vector4() },
        e4: { value: 40 },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; uniform float e4; varying vec3 vP;
        void main(){
          float el = asin(clamp(vP.y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(e.x, e.y, el));
          c = mix(c, c2, smoothstep(e.y, e.z, el));
          c = mix(c, c3, smoothstep(e.z, e.w, el));
          c = mix(c, c4, smoothstep(e.w, e4, el));
          gl_FragColor = vec4(c, 1.0);
        }`,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), this.skyMat);
    sky.layers.set(NOINK);
    this.scene.add(sky);

    this.hemi = new THREE.HemisphereLight("#243062", "#121734", 0.44);
    this.sun = new THREE.DirectionalLight("#9cbaff", 1.05);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 90;
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.oldRoom = buildBedroomUnit(0, false, assets);
    this.newRoom = buildBedroomUnit(NEW_X, true, assets);
    this.scene.add(this.oldRoom.root, this.newRoom.root);
    this.scene.add(buildHallway(assets));
    this.scene.add(buildSuburbanYardAndTruck(assets).root);

    // 3D teardrop sweat drop mesh with dynamic gravity elongation
    const dropGeo = new THREE.SphereGeometry(0.036, 14, 14);
    this.sweatMesh = new THREE.Mesh(
      dropGeo,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 1.50, 1.85) })
    );
    this.sweatMesh.visible = false;
    this.sweatMesh.layers.set(NOINK);
    this.scene.add(this.sweatMesh);

    // Atmospheric drifting dust motes inside Old & New Bedroom moonlight/lamp beams
    const nDust = 60;
    const dPos = new Float32Array(nDust * 3);
    for (let i = 0; i < nDust; i++) {
      const roomOff = i >= nDust / 2 ? NEW_X : 0;
      const u1 = ((i * 73) % 100) / 100;
      const u2 = ((i * 37) % 100) / 100;
      const u3 = ((i * 53) % 100) / 100;
      dPos[i * 3] = roomOff - 1.9 + u1 * 3.2;
      dPos[i * 3 + 1] = 0.45 + u2 * 2.1;
      dPos[i * 3 + 2] = -3.2 + u3 * 3.8;
    }
    this.dustBase = dPos.slice();
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    this.dustPoints = new THREE.Points(
      dGeo,
      new THREE.PointsMaterial({ color: "#b6d2ff", size: 0.024, transparent: true, opacity: 0.42, depthWrite: false })
    );
    this.dustPoints.layers.set(NOINK);
    this.scene.add(this.dustPoints);

    for (let i = 0; i < 4; i++) this.actors.push(new Actor(this.scene));
    for (let i = 0; i < 16; i++) this.fxs.push(new Fx(this.scene));
  }

  update(f: number, camPose: CamPose): LightMode {
    const sim = simAt(f);
    const sh = shotAt(f);
    let mode: LightMode = sh.light;
    let preset = LIGHTS[mode];
    let lookMode = LOOK[mode];

    if (f >= BEATS.setupBed && f < BEATS.handleTurn) {
      const nb = sim.newNightBlend;
      preset = blendPreset(LIGHTS.day, LIGHTS.night, nb);
      if (nb > 0.55) mode = "night";
      lookMode = LOOK[nb > 0.55 ? "night" : "day"];
    }

    const u = this.skyMat.uniforms;
    lookMode.sky.c.forEach((hex, idx) => untone(hex, u["c" + idx].value));
    const radStops = lookMode.sky.e.map((d) => (d * Math.PI) / 180);
    u.e.value.set(radStops[0], radStops[1], radStops[2], radStops[3]);
    u.e4.value = radStops[4];
    this.fog.color.copy(untone(preset.fog));
    this.fog.near = preset.fogNear;
    this.fog.far = preset.fogFar;

    const fw = camPose.look.clone().sub(camPose.pos);
    let fx = fw.x, fz = fw.z;
    const fl = Math.hypot(fx, fz) || 1;
    fx /= fl; fz /= fl;
    const az = (preset.az * Math.PI) / 180, el = (preset.el * Math.PI) / 180;
    const hx = fx * Math.cos(az) - fz * Math.sin(az);
    const hz = fz * Math.cos(az) + fx * Math.sin(az);
    this.sunDir.set(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();

    this.sun.color.set(preset.sunCol);
    this.sun.intensity = preset.sunI;
    this.hemi.color.set(preset.sky);
    this.hemi.groundColor.set(preset.ground);
    this.hemi.intensity = preset.hemiI;

    const focus = camPose.look.clone();
    const Rr = THREE.MathUtils.clamp(camPose.pos.distanceTo(focus) * 1.35 + 4.5, 6.5, 28);
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 28);
    this.sun.target.position.copy(focus);
    this.sun.shadow.camera.left = -Rr;
    this.sun.shadow.camera.right = Rr;
    this.sun.shadow.camera.top = Rr;
    this.sun.shadow.camera.bottom = -Rr;
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.bias = preset.bias;
    this.sun.shadow.normalBias = preset.normalBias;

    const isHall = f >= BEATS.momSprint && f < BEATS.crawlCeiling;
    const isCeilingShot = f >= BEATS.crawlCeiling && f < BEATS.sellingHouse;
    const isTruck = f >= BEATS.hideTruck && f < BEATS.setupBed + 12;
    const isNewDayRoom = f >= BEATS.setupBed + 14 && f < BEATS.handleTurn;
    TONE.uLitCol.value.set(...preset.lit);
    if (isNewDayRoom) {
      const sunKeep = 1 - sim.newNightBlend;
      TONE.uShadeCol.value.set(
        lerpNum(preset.shade[0], 0.39, sunKeep),
        lerpNum(preset.shade[1], 0.41, sunKeep),
        lerpNum(preset.shade[2], 0.57, sunKeep)
      );
      TONE.uShadeLift.value.set(
        lerpNum(preset.lift[0], 0.08, sunKeep),
        lerpNum(preset.lift[1], 0.09, sunKeep),
        lerpNum(preset.lift[2], 0.15, sunKeep)
      );
    } else {
      TONE.uShadeCol.value.set(...preset.shade);
      TONE.uShadeLift.value.set(...preset.lift);
    }
    TONE.uLambert.value = preset.lambert;
    TONE.uSideK.value = preset.sideK;
    TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...lookMode.bounce);
    TONE.uSat.value = lookMode.sat;
    TONE.uLampCol.value.set(...preset.lampCol);
    TONE.uLampRad.value = isHall ? 4.0 : isTruck ? 4.2 : isNewDayRoom ? 8.5 : preset.lampRad;
    TONE.uLampStrength.value = isHall ? 1.28 : isCeilingShot ? 0.55 : isTruck ? 0.98 : isNewDayRoom ? 0.85 : preset.lampStrength;
    TONE.uLampPos1.value.set(isHall ? sim.momX + 1.8 : 4.6, 1.55, -0.95);
    TONE.uLampPos3.value.set(NEW_X + 4.5, 2.35, -0.95);
    TONE.uLampPos4.value.set(NEW_X - 0.35, isNewDayRoom ? 2.55 : 1.15, isNewDayRoom ? -1.45 : -3.14);
    TONE.uLampPos5.value.set(isTruck ? 28.4 : 21.4, isTruck ? 2.55 : 3.0, isTruck ? 2.8 : 2.2);

    const activeRoomX = f >= BEATS.setupBed ? NEW_X : 0;
    const isReactor = f >= BEATS.blanketGlow && f < BEATS.sitStraightUp;
    const isShove = f >= BEATS.shovePhone && f < BEATS.underPillow;
    const shoveFade = isShove ? 1 - clamp01((f - BEATS.shovePhone) / Math.max(1, BEATS.underPillow - BEATS.shovePhone)) : 1;
    const phoneGlowStr =
      mode === "day"
        ? 0.08
        : isReactor
        ? 0.75 + 0.65 * sim.blanketGlow
        : sim.phoneVisible
        ? 0.52 + 0.45 * shoveFade
        : 0.25;
    TONE.uPhonePos.value.set(activeRoomX - 0.62, 0.94, -2.38);
    if (isReactor) {
      TONE.uPhoneCol.value.set(0.28, 1.48, 0.56);
      TONE.uPhoneRad.value = 3.0;
    } else {
      TONE.uPhoneCol.value.set(0.45, 0.98, 1.55);
      TONE.uPhoneRad.value = 2.8;
    }
    TONE.uPhoneStrength.value = phoneGlowStr;

    CHAR.uCharTint.value.set(...preset.charTint);
    CHAR.uCharShade.value = preset.charShade;
    CHAR.uGrad.value = preset.charGrad;
    CHAR.uBodyGrad.value = preset.bodyGrad;
    CHAR.uSideTint.value.set(...preset.sideTint);
    CHAR.uCardPhonePos.value.copy(TONE.uPhonePos.value);
    CHAR.uCardPhoneCol.value.copy(TONE.uPhoneCol.value);
    CHAR.uCardPhoneStrength.value = phoneGlowStr;
    CHAR.uCardHallPos.value.set(isHall ? sim.momX + 0.6 : activeRoomX + 4.5, 1.85, -0.95);
    CHAR.uCardHallStrength.value = f >= BEATS.sellingHouse && f < BEATS.handleTurn ? 0.1 : 0.85;

    // Periodic dust mote drift (seamless every TOTAL_FRAMES - 1!)
    const dAttr = this.dustPoints.geometry.attributes.position as THREE.BufferAttribute;
    const phase = (f / 995) * Math.PI * 2;
    for (let i = 0; i < this.dustBase.length / 3; i++) {
      dAttr.setXYZ(
        i,
        this.dustBase[i * 3] + Math.sin(phase * 2 + i) * 0.08,
        this.dustBase[i * 3 + 1] + Math.sin(phase + i * 0.7) * 0.10,
        this.dustBase[i * 3 + 2] + Math.cos(phase * 2 + i) * 0.08
      );
    }
    dAttr.needsUpdate = true;

    // ---- ANIMATE OLD BEDROOM PROPS ----
    this.oldRoom.doorPivot.rotation.y = sim.doorYaw;
    this.oldRoom.handlePivot.rotation.x = sim.handleAngle;
    this.oldRoom.fanPivot.rotation.y = sim.fanAngle;
    this.oldRoom.pillowGroup.position.y = 0.58 + sim.pillowLift;
    this.oldRoom.pillowGroup.rotation.x = -sim.pillowLift * 1.1;
    this.oldRoom.pillowGroup.scale.set(1, 1 - sim.pillowSquish * 0.4, 1);
    this.oldRoom.blanketMesh.scale.set(1, 1 + sim.blanketBreath * 1.4, 1);
    this.oldRoom.blanketMesh.position.y = 0.56 + sim.blanketBreath * 0.14;
    if (isReactor) {
      this.oldRoom.blanketMat.emissive.setRGB(0.18 * sim.blanketGlow, 0.95 * sim.blanketGlow, 0.34 * sim.blanketGlow);
      this.oldRoom.blanketMat.emissiveIntensity = 0.82;
      this.oldRoom.reactorDomeMat.opacity = Math.min(0.38, sim.blanketGlow * 0.36);
      this.oldRoom.reactorDome.scale.set(1.0 + 0.08 * Math.sin(f * 0.4), 0.32 + sim.blanketGlow * 0.35, 1.10);
    } else if (sim.blanketGlow > 0.05) {
      this.oldRoom.blanketMat.emissive.setRGB(0.14 * sim.blanketGlow, 0.38 * sim.blanketGlow, 0.58 * sim.blanketGlow);
      this.oldRoom.blanketMat.emissiveIntensity = 0.85;
      this.oldRoom.reactorDomeMat.opacity = 0;
    } else {
      this.oldRoom.blanketMat.emissive.setRGB(0, 0, 0);
      this.oldRoom.reactorDomeMat.opacity = 0;
    }
    this.oldRoom.phoneGroup.visible = f >= BEATS.shovePhone + 4 && f < BEATS.underPillow + 4;
    this.oldRoom.phoneGroup.position.set(0, 0.84 - sim.pillowLift * 0.42, -0.42 - (f - BEATS.shovePhone) * 0.012);

    // ---- ANIMATE NEW BEDROOM PROPS ----
    const bedS = Math.max(0.001, sim.newBedPop);
    this.newRoom.bedGroup.scale.setScalar(bedS);
    this.newRoom.bedGroup.position.y = 0.06 + (1 - bedS) * 1.2;
    const standS = Math.max(0.001, sim.newStandPop);
    this.newRoom.standGroup.scale.setScalar(standS);
    this.newRoom.standGroup.position.y = 0.06 + (1 - standS) * 1.2;
    this.newRoom.doorPivot.rotation.y = sim.newDoorYaw;
    this.newRoom.handlePivot.rotation.x = sim.newHandleAngle;
    this.newRoom.fanPivot.rotation.y = sim.fanAngle;
    this.newRoom.phoneGroup.visible = false;
    this.newRoom.moonBeam.visible = sim.newNightBlend > 0.5;
    const wantNightWin = sim.newNightBlend > 0.5;
    if (wantNightWin !== this.newWinNight) {
      this.newWinNight = wantNightWin;
      this.newRoom.winBgMat.map = windowBackdropTex(wantNightWin);
      this.newRoom.winBgMat.needsUpdate = true;
    }
    this.newRoom.lampBulbMat.color.setRGB(
      lerp(1.4, 0.45, sim.newNightBlend),
      lerp(1.05, 0.48, sim.newNightBlend),
      lerp(0.65, 0.72, sim.newNightBlend)
    );

    // ---- SWEAT DROP ----
    this.sweatMesh.visible = sim.sweatVisible;
    if (sim.sweatVisible) {
      this.sweatMesh.position.set(0.72, sim.sweatY, -1.05);
      this.sweatMesh.scale.set(0.85, 1.35 + sim.sweatVel * 0.75, 0.85);
    }

    // ---- STAGE 2D CARTOON CAST ----
    const actorSpecs: ActorSpec[] = [];
    const fxSpecs: FxSpec[] = [];
    const camFwd = camPose.look.clone().sub(camPose.pos).normalize();
    const camRight = new THREE.Vector3().crossVectors(camFwd, new THREE.Vector3(0, 1, 0)).normalize();

    if (sim.heroVisible) {
      let pose: CharacterPose = "bedScroll";
      let expr: Expr = "smug";
      let look = 0, lookY = 0, armPose = 0, tilt = 0, headTilt = 0;
      let sweat = false, phoneGlow = true;
      const isCeiling = f >= BEATS.crawlCeiling && f < BEATS.sellingHouse;

      if (f < BEATS.shovePhone) {
        pose = "bedScroll";
        expr = f < 5 || f >= BEATS.momPeek2am ? "shock" : "smug";
        look = f < 5 || f >= BEATS.doorCrack ? 1 : 0;
      } else if (f < BEATS.underPillow) {
        pose = "shovePhone";
        expr = "nervous";
        armPose = clamp01((f - BEATS.shovePhone) / Math.max(1, BEATS.underPillow - BEATS.shovePhone));
        look = 1;
        sweat = true;
      } else if (f < BEATS.mistakeHit) {
        pose = "fakeSleep";
        expr = "sleep";
        headTilt = -16;
        phoneGlow = false;
      } else if (f < BEATS.sitStraightUp) {
        pose = "fakeSleep";
        expr = f < BEATS.youSee ? "pained" : "nervous";
        headTilt = -10;
        sweat = true;
        phoneGlow = f >= BEATS.blanketGlow;
      } else if (f < BEATS.crawlCeiling) {
        pose = "sitUpPoint";
        expr = f < BEATS.whisperBehind ? "stern" : "whisper";
        look = 1;
        tilt = 8;
        phoneGlow = false;
      } else if (f < BEATS.sellingHouse) {
        pose = "ceilingCling";
        expr = f < BEATS.sweatForm ? "pained" : "nervous";
        lookY = 1;
        sweat = f >= BEATS.sweatForm;
        phoneGlow = false;
      } else if (f < BEATS.setupBed) {
        pose = "boxPeek";
        expr = "grin";
        phoneGlow = true;
      } else if (f < BEATS.handleTurn) {
        pose = "bedScroll";
        expr = "smile_closed";
        phoneGlow = true;
      } else {
        pose = "bedScroll";
        expr = f < BEATS.handleClick + 8 ? "smug" : "shock";
        look = f >= BEATS.handleClick ? 1 : 0;
        phoneGlow = true;
      }

      actorSpecs.push({
        role: "hero",
        x: sim.heroX, y: sim.heroY, z: sim.heroZ,
        scale: isCeiling ? 0.96 : 1.0,
        pose, expr,
        phase: f * 0.05,
        look, lookY,
        blink: lidAt(f, 3, [BEATS.shovePhone, BEATS.sitStraightUp, BEATS.handleClick]),
        tilt, headTilt, armPose,
        roll: sim.heroRoll,
        sweat, phoneGlow,
        contactShadow: false,
        castShadow: !isCeiling,
      });
    }

    if (sim.momVisible) {
      let pose: CharacterPose = "stand";
      let expr: Expr = "stern";
      let side = false, look = 0, lookY = 0, sweat = false;

      if (f < BEATS.whisperBehind) {
        pose = "stand";
        expr = f < BEATS.momPeek2am ? "neutral" : "stern";
        look = -1;
      } else if (f < BEATS.momSprint) {
        pose = "stand";
        expr = "shock";
        look = 1;
        sweat = true;
      } else if (f < BEATS.step2Start) {
        pose = "sprint";
        expr = "scream";
        side = true;
        sweat = true;
      } else if (f < BEATS.sweatSplat) {
        pose = "stand";
        expr = "nervous";
        look = -1;
        sweat = true;
      } else if (f < BEATS.sellingHouse) {
        pose = "stand";
        expr = "shock";
        lookY = -1;
        sweat = true;
      } else if (f < BEATS.handleClick) {
        pose = "carryBox";
        expr = "nervous";
        side = true;
        sweat = true;
      } else {
        pose = "stand";
        expr = "stern";
        look = -1;
      }

      actorSpecs.push({
        role: "mom",
        x: sim.momX, y: sim.momY, z: sim.momZ,
        side, pose, expr,
        phase: sim.momPhase,
        look, lookY,
        blink: lidAt(f, 5, [BEATS.whisperBehind, BEATS.sweatSplat]),
        sweat,
        contactShadow: true,
      });
    }

    if (sim.dadVisible) {
      const isOutside = f >= BEATS.sellingHouse;
      const isHit = f >= BEATS.sweatSplat && f < BEATS.sellingHouse;
      actorSpecs.push({
        role: "dad",
        x: sim.dadX, y: sim.dadY, z: sim.dadZ,
        side: isOutside,
        pose: isOutside ? "carryBox" : "carryBat",
        expr: isOutside ? "nervous" : isHit ? "shock" : "stern",
        phase: sim.dadPhase,
        look: isHit ? 0 : -1,
        lookY: isHit ? -1 : 0,
        armPose: isHit ? 0.15 : 0.75,
        blink: lidAt(f, 7, [BEATS.sweatSplat]),
        sweat: isHit || isOutside,
        splatHead: isHit,
        contactShadow: true,
      });
    }

    // ---- 3D WORLD FX CARDS ----
    if (f >= BEATS.fakeSleep && f < BEATS.mistakeHit) {
      const u = ((f - BEATS.fakeSleep) % 24) / 24;
      fxSpecs.push({
        key: `sleepB_${Math.round(u * 20)}`,
        cw: 300, ch: 300,
        draw: (p) => fxSleepBreath(p, u),
        x: -0.58, y: 1.34 + u * 0.25, z: -2.28,
        w: 0.42, h: 0.42, soft: true,
      });
    }

    if (f >= BEATS.pointCorner && f < BEATS.momSprint) {
      const blinkF = ((f - BEATS.pointCorner) % 14) < 11;
      if (blinkF) {
        fxSpecs.push({
          key: "spookyEyes",
          cw: 280, ch: 200,
          draw: (p) => fxSpookyEyes(p),
          x: 1.26, y: 1.62, z: -3.02,
          w: 0.34, h: 0.24,
        });
      }
    }

    if (sim.sweatSplatT > 0 && sim.sweatSplatT < 1) {
      fxSpecs.push({
        key: `sweatSplat_${Math.round(sim.sweatSplatT * 18)}`,
        cw: 320, ch: 280,
        draw: (p) => fxSweatSplat(p, sim.sweatSplatT),
        x: sim.dadX, y: sim.dadY + 1.56, z: sim.dadZ + 0.06,
        w: 0.56, h: 0.48,
      });
    }

    stageActors(
      this.pool, this.actors, this.fxs,
      actorSpecs, fxSpecs,
      camPose.pos, camRight, this.sunDir, mode
    );

    return mode;
  }

  getTrackingAnchors(f: number): TrackingAnchors {
    const sim = simAt(f);
    const activeX = f >= BEATS.setupBed ? NEW_X : 0;
    return {
      heroHead: new THREE.Vector3(sim.heroX, sim.heroY + 1.05, sim.heroZ),
      momHead: new THREE.Vector3(sim.momX, sim.momY + 1.48, sim.momZ),
      dadHead: new THREE.Vector3(sim.dadX, sim.dadY + 1.56, sim.dadZ),
      blanketCenter: new THREE.Vector3(activeX - 0.62, 0.78, -2.08),
      darkCorner: new THREE.Vector3(1.26, 1.62, -3.22),
      doorHandle: new THREE.Vector3(activeX + 1.65, 1.08, -0.50),
      sweatDrop: new THREE.Vector3(0.72, sim.sweatY, -1.05),
      phonePos: new THREE.Vector3(sim.heroX, sim.heroY + 0.82, sim.heroZ + 0.25),
    };
  }
}
