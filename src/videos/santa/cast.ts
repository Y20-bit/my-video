import * as THREE from "three";
import { blobMaterial, CARD_K, cardShade } from "./cardshade";
import { NOINK } from "./ink";
import { makeContactShadowTexture } from "./paint";
import { CharacterPose, StoryFrame } from "./story";
import { voiceAt } from "./timing";
import { drawHumanPen, drawRudolphPen, Pen } from "./toon";

const SU = 0.00205; // 1000 design units = 2.05m

interface CharPlane {
  group: THREE.Group;
  mesh: THREE.Mesh;
  blobMesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  lastKey: string;
}

export interface CastHandles {
  root: THREE.Group;
  origSanta: CharPlane;
  heroKid: CharPlane;
  rudolph: CharPlane;
  loopSanta: CharPlane;
  tinyKid: CharPlane;
  rudolphHdrNose: THREE.Mesh;
}

function makeCharPlane(
  wDesign: number,
  hDesign: number,
  pxW: number,
  pxH: number,
  blobTex: THREE.Texture
): CharPlane {
  const canvas = document.createElement("canvas");
  canvas.width = pxW;
  canvas.height = pxH;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const mat = cardShade(
    new THREE.MeshLambertMaterial({
      map: tex,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    })
  );
  mat.alphaToCoverage = false;

  const dmat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });

  const geo = new THREE.PlaneGeometry(wDesign * SU, hDesign * SU);
  // Shift plane up so design sole (y = 975/1000 or 670/720) meets world y = 0 cleanly
  geo.translate(0, (hDesign * 0.48) * SU, 0);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.customDepthMaterial = dmat;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.renderOrder = 1;
  mesh.userData.noInk = true;
  mesh.layers.set(NOINK);

  // Soft multiply contact blob directly beneath feet (zero floating!)
  const blobMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.72),
    blobMaterial(blobTex)
  );
  blobMesh.rotation.x = -Math.PI / 2;
  blobMesh.position.y = 0.022;
  blobMesh.renderOrder = 0.5;
  blobMesh.userData.noInk = true;
  blobMesh.layers.set(NOINK);

  const group = new THREE.Group();
  group.add(blobMesh, mesh);

  return { group, mesh, blobMesh, mat, dmat, canvas, ctx, tex, lastKey: "" };
}

export function createCast(scene: THREE.Scene): CastHandles {
  const root = new THREE.Group();
  const blobTex = makeContactShadowTexture();

  const origSanta = makeCharPlane(600, 1000, 900, 1500, blobTex);
  const heroKid = makeCharPlane(600, 1000, 900, 1500, blobTex);
  const rudolph = makeCharPlane(720, 720, 1080, 1080, blobTex);
  const loopSanta = makeCharPlane(600, 1000, 900, 1500, blobTex);
  const tinyKid = makeCharPlane(600, 1000, 900, 1500, blobTex);

  const rudolphHdrNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 6, 6),
    new THREE.MeshBasicMaterial({ color: "#ff2942" })
  );
  rudolphHdrNose.visible = false;
  rudolphHdrNose.userData.noInk = true;
  rudolphHdrNose.layers.set(NOINK);
  rudolph.group.add(rudolphHdrNose);

  root.add(
    origSanta.group,
    heroKid.group,
    rudolph.group,
    loopSanta.group,
    tinyKid.group
  );
  scene.add(root);

  return {
    root,
    origSanta,
    heroKid,
    rudolph,
    loopSanta,
    tinyKid,
    rudolphHdrNose,
  };
}

function orientCardToCam(
  group: THREE.Group,
  camPos: [number, number, number],
  pos: [number, number, number]
): void {
  const dx = camPos[0] - pos[0];
  const dz = camPos[2] - pos[2];
  group.rotation.y = Math.atan2(dx, dz);
}

function renderPenCard(
  plane: CharPlane,
  key: string,
  designW: number,
  draw: (p: Pen) => void
): void {
  if (plane.lastKey === key) return;
  plane.lastKey = key;
  const g = plane.ctx;
  const k = plane.canvas.width / designW;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, plane.canvas.width, plane.canvas.height);
  g.setTransform(k, 0, 0, k, 0, 0);
  draw(new Pen(g));
  plane.tex.needsUpdate = true;
}

function poseKey(p: CharacterPose, frame: number, v: number): string {
  const blink = (frame % 52) < 4 ? frame % 52 : -1;
  const anim = p.pose === "run" || p.pose === "walk" || p.pose === "sneak" || p.tears > 0.05 || p.sweat > 0.05 ? frame : blink;
  return `${p.expression}|${p.pose}|${p.prop}|${!!p.isSantaSuit}|${!!p.winterGear}|${Math.round(p.squashY * 20)}|${Math.round(v * 6)}|${anim}`;
}

export function updateCast(
  cast: CastHandles,
  story: StoryFrame,
  frame: number,
  renderHeight = 960
): void {
  CARD_K.uPx.value = renderHeight / 1920;
  const v = voiceAt(frame);

  cast.origSanta.group.visible = story.origSanta.visible;
  if (story.origSanta.visible) {
    cast.origSanta.group.position.set(...story.origSanta.pos);
    cast.origSanta.blobMesh.visible = story.origSanta.pose !== "sit";
    orientCardToCam(cast.origSanta.group, story.cam.pos, story.origSanta.pos);
    renderPenCard(cast.origSanta, poseKey(story.origSanta, frame, v), 600, (p) =>
      drawHumanPen(p, "santa", story.origSanta, frame, v)
    );
  }

  cast.heroKid.group.visible = story.heroKid.visible;
  if (story.heroKid.visible) {
    cast.heroKid.group.position.set(...story.heroKid.pos);
    const s = story.heroKid.isSantaSuit ? 1.15 : 1.0;
    cast.heroKid.group.scale.set(s, s, s);
    cast.heroKid.blobMesh.visible = story.heroKid.pose !== "sit";
    orientCardToCam(cast.heroKid.group, story.cam.pos, story.heroKid.pos);
    renderPenCard(cast.heroKid, poseKey(story.heroKid, frame, v), 600, (p) =>
      drawHumanPen(p, "kid", story.heroKid, frame, v)
    );
  }

  cast.rudolph.group.visible = story.rudolph.visible;
  if (story.rudolph.visible) {
    cast.rudolph.group.position.set(...story.rudolph.pos);
    cast.rudolph.blobMesh.visible = story.rudolph.pose !== "run";
    orientCardToCam(cast.rudolph.group, story.cam.pos, story.rudolph.pos);
    const facingLeft = story.rudolph.rotY < 0;
    renderPenCard(cast.rudolph, poseKey(story.rudolph, frame, 0) + `|${Math.round((story.rudolph.noseGlow ?? 0) * 10)}|${facingLeft}`, 720, (p) =>
      drawRudolphPen(p, story.rudolph, frame, facingLeft)
    );

    const glow = story.rudolph.noseGlow ?? 0.2;
    cast.rudolphHdrNose.position.set(0.28, 0.90, 0.04);
    cast.rudolphHdrNose.scale.setScalar(0.5 + glow * 0.85);
  }

  cast.loopSanta.group.visible = story.loopSanta.visible;
  if (story.loopSanta.visible) {
    cast.loopSanta.group.position.set(...story.loopSanta.pos);
    orientCardToCam(cast.loopSanta.group, story.cam.pos, story.loopSanta.pos);
    renderPenCard(cast.loopSanta, poseKey(story.loopSanta, frame, v), 600, (p) =>
      drawHumanPen(p, "santa", story.loopSanta, frame, v)
    );
  }

  cast.tinyKid.group.visible = story.tinyKid.visible;
  if (story.tinyKid.visible) {
    cast.tinyKid.group.position.set(...story.tinyKid.pos);
    orientCardToCam(cast.tinyKid.group, story.cam.pos, story.tinyKid.pos);
    renderPenCard(cast.tinyKid, poseKey(story.tinyKid, frame, v), 600, (p) =>
      drawHumanPen(p, "kid", story.tinyKid, frame, v)
    );
  }
}
