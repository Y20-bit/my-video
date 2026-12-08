import * as THREE from "three";
import {
  Actor, ActorSpec, Fx, FxSpec, Pool, stageActors, lidAt,
  fxSweatSplat, fxSpookyEyes, fxSleepBreath,
} from "./cast";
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
  private fog = new THREE.Fog("#1f2a54", 12, 90);
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sunDir = new THREE.Vector3();
  private sweatMesh: THREE.Mesh;
  private newWinNight = false;

  constructor() {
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

    this.hemi = new THREE.HemisphereLight("#4b5f9e", "#242c52", 0.85);
    this.sun = new THREE.DirectionalLight("#bfd4ff", 1.85);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 90;
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.oldRoom = buildBedroomUnit(0, false);
    this.newRoom = buildBedroomUnit(NEW_X, true);
    this.scene.add(this.oldRoom.root, this.newRoom.root);
    this.scene.add(buildHallway());
    this.scene.add(buildSuburbanYardAndTruck().root);

    // 3D teardrop sweat drop mesh (falls from ceiling onto Dad's bald head!)
    const dropGeo = new THREE.SphereGeometry(0.036, 14, 14);
    dropGeo.scale(0.85, 1.45, 0.85);
    this.sweatMesh = new THREE.Mesh(
      dropGeo,
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 1.45, 1.8) })
    );
    this.sweatMesh.visible = false;
    this.sweatMesh.layers.set(NOINK);
    this.scene.add(this.sweatMesh);

    for (let i = 0; i < 4; i++) this.actors.push(new Actor(this.scene));
    for (let i = 0; i < 16; i++) this.fxs.push(new Fx(this.scene));
  }

  update(f: number, camPose: CamPose): LightMode {
    const sim = simAt(f);
    const sh = shotAt(f);
    let mode: LightMode = sh.light;
    let preset = LIGHTS[mode];
    let lookMode = LOOK[mode];

    // Smooth day -> 2AM night transition in New Bedroom so Frame TOTAL_FRAMES - 1 matches Frame 0!
    if (f >= BEATS.setupBed && f < BEATS.handleTurn) {
      const nb = sim.newNightBlend;
      preset = blendPreset(LIGHTS.day, LIGHTS.night, nb);
      if (nb > 0.55) mode = "night";
      lookMode = LOOK[nb > 0.55 ? "night" : "day"];
    }

    // Update sky shader & fog
    const u = this.skyMat.uniforms;
    lookMode.sky.c.forEach((hex, idx) => untone(hex, u["c" + idx].value));
    const radStops = lookMode.sky.e.map((d) => (d * Math.PI) / 180);
    u.e.value.set(radStops[0], radStops[1], radStops[2], radStops[3]);
    u.e4.value = radStops[4];
    this.fog.color.copy(untone(preset.fog));
    this.fog.near = preset.fogNear;
    this.fog.far = preset.fogFar;

    // Camera-relative sun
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

    // World two-tone uniforms
    TONE.uLitCol.value.set(...preset.lit);
    TONE.uShadeCol.value.set(...preset.shade);
    TONE.uShadeLift.value.set(...preset.lift);
    TONE.uLambert.value = preset.lambert;
    TONE.uSideK.value = preset.sideK;
    TONE.uTerm.value = preset.term;
    TONE.uBounce.value.set(...lookMode.bounce);
    TONE.uSat.value = lookMode.sat;
    TONE.uLampCol.value.set(...preset.lampCol);
    TONE.uLampRad.value = preset.lampRad;
    TONE.uLampStrength.value = preset.lampStrength;

    // Dynamic phone / nuclear-reactor blanket glow pool
    const activeRoomX = f >= BEATS.setupBed ? NEW_X : 0;
    const isReactor = f >= BEATS.blanketGlow && f < BEATS.sitStraightUp;
    const phoneGlowStr =
      mode === "day"
        ? 0.05
        : isReactor
        ? 1.45 + 1.15 * sim.blanketGlow
        : sim.phoneVisible
        ? 1.35
        : 0.30;
    TONE.uPhonePos.value.set(activeRoomX - 0.68, 0.94, -2.55);
    if (isReactor) {
      TONE.uPhoneCol.value.set(0.32, 1.75, 0.68); // nuclear reactor green-cyan glow!
      TONE.uPhoneRad.value = 4.2;
    } else {
      TONE.uPhoneCol.value.set(0.45, 0.98, 1.55);
      TONE.uPhoneRad.value = 3.0;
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
    CHAR.uCardHallStrength.value = f >= BEATS.sellingHouse && f < BEATS.handleTurn ? 0.1 : 0.85;

    // ---- ANIMATE OLD BEDROOM PROPS ----
    this.oldRoom.doorPivot.rotation.y = sim.doorYaw;
    this.oldRoom.handlePivot.rotation.x = sim.handleAngle;
    this.oldRoom.fanPivot.rotation.y = sim.fanAngle;
    this.oldRoom.pillowGroup.position.y = 0.60 + sim.pillowLift;
    this.oldRoom.pillowGroup.rotation.x = -sim.pillowLift * 1.1;
    this.oldRoom.pillowGroup.scale.set(1, 1 - sim.pillowSquish * 0.4, 1);
    this.oldRoom.blanketMesh.scale.set(1, 1 + sim.blanketBreath * 1.4, 1);
    this.oldRoom.blanketMesh.position.y = 0.54 + sim.blanketBreath * 0.14;
    if (isReactor) {
      this.oldRoom.blanketMat.emissive.setRGB(0.22 * sim.blanketGlow, 1.35 * sim.blanketGlow, 0.45 * sim.blanketGlow);
      this.oldRoom.blanketMat.emissiveIntensity = 1.0;
      this.oldRoom.reactorDomeMat.opacity = Math.min(0.65, sim.blanketGlow * 0.60);
      this.oldRoom.reactorDome.scale.set(1.0 + 0.1 * Math.sin(f * 0.4), 0.35 + sim.blanketGlow * 0.45, 1.15);
    } else if (sim.blanketGlow > 0.05) {
      this.oldRoom.blanketMat.emissive.setRGB(0.18 * sim.blanketGlow, 0.48 * sim.blanketGlow, 0.72 * sim.blanketGlow);
      this.oldRoom.blanketMat.emissiveIntensity = 1.0;
      this.oldRoom.reactorDomeMat.opacity = 0;
    } else {
      this.oldRoom.blanketMat.emissive.setRGB(0, 0, 0);
      this.oldRoom.reactorDomeMat.opacity = 0;
    }
    this.oldRoom.monsterEyes.visible = f >= BEATS.pointCorner && f < BEATS.momSprint;
    // Show 3D phone prop ONLY when sliding under the pillow so it never doubles Hero's 2D phone!
    this.oldRoom.phoneGroup.visible = f >= BEATS.shovePhone + 4 && f < BEATS.underPillow + 4;
    this.oldRoom.phoneGroup.position.set(0, 0.84 - sim.pillowLift * 0.42, -0.45 - (f - BEATS.shovePhone) * 0.012);

    // ---- ANIMATE NEW BEDROOM PROPS (POP-IN PHYSICS & DAY -> NIGHT) ----
    const bedS = Math.max(0.001, sim.newBedPop);
    this.newRoom.bedGroup.scale.setScalar(bedS);
    this.newRoom.bedGroup.position.y = 0.06 + (1 - bedS) * 1.2;
    const standS = Math.max(0.001, sim.newStandPop);
    this.newRoom.standGroup.scale.setScalar(standS);
    this.newRoom.standGroup.position.y = 0.06 + (1 - standS) * 1.2;
    this.newRoom.doorPivot.rotation.y = sim.newDoorYaw;
    this.newRoom.handlePivot.rotation.x = sim.newHandleAngle;
    this.newRoom.fanPivot.rotation.y = sim.fanAngle;
    this.newRoom.phoneGroup.visible = false; // Hero's 2D sprite holds the phone cleanly in bed!
    this.newRoom.moonBeam.visible = sim.newNightBlend > 0.5;
    const wantNightWin = sim.newNightBlend > 0.5;
    if (wantNightWin !== this.newWinNight) {
      this.newWinNight = wantNightWin;
      this.newRoom.winBgMat.map = windowBackdropTex(wantNightWin);
      this.newRoom.winBgMat.needsUpdate = true;
    }
    this.newRoom.lampBulbMat.color.setRGB(
      lerp(1.6, 0.35, sim.newNightBlend),
      lerp(1.3, 0.42, sim.newNightBlend),
      lerp(0.8, 0.72, sim.newNightBlend)
    );

    // ---- SWEAT DROP ----
    this.sweatMesh.visible = sim.sweatVisible;
    if (sim.sweatVisible) {
      this.sweatMesh.position.set(1.12, sim.sweatY, -0.95);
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
        pose, expr,
        phase: f * 0.05,
        look, lookY,
        blink: lidAt(f, 3, [BEATS.shovePhone, BEATS.sitStraightUp, BEATS.handleClick]),
        tilt, headTilt, armPose,
        roll: sim.heroRoll,
        sweat, phoneGlow,
        contactShadow: f >= BEATS.sellingHouse && f < BEATS.setupBed,
      });
    }

    if (sim.momVisible) {
      let pose: CharacterPose = "stand";
      let expr: Expr = "stern";
      let side = false, mirror = false, look = 0, lookY = 0, sweat = false;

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
        mirror = false;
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
        side, mirror,
        pose, expr,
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
        x: -0.62, y: 1.38 + u * 0.25, z: -2.70,
        w: 0.42, h: 0.42, soft: true,
      });
    }

    if (f >= BEATS.whisperBehind - 4 && f < BEATS.momSprint) {
      const blinkF = ((f - BEATS.whisperBehind) % 12) < 9;
      if (blinkF) {
        fxSpecs.push({
          key: "spookyEyes",
          cw: 280, ch: 200,
          draw: (p) => fxSpookyEyes(p),
          x: 1.30, y: 1.72, z: -3.05,
          w: 0.34, h: 0.24,
        });
      }
    }

    if (sim.sweatSplatT > 0 && sim.sweatSplatT < 1) {
      fxSpecs.push({
        key: `sweatSplat_${Math.round(sim.sweatSplatT * 18)}`,
        cw: 320, ch: 280,
        draw: (p) => fxSweatSplat(p, sim.sweatSplatT),
        x: sim.dadX, y: sim.dadY + 1.66, z: sim.dadZ + 0.05,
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
      dadHead: new THREE.Vector3(sim.dadX, sim.dadY + 1.58, sim.dadZ),
      blanketCenter: new THREE.Vector3(activeX - 0.68, 0.78, -2.08),
      darkCorner: new THREE.Vector3(1.30, 1.72, -3.22),
      doorHandle: new THREE.Vector3(activeX + 1.65, 1.08, -0.50),
      sweatDrop: new THREE.Vector3(1.12, sim.sweatY, -0.95),
      phonePos: new THREE.Vector3(sim.heroX, sim.heroY + 0.82, sim.heroZ + 0.25),
    };
  }
}
