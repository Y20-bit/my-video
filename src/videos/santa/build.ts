import * as THREE from "three";
import { LoadedAssets, placeModel, repeatedTex } from "./assets";
import { applyWorldShadingToTree, twoTone } from "./shade";
import { NOINK } from "./ink";
import {
  makeAuroraMaterial,
  makeBrickHD,
  makeCandyCaneTexture,
  makeCookieTexture,
  makeFestiveWallHD,
  makeGiftWrapTexture,
  makeLightConeTexture,
  makeOakFloorHD,
  makePineNeedleTexture,
  makeRugTexture,
  makeUpperWallHD,
} from "./paint";

export const LOOP_X = 96;

export interface RoomHandles {
  root: THREE.Group;
  switchToggle: THREE.Object3D;
  windowL: THREE.Object3D;
  windowR: THREE.Object3D;
  flames: THREE.Object3D[];
  treeOrnaments: THREE.Mesh[];
  tableMilkSurface: THREE.Object3D;
  tableMilkGlass: THREE.Object3D;
  couchGroup: THREE.Object3D;
  cakeGroup: THREE.Object3D;
  ceilingCone: THREE.Mesh;
}

export interface WorldHandles {
  root: THREE.Group;
  roomA: RoomHandles;
  roomB: RoomHandles;
  sleighGroup: THREE.Group;
  carrotProp: THREE.Group;
  doorL: THREE.Object3D;
  doorR: THREE.Object3D;
  padlockGroup: THREE.Group;
  padlockShackle: THREE.Object3D;
  auroraMat: THREE.ShaderMaterial;
  snowSystem: THREE.Points;
  emberSystem: THREE.Points;
  roofGroup: THREE.Group;
  northPoleGroup: THREE.Group;
}

function mat(
  color: THREE.ColorRepresentation,
  extra: Partial<THREE.MeshPhongMaterialParameters> = {}
): THREE.MeshPhongMaterial {
  return twoTone(
    new THREE.MeshPhongMaterial({
      color,
      shininess: 20,
      specular: new THREE.Color("#3a2e28"),
      ...extra,
    }),
    1.0
  );
}

function buildCookieMesh(cookieTex: THREE.Texture, radius = 0.056): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.04, 0.017, 16),
    mat("#e8bc80", { map: cookieTex })
  );
  base.castShadow = true;
  base.receiveShadow = true;
  base.position.y = 0.0085;
  g.add(base);
  return g;
}

export function buildMilkGlass(): {
  group: THREE.Group;
  liquid: THREE.Mesh;
} {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhongMaterial({
    color: "#dff2ff",
    transparent: true,
    opacity: 0.34,
    shininess: 95,
    specular: new THREE.Color("#ffffff"),
    depthWrite: false,
  });
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.042, 0.16, 20, 1, true),
    glassMat
  );
  glass.position.y = 0.08;
  glass.userData.noInk = true;
  g.add(glass);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.0038, 8, 22), glassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  rim.userData.noInk = true;
  g.add(rim);

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.049, 0.039, 0.118, 18),
    mat("#fbf8f0", { emissive: new THREE.Color("#2b2824"), shininess: 40 })
  );
  liquid.position.y = 0.062;
  liquid.castShadow = true;
  liquid.userData.noInk = true;
  g.add(liquid);

  return { group: g, liquid };
}

export function buildCarrotMesh(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ConeGeometry(0.046, 0.30, 16),
    mat("#ff6e1a", { emissive: new THREE.Color("#2b0d00"), shininess: 35 })
  );
  body.rotation.x = Math.PI;
  body.position.y = 0.15;
  body.castShadow = true;
  g.add(body);

  const leafMat = mat("#2e9c40", { emissive: new THREE.Color("#07220b") });
  for (let i = 0; i < 5; i++) {
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.12, 8), leafMat);
    const a = (i / 5) * Math.PI * 2;
    frond.position.set(Math.cos(a) * 0.018, 0.32, Math.sin(a) * 0.018);
    frond.rotation.z = Math.cos(a) * 0.38;
    frond.rotation.x = Math.sin(a) * 0.38;
    g.add(frond);
  }
  return g;
}

function buildGiftBox(w: number, h: number, d: number, wrapCol: string, ribCol: string): THREE.Group {
  const g = new THREE.Group();
  const wrapTex = makeGiftWrapTexture(wrapCol, ribCol);
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat("#ffffff", { map: wrapTex }));
  box.position.y = h * 0.5;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, h * 0.18, d + 0.02), mat("#ffffff", { map: wrapTex }));
  lid.position.y = h * 0.94;
  lid.castShadow = true;
  g.add(lid);

  const bowMat = mat(ribCol, { emissive: new THREE.Color(ribCol).multiplyScalar(0.16) });
  for (const rot of [-0.6, 0.6]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.18, 0.014, 8, 16), bowMat);
    loop.position.y = h + 0.036;
    loop.rotation.y = rot;
    loop.rotation.x = 0.45;
    g.add(loop);
  }
  return g;
}

function buildChristmasTree(pineTex: THREE.Texture): {
  group: THREE.Group;
  ornaments: THREE.Mesh[];
} {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.55, 12), mat("#5c3a25"));
  trunk.position.y = 0.275;
  trunk.castShadow = true;
  g.add(trunk);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.34, 16), mat("#9e252e"));
  pot.position.y = 0.17;
  pot.castShadow = true;
  g.add(pot);

  const pineMat = mat("#266042", { map: pineTex, shininess: 14 });
  const ornaments: THREE.Mesh[] = [];
  const tiers = [
    { y: 0.90, r: 0.86, h: 0.98 },
    { y: 1.46, r: 0.68, h: 0.86 },
    { y: 1.96, r: 0.52, h: 0.74 },
    { y: 2.40, r: 0.34, h: 0.58 },
  ];
  const orbColors = ["#ff2f4b", "#ffd24d", "#45c4ff", "#ff8d3a"];

  tiers.forEach((t, ti) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 18), pineMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);

    const garland = new THREE.Mesh(
      new THREE.TorusGeometry(t.r * 0.78, 0.017, 6, 24),
      mat("#ffd76a", { emissive: new THREE.Color("#6e4c14"), shininess: 65 })
    );
    garland.rotation.x = Math.PI / 2 + 0.08 * (ti % 2 === 0 ? 1 : -1);
    garland.position.y = t.y - t.h * 0.26;
    g.add(garland);

    const count = 6 - ti;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + ti * 0.55;
      const col = orbColors[(k + ti) % orbColors.length];
      const orbMat = new THREE.MeshPhongMaterial({
        color: col,
        emissive: new THREE.Color(col).multiplyScalar(1.3),
        shininess: 90,
        specular: new THREE.Color("#ffffff"),
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), orbMat);
      const rad = t.r * 0.76;
      orb.position.set(Math.cos(a) * rad, t.y - t.h * 0.18, Math.sin(a) * rad);
      orb.userData.noInk = true;
      orb.layers.set(NOINK);
      g.add(orb);
      ornaments.push(orb);
    }
  });

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.5) })
  );
  star.position.y = 2.86;
  star.scale.set(1, 1.25, 0.45);
  star.userData.noInk = true;
  star.layers.set(NOINK);
  g.add(star);

  return { group: g, ornaments };
}

function buildOutdoorPine(pineTex: THREE.Texture, snowTex: THREE.Texture, h = 4.2): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, h * 0.35, 10), mat("#543826"));
  trunk.position.y = h * 0.17;
  trunk.castShadow = true;
  g.add(trunk);

  const pMat = mat("#1f4e3c", { map: pineTex });
  const sMat = mat("#eef5ff", { map: snowTex });
  for (let i = 0; i < 3; i++) {
    const r = (1.15 - i * 0.28) * (h / 4.2);
    const ch = (1.6 - i * 0.25) * (h / 4.2);
    const y = h * (0.34 + i * 0.22);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, ch, 12), pMat);
    cone.position.y = y;
    cone.castShadow = true;
    g.add(cone);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.65, ch * 0.44, 12), sMat);
    cap.position.y = y + ch * 0.29;
    g.add(cap);
  }
  return g;
}

function buildLightCone(coneTex: THREE.Texture, rad = 1.6, h = 3.2): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.ConeGeometry(rad, h, 24, 1, true),
    new THREE.MeshBasicMaterial({
      map: coneTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  m.userData.noInk = true;
  m.layers.set(NOINK);
  return m;
}

function buildRoom(
  assets: LoadedAssets,
  offsetX: number,
  oakFloorTex: THREE.Texture,
  wallTex: THREE.Texture,
  upperWallTex: THREE.Texture,
  brickTex: THREE.Texture,
  rugTex: THREE.Texture,
  cookieTex: THREE.Texture,
  pineTex: THREE.Texture,
  coneTex: THREE.Texture
): RoomHandles {
  const root = new THREE.Group();
  root.position.set(offsetX, 0, 0);

  const tableTex = repeatedTex(assets, "wood_table_001", 1, 1);
  const barkTex = repeatedTex(assets, "bark_brown_01", 1, 1);

  // 1. Rich oak plank floor + Persian festive rug
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.2, 8.8),
    mat("#ffffff", { map: oakFloorTex })
  );
  floor.position.set(0, -0.1, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.025, 3.0), mat("#ffffff", { map: rugTex }));
  rug.position.set(0.05, 0.012, 0.15);
  rug.receiveShadow = true;
  root.add(rug);

  // 2. Festive Wainscoted Back Wall split around central French Balcony Window (x=-0.32 .. +1.28, y=0.85..3.15)
  const wallMat = mat("#ffffff", { map: wallTex });
  const trimMat = mat("#f3eadb", { shininess: 28 });

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.35, 0.25), wallMat);
  leftWall.position.set(-2.72, 2.175, -2.55);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.35, 0.25), wallMat);
  rightBack.position.set(3.28, 2.175, -2.55);
  rightBack.receiveShadow = true;
  root.add(rightBack);

  const winSill = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.85, 0.25), mat("#6c422c"));
  winSill.position.set(0.48, 0.425, -2.55);
  root.add(winSill);

  const winHdr = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.2, 0.25), mat("#ffffff", { map: upperWallTex }));
  winHdr.position.set(0.48, 3.75, -2.55);
  root.add(winHdr);

  // Window white wooden frame surround
  for (const fx of [-0.34, 1.30]) {
    const casing = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.35, 0.29), trimMat);
    casing.position.set(fx, 2.0, -2.54);
    root.add(casing);
  }
  const topCasing = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.09, 0.29), trimMat);
  topCasing.position.set(0.48, 3.16, -2.54);
  root.add(topCasing);
  const botSill = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 0.34), trimMat);
  botSill.position.set(0.48, 0.85, -2.50);
  root.add(botSill);

  // Side walls (open front-left archway so single-take Room B approach from z=+5.4 never hits a solid blue corridor!)
  const leftHallBack = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.35, 3.0), wallMat);
  leftHallBack.position.set(-5.1, 2.175, -1.1);
  leftHallBack.receiveShadow = true;
  root.add(leftHallBack);

  const hallwayFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.55, 2.8), wallMat);
  hallwayFrameTop.position.set(-5.1, 3.58, 1.8);
  root.add(hallwayFrameTop);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.35, 8.8), wallMat);
  rightWall.position.set(5.1, 2.175, 0.2);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.22, 8.8), mat("#eadfd0"));
  ceiling.position.set(0, 4.4, 0.2);
  root.add(ceiling);

  // 3. Crystal-clear Muntined French Balcony Windows (snowy pines visible behind!)
  const sashMat = mat("#f6efe2");
  const clearGlassMat = new THREE.MeshPhongMaterial({
    color: "#bfe0ff",
    transparent: true,
    opacity: 0.10,
    shininess: 100,
    depthWrite: false,
  });

  const makeFrenchDoor = (hingeX: number, dir: number) => {
    const grp = new THREE.Group();
    grp.position.set(hingeX, 0.87, -2.50);
    const frameW = 0.78;
    // Outer stiles + muntin grid bars (real articulated sash!)
    const outerStile = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.24, 0.06), sashMat);
    outerStile.position.set(dir * 0.028, 1.12, 0);
    const innerStile = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.24, 0.06), sashMat);
    innerStile.position.set(dir * (frameW - 0.028), 1.12, 0);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.07, 0.06), sashMat);
    topRail.position.set(dir * frameW * 0.5, 2.205, 0);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.09, 0.06), sashMat);
    botRail.position.set(dir * frameW * 0.5, 0.045, 0);
    const midBarV = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.12, 0.04), sashMat);
    midBarV.position.set(dir * frameW * 0.5, 1.12, 0);
    const midBarH1 = new THREE.Mesh(new THREE.BoxGeometry(frameW - 0.06, 0.028, 0.04), sashMat);
    midBarH1.position.set(dir * frameW * 0.5, 0.76, 0);
    const midBarH2 = new THREE.Mesh(new THREE.BoxGeometry(frameW - 0.06, 0.028, 0.04), sashMat);
    midBarH2.position.set(dir * frameW * 0.5, 1.50, 0);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(frameW - 0.08, 2.12, 0.015), clearGlassMat);
    pane.position.set(dir * frameW * 0.5, 1.12, 0);
    pane.userData.noInk = true;
    grp.add(outerStile, innerStile, topRail, botRail, midBarV, midBarH1, midBarH2, pane);
    return grp;
  };
  const windowL = makeFrenchDoor(-0.32, 1);
  const windowR = makeFrenchDoor(1.28, -1);
  root.add(windowL, windowR);

  // 4. Brick Fireplace & Hearth (moved neatly left x = -2.02 so mantel ends at x=-1.24, far clear of wall switch!)
  const fpGroup = new THREE.Group();
  fpGroup.position.set(-2.02, 0, -2.15);
  const bMat = mat("#ffffff", { map: brickTex });
  const fpChimney = new THREE.Mesh(new THREE.BoxGeometry(1.38, 4.25, 0.56), bMat);
  fpChimney.position.set(0, 2.12, 0);
  fpChimney.castShadow = true;
  fpChimney.receiveShadow = true;
  fpGroup.add(fpChimney);

  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.80), mat("#7a6860"));
  hearth.position.set(0, 0.07, 0.12);
  hearth.receiveShadow = true;
  fpGroup.add(hearth);

  const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.86, 0.34), mat("#241820"));
  firebox.position.set(0, 0.54, 0.20);
  fpGroup.add(firebox);

  const mantel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 0.72), mat("#754930", { map: tableTex.map }));
  mantel.position.set(0, 1.28, 0.10);
  mantel.castShadow = true;
  fpGroup.add(mantel);

  for (let i = -1; i <= 1; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.54, 10), mat("#855a42", { map: barkTex.map }));
    log.rotation.z = Math.PI / 2 + i * 0.1;
    log.position.set(i * 0.11, 0.25 + Math.abs(i) * 0.04, 0.22);
    fpGroup.add(log);
  }

  const flames: THREE.Object3D[] = [];
  const flameCols = [new THREE.Color(2.2, 0.65, 0.12), new THREE.Color(2.6, 1.25, 0.22), new THREE.Color(2.8, 1.85, 0.55)];
  for (let i = 0; i < 5; i++) {
    const fm = new THREE.Mesh(
      new THREE.ConeGeometry(0.10 - i * 0.01, 0.34 + (i % 2) * 0.11, 9),
      new THREE.MeshBasicMaterial({ color: flameCols[i % flameCols.length] })
    );
    fm.position.set((i - 2) * 0.11, 0.45, 0.24);
    fm.userData.noInk = true;
    fm.layers.set(NOINK);
    fpGroup.add(fm);
    flames.push(fm);
  }

  // Stockings & wreath (neat delicate stockings hanging flush along mantel front!)
  const sockCols = ["#cf2636", "#29754b", "#cf2636"];
  for (let i = 0; i < 3; i++) {
    const sg = new THREE.Group();
    sg.position.set(-0.42 + i * 0.42, 1.22, 0.44);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.05), mat("#faf4ec"));
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.18, 0.04), mat(sockCols[i]));
    body.position.y = -0.105;
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.042), mat("#faf4ec"));
    toe.position.set(0.032, -0.175, 0);
    sg.add(cuff, body, toe);
    fpGroup.add(sg);
  }

  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 22), mat("#226142", { map: pineTex }));
  wreath.position.set(0, 2.08, 0.34);
  wreath.castShadow = true;
  fpGroup.add(wreath);
  const wreathBow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.05), mat("#d82734"));
  wreathBow.position.set(0, 1.76, 0.41);
  fpGroup.add(wreathBow);

  // Brass vase sitting atop fireplace mantel
  const mantelVase = placeModel(assets, "brass_vase_01", { targetHeight: 0.28, pos: [-0.46, 1.34, 0.12] });
  fpGroup.add(mantelVase);
  root.add(fpGroup);

  // 5. Crisp Brass Wall Sconces + Glow Cones + Sculpted Hardwood Switch Panel (x=-0.68, y=1.06, z=-2.38 — unobstructed wall!)
  for (const sx of [-0.68, 1.52]) {
    const sconceBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), mat("#d9a94e"));
    sconceBase.rotation.x = Math.PI / 2;
    sconceBase.position.set(sx, 2.15, -2.39);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.45, 0.75) }));
    bulb.position.set(sx, 2.15, -2.30);
    bulb.userData.noInk = true;
    bulb.layers.set(NOINK);
    const cone = buildLightCone(coneTex, 0.85, 1.85);
    cone.position.set(sx, 1.25, -2.28);
    root.add(sconceBase, bulb, cone);
  }

  const swBacking = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.03), mat("#5a3822"));
  swBacking.position.set(-0.68, 0.92, -2.41);
  const swFace = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.19, 0.025), mat("#f5ede0"));
  swFace.position.set(-0.68, 0.92, -2.395);
  const switchToggle = new THREE.Group();
  switchToggle.position.set(-0.68, 0.92, -2.38);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.07, 0.06), mat("#f2b84b"));
  lever.position.z = 0.022;
  switchToggle.add(lever);
  switchToggle.rotation.x = 0.45;
  root.add(swBacking, swFace, switchToggle);

  // 6. Christmas Tree + Wrapped Gifts (x = +1.85, z = -1.42 -> glows inside Room A/B establishing frame!)
  const { group: tree, ornaments: treeOrnaments } = buildChristmasTree(pineTex);
  tree.position.set(1.85, 0, -1.42);
  root.add(tree);

  const giftSpecs: Array<[number, number, number, number, number, string, string]> = [
    [1.36, 0.0, -0.85, 0.34, 0.28, "#cf2938", "#f7cc54"],
    [2.16, 0.0, -0.82, 0.30, 0.24, "#24704d", "#f5d25c"],
    [1.76, 0.0, -0.72, 0.38, 0.22, "#3460a4", "#faf4eb"],
  ];
  for (const [gx, gy, gz, gw, gh, wc, rc] of giftSpecs) {
    const gift = buildGiftBox(gw, gh, gw * 0.9, wc, rc);
    gift.position.set(gx, gy, gz);
    gift.rotation.y = gx * 0.4;
    root.add(gift);
  }

  // 7. Poly Haven Hero Furniture (Sofa_02 + Throw Pillows + ArmChair + Bookshelf + Encyclopedias + Framed Winter Art + Chandelier)
  const sofa = placeModel(assets, "sofa_02", { targetWidth: 2.05, pos: [0.15, 0, -0.96], rotY: 0 });
  root.add(sofa);

  const pillows = placeModel(assets, "throw_pillows_01", { targetHeight: 0.32, pos: [-0.52, 0.44, -0.92], rotY: 0.45 });
  root.add(pillows);

  const armchair = placeModel(assets, "ArmChair_01", { targetHeight: 0.92, pos: [-2.45, 0, 0.72], rotY: 0.78 });
  root.add(armchair);

  const bookshelf = placeModel(assets, "wooden_bookshelf_worn", { targetHeight: 1.85, pos: [3.65, 0, -1.65], rotY: -0.35 });
  root.add(bookshelf);

  const frame1 = placeModel(assets, "hanging_picture_frame_01", { targetHeight: 0.85, pos: [2.35, 2.25, -2.41], rotY: 0 });
  root.add(frame1);

  const wallShelf = placeModel(assets, "Shelf_01", { targetWidth: 1.05, pos: [2.42, 1.38, -2.35], rotY: 0 });
  root.add(wallShelf);

  const shelfBooks = placeModel(assets, "book_encyclopedia_set_01", { targetHeight: 0.24, pos: [2.35, 1.44, -2.32], rotY: 0 });
  root.add(shelfBooks);

  const chandelier = placeModel(assets, "modern_ceiling_lamp_01", { targetHeight: 0.65, pos: [0.0, 3.72, 0.2] });
  root.add(chandelier);

  const ceilingCone = buildLightCone(coneTex, 2.8, 3.7);
  ceilingCone.position.set(0.0, 1.95, 0.2);
  ceilingCone.visible = false;
  root.add(ceilingCone);

  // 8. Poly Haven Carved CoffeeTable_01 + Exact Tabletop Bound Props (Carved Plate, Cookies, Slosh Milk Glass, 6-Candle Cake)
  const coffeeTable = placeModel(assets, "CoffeeTable_01", { targetHeight: 0.42, pos: [0.16, 0, 0.56], rotY: 0 });
  coffeeTable.updateMatrixWorld(true);
  const tableTopY = new THREE.Box3().setFromObject(coffeeTable).max.y;
  root.add(coffeeTable);

  const plate = placeModel(assets, "carved_wooden_plate", { targetWidth: 0.30, pos: [-0.20, tableTopY, 0.56] });
  root.add(plate);

  for (let i = 0; i < 4; i++) {
    const ck = buildCookieMesh(cookieTex, 0.050);
    ck.position.set(-0.20 + ((i % 2) - 0.5) * 0.075, tableTopY + 0.02 + Math.floor(i / 2) * 0.018, 0.55 + (i % 3) * 0.02);
    root.add(ck);
  }

  const { group: tableMilkGlass, liquid: tableMilkSurface } = buildMilkGlass();
  tableMilkGlass.position.set(0.15, tableTopY, 0.42);
  tableMilkGlass.visible = false;
  root.add(tableMilkGlass);

  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0.44, tableTopY, 0.60);
  cakeGroup.visible = false;
  const cakeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.10, 18), mat("#fff6e8"));
  cakeBase.position.y = 0.05;
  cakeBase.castShadow = true;
  cakeGroup.add(cakeBase);
  const frosting = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.026, 18), mat("#f56a8d"));
  frosting.position.y = 0.10;
  cakeGroup.add(frosting);
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), mat(c % 2 === 0 ? "#4ec8ff" : "#ffe055"));
    candle.position.set(Math.cos(a) * 0.075, 0.15, Math.sin(a) * 0.075);
    cakeGroup.add(candle);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.35) }));
    tip.position.set(Math.cos(a) * 0.075, 0.20, Math.sin(a) * 0.075);
    tip.userData.noInk = true;
    tip.layers.set(NOINK);
    cakeGroup.add(tip);
  }
  root.add(cakeGroup);

  return {
    root,
    switchToggle,
    windowL,
    windowR,
    flames,
    treeOrnaments,
    tableMilkSurface,
    tableMilkGlass,
    couchGroup: sofa,
    cakeGroup,
    ceilingCone,
  };
}

function buildSleigh(tableTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const goldMat = mat("#f6c54e", { emissive: new THREE.Color("#452b05"), shininess: 85, specular: new THREE.Color("#fff3c2") });
  const redMat = mat("#c8202f", { shininess: 48, specular: new THREE.Color("#ffb5b5") });
  const velvetMat = mat("#821420");
  const darkWoodMat = mat("#643a24", { map: tableTex });

  for (const rz of [-0.52, 0.52]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.06), goldMat);
    rail.position.set(0, 0.06, rz);
    rail.castShadow = true;
    g.add(rail);

    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 16, Math.PI * 1.15), goldMat);
    curl.position.set(1.05, 0.28, rz);
    curl.rotation.z = -Math.PI * 0.52;
    g.add(curl);

    for (const sx of [-0.62, 0.62]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.34, 8), goldMat);
      strut.position.set(sx, 0.24, rz);
      g.add(strut);
    }
  }

  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 1.05), darkWoodMat);
  baseFloor.position.set(-0.08, 0.44, 0);
  baseFloor.castShadow = true;
  g.add(baseFloor);

  for (const sz of [-0.5, 0.5]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.52, 0.08), redMat);
    side.position.set(-0.08, 0.72, sz);
    side.castShadow = true;
    g.add(side);
  }
  const backScroll = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 1.08), redMat);
  backScroll.position.set(-0.92, 0.88, 0);
  backScroll.rotation.z = 0.18;
  g.add(backScroll);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 1.04), redMat);
  hood.rotation.z = -0.32;
  hood.position.set(0.68, 0.72, 0);
  g.add(hood);

  // Brass sleigh carriage bow headlamp glowing warm gold
  const slLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.65, 0.65) })
  );
  slLamp.position.set(0.92, 0.96, 0.42);
  slLamp.userData.noInk = true;
  slLamp.layers.set(NOINK);
  g.add(slLamp);

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.92), velvetMat);
  cushion.position.set(0.06, 0.58, 0);
  g.add(cushion);

  const sack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), mat("#a86a3e"));
  sack.scale.set(0.95, 1.15, 1.05);
  sack.position.set(-0.56, 0.92, 0.05);
  sack.castShadow = true;
  g.add(sack);

  const rearGift = buildGiftBox(0.36, 0.32, 0.36, "#256e4d", "#f5ce5b");
  rearGift.position.set(-0.56, 1.15, -0.22);
  rearGift.rotation.y = 0.35;
  g.add(rearGift);

  return g;
}

export function buildSantaWorld(assets: LoadedAssets): WorldHandles {
  const root = new THREE.Group();

  const oakFloorTex = makeOakFloorHD();
  const wallTex = makeFestiveWallHD();
  const upperWallTex = makeUpperWallHD();
  const brickHDTex = makeBrickHD();
  const rugTex = makeRugTexture();
  const cookieTex = makeCookieTexture();
  const pineTex = makePineNeedleTexture();
  const candyTex = makeCandyCaneTexture();
  const coneTex = makeLightConeTexture();

  const snowTex = repeatedTex(assets, "snow_02", 6, 4);
  const pineWoodTex = repeatedTex(assets, "stained_pine", 2.5, 2.0);
  const roofTex = repeatedTex(assets, "ceramic_roof_01", 4, 3);
  const tableTex = repeatedTex(assets, "wood_table_001", 1, 1);

  const roomA = buildRoom(assets, 0, oakFloorTex, wallTex, upperWallTex, brickHDTex, rugTex, cookieTex, pineTex, coneTex);
  const roomB = buildRoom(assets, LOOP_X, oakFloorTex, wallTex, upperWallTex, brickHDTex, rugTex, cookieTex, pineTex, coneTex);
  root.add(roomA.root, roomB.root);

  // Exterior snowy pine valley & Aurora Borealis
  const valley = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 80, 48, 24),
    mat("#e6f0ff", { map: snowTex.map, normalMap: snowTex.normalMap })
  );
  valley.rotation.x = -Math.PI / 2;
  valley.position.set(45, -1.6, -16);
  valley.receiveShadow = true;
  root.add(valley);

  const pineCoords: Array<[number, number, number, number]> = [
    [-0.6, -1.2, -7.2, 4.8], [1.4, -1.2, -8.8, 5.4], [4.8, -1.2, -7.6, 4.9],
    [10.2, 0.5, -13.5, 7.6], [13.5, 0.8, -16.0, 8.2], [17.4, 0.6, -14.5, 7.8], [20.5, 0.2, -12.5, 6.8],
    [24.0, -1.4, -14.0, 7.2], [31.0, -1.4, -8.8, 5.8], [38.0, -1.4, -13.5, 6.8],
    [45.0, -1.4, -9.2, 5.4], [51.5, -1.4, -11.0, 6.1], [63.5, -1.4, -9.5, 6.4], [95.0, -1.2, -8.5, 5.2],
  ];
  for (const [px, py, pz, ph] of pineCoords) {
    const p = buildOutdoorPine(pineTex, snowTex.map, ph);
    p.position.set(px, py, pz);
    root.add(p);
  }

  // Moonlit snowy village cottages in distant valley behind rooftop horizon (warm glowing cottage windows!)
  for (const [vx, vz, vs] of [[11.8, -19.5, 1.0], [18.2, -21.0, 0.92], [27.5, -18.0, 1.1]] as const) {
    const cab = new THREE.Group();
    cab.position.set(vx, -1.4, vz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.2 * vs, 2.2 * vs, 2.6 * vs), mat("#5a4038"));
    body.position.y = 1.1 * vs;
    const roofCap = new THREE.Mesh(new THREE.ConeGeometry(2.6 * vs, 1.6 * vs, 4), mat("#dce9fb", { map: snowTex.map }));
    roofCap.rotation.y = Math.PI / 4;
    roofCap.position.y = 2.95 * vs;
    for (const wx of [-0.7 * vs, 0.7 * vs]) {
      const winGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.55 * vs, 0.62 * vs, 0.12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.75, 0.65) })
      );
      winGlow.position.set(wx, 1.2 * vs, 1.3 * vs);
      winGlow.userData.noInk = true;
      winGlow.layers.set(NOINK);
      cab.add(winGlow);
    }
    cab.add(body, roofCap);
    root.add(cab);
  }

  const auroraMat = makeAuroraMaterial();
  const aurora1 = new THREE.Mesh(new THREE.PlaneGeometry(88, 18, 40, 6), auroraMat);
  aurora1.position.set(36, 17, -26);
  aurora1.rotation.x = 0.2;
  aurora1.userData.noInk = true;
  aurora1.layers.set(NOINK);
  root.add(aurora1);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 20, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.92, 2.15) })
  );
  moon.position.set(34, 21, -42);
  moon.userData.noInk = true;
  moon.layers.set(NOINK);
  root.add(moon);

  // Snowy Rooftop Set with brick Chimney, glowing Lantern, & gabled snow peak
  const roofGroup = new THREE.Group();
  roofGroup.position.set(14.5, 4.9, -2.2);
  const shingleSlope = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.35, 7.6),
    mat("#8a5d52", { map: roofTex.map, normalMap: roofTex.normalMap })
  );
  shingleSlope.receiveShadow = true;
  roofGroup.add(shingleSlope);

  const roofSnow = new THREE.Mesh(
    new THREE.BoxGeometry(12.1, 0.24, 7.45),
    mat("#c5d8f4", { map: snowTex.map, normalMap: snowTex.normalMap })
  );
  roofSnow.position.y = 0.22;
  roofSnow.receiveShadow = true;
  roofGroup.add(roofSnow);

  // Level architectural snow-capped gable ridge behind rooftop Terrace + extra skyline pines
  const gable = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 1.35, 1.8),
    mat("#b8cde8", { map: snowTex.map })
  );
  gable.position.set(0, 0.72, -3.95);
  roofGroup.add(gable);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.3, 1.35), mat("#ffffff", { map: brickHDTex }));
  chimney.position.set(-1.95, 1.25, -2.35);
  chimney.castShadow = true;
  roofGroup.add(chimney);

  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 1.56), mat("#dce6f7"));
  chimneyCap.position.set(-1.95, 2.45, -2.35);
  roofGroup.add(chimneyCap);

  // Soft rising chimney smoke puffs
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.24 + i * 0.11, 10, 8),
      new THREE.MeshBasicMaterial({ color: "#b6c7e2", transparent: true, opacity: 0.42 - i * 0.1 })
    );
    puff.position.set(-1.95 + i * 0.28, 2.95 + i * 0.48, -2.35);
    puff.userData.noInk = true;
    puff.layers.set(NOINK);
    roofGroup.add(puff);
  }

  const roofLantern = placeModel(assets, "wooden_lantern_01", { targetHeight: 0.65, pos: [-1.15, 0.34, 1.15] });
  roofGroup.add(roofLantern);
  root.add(roofGroup);

  const sleighGroup = buildSleigh(tableTex.map);
  sleighGroup.position.set(13.65, 5.25, -2.25);
  root.add(sleighGroup);

  const carrotProp = buildCarrotMesh();
  carrotProp.position.set(15.22, 5.90, -0.80);
  carrotProp.rotation.z = -1.15;
  root.add(carrotProp);

  // North Pole Candy-Cane Workshop (x = 58)
  const northPoleGroup = new THREE.Group();
  northPoleGroup.position.set(58.0, 0, 0);

  const plaza = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 16), mat("#e6efff", { map: snowTex.map }));
  plaza.position.set(0, -0.15, 0);
  plaza.receiveShadow = true;
  northPoleGroup.add(plaza);

  // Twin Candy-Cane Pillars cleanly flanking doorway INSIDE portrait framing (local x=-2.35 & +0.35)!
  const candyMat = mat("#ffffff", { map: candyTex, shininess: 65 });
  for (const px of [-2.35, 0.35]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 3.6, 14), candyMat);
    post.position.set(px, 1.8, 3.48);
    post.castShadow = true;
    northPoleGroup.add(post);
    const crook = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.18, 10, 14, Math.PI), candyMat);
    crook.position.set(px + (px < -1 ? 0.30 : -0.30), 3.6, 3.48);
    crook.rotation.y = px < -1 ? 0 : Math.PI;
    northPoleGroup.add(crook);
  }

  const wsFloor = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 9.2), mat("#ffffff", { map: oakFloorTex }));
  wsFloor.position.set(0, 0.04, -0.4);
  wsFloor.receiveShadow = true;
  northPoleGroup.add(wsFloor);

  const wsBack = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.2, 0.35), mat("#ffffff", { map: brickHDTex }));
  wsBack.position.set(0, 2.6, -4.6);
  wsBack.receiveShadow = true;
  northPoleGroup.add(wsBack);

  const pineWallMat = mat("#8f6246", { map: pineWoodTex.map });
  const wsFrontRight = new THREE.Mesh(new THREE.BoxGeometry(6.6, 5.0, 0.32), pineWallMat);
  wsFrontRight.position.set(3.2, 2.5, 3.2);
  const wsFrontLeft = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.0, 0.32), pineWallMat);
  wsFrontLeft.position.set(-4.3, 2.5, 3.2);
  const wsFrontHeader = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 0.32), pineWallMat);
  wsFrontHeader.position.set(-1.0, 3.95, 3.2);
  northPoleGroup.add(wsFrontRight, wsFrontLeft, wsFrontHeader);

  const doorMat = mat("#8a5438", { map: pineWoodTex.map });
  const trimGold = mat("#f3c34e", { shininess: 75 });

  const doorL = new THREE.Group();
  doorL.position.set(-2.22, 0, 3.2);
  const dPaneL = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.88, 0.14), doorMat);
  dPaneL.position.set(0.62, 1.44, 0);
  dPaneL.castShadow = true;
  const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), trimGold);
  knobL.position.set(1.06, 1.32, 0.12);
  doorL.add(dPaneL, knobL);
  northPoleGroup.add(doorL);

  const doorR = new THREE.Group();
  doorR.position.set(0.22, 0, 3.2);
  const dPaneR = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.88, 0.14), doorMat);
  dPaneR.position.set(-0.62, 1.44, 0);
  dPaneR.castShadow = true;
  const knobR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), trimGold);
  knobR.position.set(-1.06, 1.32, 0.12);
  doorR.add(dPaneR, knobR);
  northPoleGroup.add(doorR);

  const padlockGroup = new THREE.Group();
  padlockGroup.position.set(-1.0, 1.38, 3.44);
  padlockGroup.scale.setScalar(1.0);
  const padlockShackle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 10, 18, Math.PI), mat("#b8c2d0", { shininess: 85 }));
  padlockShackle.position.y = 0.16;
  padlockGroup.add(padlockShackle);
  const lockBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.36, 0.14),
    mat("#cf962a", { shininess: 65, specular: new THREE.Color("#ffdca0") })
  );
  lockBody.castShadow = true;
  const keyhole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.16), mat("#1e131a"));
  keyhole.position.y = -0.02;
  padlockGroup.add(lockBody, keyhole);
  northPoleGroup.add(padlockGroup);

  // North Pole Cottage Exterior Decoration: Snow Threshold, Festive Doorway Wreath, Coach Lamps & Warm Glow Windows!
  const stepPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.15), mat("#d8c2a6", { map: oakFloorTex }));
  stepPlinth.position.set(-1.0, 0.07, 3.72);
  stepPlinth.receiveShadow = true;
  northPoleGroup.add(stepPlinth);

  const npWreath = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.10, 10, 22), mat("#226142", { map: pineTex }));
  npWreath.position.set(-1.0, 3.32, 3.42);
  const npBow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.06), mat("#d92735"));
  npBow.position.set(-1.0, 2.92, 3.48);
  northPoleGroup.add(npWreath, npBow);

  for (const lx of [-2.35, 0.35]) {
    const lanternHousing = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.28, 0.18), mat("#2b1c28"));
    lanternHousing.position.set(lx, 1.95, 3.42);
    const lanternGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.55, 0.65) })
    );
    lanternGlow.position.set(lx, 1.95, 3.44);
    lanternGlow.userData.noInk = true;
    lanternGlow.layers.set(NOINK);
    northPoleGroup.add(lanternHousing, lanternGlow);
  }

  for (const wx of [-3.85, 2.15]) {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.08), mat("#f5ede0"));
    wFrame.position.set(wx, 1.65, 3.36);
    const wGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.98, 0.09),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.25, 0.55) })
    );
    wGlow.position.set(wx, 1.65, 3.37);
    wGlow.userData.noInk = true;
    wGlow.layers.set(NOINK);
    northPoleGroup.add(wFrame, wGlow);
  }

  const throneSofa = placeModel(assets, "sofa_03", { targetWidth: 2.25, pos: [0.0, 0.15, -1.72], rotY: 0 });
  const wsCrate1 = placeModel(assets, "wooden_crate_01", { targetHeight: 0.68, pos: [1.58, 0.15, -2.55], rotY: -0.35 });
  const wsCrate2 = placeModel(assets, "wooden_crate_01", { targetHeight: 0.62, pos: [-1.42, 0.15, -1.70], rotY: 0.28 });
  const wsCabinet = placeModel(assets, "vintage_cabinet_01", { targetHeight: 1.9, pos: [2.2, 0.15, -3.7], rotY: -0.25 });
  const wsTea = placeModel(assets, "tea_set_01", { targetHeight: 0.24, pos: [1.58, 0.83, -2.55], rotY: 0.5 });
  northPoleGroup.add(throneSofa, wsCrate1, wsCrate2, wsCabinet, wsTea);

  const wsTree = buildChristmasTree(pineTex);
  wsTree.group.position.set(-1.32, 0.15, -2.55);
  northPoleGroup.add(wsTree.group);

  for (let i = 0; i < 4; i++) {
    const g = buildGiftBox(0.44, 0.38, 0.44, i % 2 === 0 ? "#c92534" : "#226e4d", "#f7d05e");
    g.position.set(-1.35 + i * 0.92, 0.15, -2.55 + (i % 2) * 0.38);
    g.rotation.y = i * 0.6;
    northPoleGroup.add(g);
  }
  root.add(northPoleGroup);

  // Seamless Snow & Fireplace Embers
  const snowCount = 460;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3 + 0] = -8 + ((i * 73.1) % 116);
    snowPos[i * 3 + 1] = ((i * 31.7) % 16);
    snowPos[i * 3 + 2] = -18 + ((i * 41.3) % 24);
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
  const snowSystem = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: "#ffffff", size: 0.085, transparent: true, opacity: 0.85, depthWrite: false })
  );
  snowSystem.userData.noInk = true;
  snowSystem.layers.set(NOINK);
  root.add(snowSystem);

  const emberCount = 44;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    const isB = i >= emberCount / 2;
    emberPos[i * 3 + 0] = (isB ? LOOP_X : 0) - 1.68 + ((i % 7) - 3) * 0.08;
    emberPos[i * 3 + 1] = 0.4 + ((i * 0.19) % 0.9);
    emberPos[i * 3 + 2] = -1.9 + ((i % 5) - 2) * 0.04;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  const emberSystem = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({ color: "#ffbe42", size: 0.055, transparent: true, opacity: 0.9 })
  );
  emberSystem.userData.noInk = true;
  emberSystem.layers.set(NOINK);
  root.add(emberSystem);

  applyWorldShadingToTree(root);

  return {
    root,
    roomA,
    roomB,
    sleighGroup,
    carrotProp,
    doorL,
    doorR,
    padlockGroup,
    padlockShackle,
    auroraMat,
    snowSystem,
    emberSystem,
    roofGroup,
    northPoleGroup,
  };
}
