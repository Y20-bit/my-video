import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

/** Sculpted hexagonal red-and-steel pry bar / crowbar (zero floating primitive cubes). */
export function buildCrowbar(): THREE.Group {
  const g = new THREE.Group();
  const steel = twoTone(
    new THREE.MeshPhongMaterial({
      color: "#b4c0d0",
      specular: "#f2f6ff",
      shininess: 90,
    })
  );
  const redGrip = twoTone(
    new THREE.MeshPhongMaterial({
      color: "#c92c34",
      specular: "#ff9a98",
      shininess: 55,
    })
  );

  // Curved S-profile shaft via CatmullRomCurve3
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.34, 0),
    new THREE.Vector3(0, -0.02, 0),
    new THREE.Vector3(0, 0.24, 0),
    new THREE.Vector3(0, 0.34, 0.05),
    new THREE.Vector3(0, 0.32, 0.13),
    new THREE.Vector3(0, 0.25, 0.145),
  ]);
  const shaft = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.017, 6, false), redGrip);
  shaft.castShadow = true;
  g.add(shaft);

  // Steel curved hook tip
  const hook = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.095, 6), steel);
  hook.position.set(0, 0.22, 0.148);
  hook.rotation.x = Math.PI * 0.92;
  hook.castShadow = true;
  g.add(hook);

  // Flattened steel chisel tail
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.085, 0.014), steel);
  tail.position.set(0, -0.37, 0.008);
  tail.rotation.x = -0.22;
  tail.castShadow = true;
  g.add(tail);

  return g;
}

/** Stolen bright red cartoon sneaker prop (gripped by Santa!). */
export function buildSneaker(): THREE.Group {
  const g = new THREE.Group();
  const red = twoTone(
    new THREE.MeshPhongMaterial({ color: "#e0353c", specular: "#ffaaaa", shininess: 48 })
  );
  const sole = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f2ee" }));
  const stripe = twoTone(new THREE.MeshLambertMaterial({ color: "#f8f4ec" }));

  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.12, 8, 12), red);
  upper.rotation.x = Math.PI * 0.5;
  upper.position.set(0, 0.052, 0.03);
  upper.castShadow = true;
  g.add(upper);

  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.09, 12), red);
  cuff.position.set(0, 0.095, -0.04);
  cuff.castShadow = true;
  g.add(cuff);

  const bottom = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.135, 6, 12), sole);
  bottom.scale.set(1, 0.36, 1);
  bottom.rotation.x = Math.PI * 0.5;
  bottom.position.set(0, 0.02, 0.03);
  bottom.castShadow = true;
  g.add(bottom);

  const lace = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.02, 0.06), stripe);
  lace.position.set(0, 0.10, 0.035);
  lace.rotation.x = 0.25;
  g.add(lace);

  return g;
}

/** Zero-text beveled wall house-alarm strobe box (flashing red HDR beacon!). */
export function buildAlarmBox(): { group: THREE.Group; domeMat: THREE.MeshBasicMaterial; ringGroup: THREE.Group } {
  const group = new THREE.Group();
  const housing = twoTone(
    new THREE.MeshPhongMaterial({ color: "#e6e3dc", specular: "#ffffff", shininess: 40 })
  );
  const darkTrim = twoTone(new THREE.MeshLambertMaterial({ color: "#2c2f3e" }));

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.12), housing);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Recessed keypad area (pure colored geometric tiles, ZERO digits or text!)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.02), darkTrim);
  plate.position.set(0, -0.07, 0.06);
  group.add(plate);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const btn = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.032, 0.015),
        new THREE.MeshBasicMaterial({ color: r === 0 && c === 0 ? "#48e080" : "#d8dee8" })
      );
      btn.position.set(-0.06 + c * 0.06, -0.02 - r * 0.05, 0.072);
      group.add(btn);
    }
  }

  // Flashing HDR red strobe dome
  const domeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 0.25, 0.25) });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 14), domeMat);
  dome.position.set(0, 0.12, 0.065);
  dome.userData.noInk = true;
  dome.layers.set(NOINK);
  group.add(dome);

  // Concentric 3D soundwave rings (NOINK layer)
  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, 0.12, 0.11);
  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.2, 0.35, 0.3),
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.19, 32), rMat);
    ring.userData.noInk = true;
    ring.layers.set(NOINK);
    ringGroup.add(ring);
  }
  group.add(ringGroup);

  return { group, domeMat, ringGroup };
}

/** Glowing diamond engagement ring + floating sparkle halo. */
export function buildRingSparkle(): THREE.Group {
  const g = new THREE.Group();
  const gold = new THREE.MeshPhongMaterial({
    color: "#ffd050",
    specular: "#fff6cc",
    shininess: 100,
    emissive: new THREE.Color("#b87c10"),
    emissiveIntensity: 0.5,
  });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 12, 24), gold);
  g.add(band);

  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.052, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.8, 3.2) })
  );
  diamond.position.set(0, 0.095, 0);
  diamond.userData.noInk = true;
  diamond.layers.set(NOINK);
  g.add(diamond);

  // Sparkling star rays
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.022, 0),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.8, 1.4) })
    );
    ray.scale.set(0.5, 2.2, 0.5);
    ray.position.set(Math.cos(a) * 0.17, 0.095 + Math.sin(a) * 0.17, 0);
    ray.rotation.z = a - Math.PI * 0.5;
    ray.userData.noInk = true;
    ray.layers.set(NOINK);
    g.add(ray);
  }
  return g;
}

/** Decorate a real Quaternius PineTree_1 GLB with glowing HDR Christmas bulbs, garland, and star topper. */
export function decorateChristmasTree(treeGroup: THREE.Group): THREE.Group {
  const ornaments = new THREE.Group();
  const colors = [
    new THREE.Color(2.6, 0.35, 0.35),
    new THREE.Color(2.8, 2.1, 0.45),
    new THREE.Color(0.45, 1.9, 2.8),
    new THREE.Color(2.8, 0.9, 2.0),
    new THREE.Color(2.8, 2.5, 1.6),
  ];

  // Spiral fairy lights & ornaments hugging the real pine silhouette (height ~2.65m)
  const count = 44;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1); // 0 bottom .. 1 top
    const y = 0.58 + t * 1.72;
    const r = (1 - t * 0.84) * 0.72;
    const ang = t * Math.PI * 9.5;
    const col = colors[i % colors.length];
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(i % 3 === 0 ? 0.048 : 0.032, 10, 8),
      new THREE.MeshBasicMaterial({ color: col })
    );
    bulb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    bulb.userData.noInk = true;
    bulb.layers.set(NOINK);
    ornaments.add(bulb);
  }

  // Glowing 5-point-feel star topper
  const starMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.6, 0.8) });
  const star = new THREE.Group();
  star.position.set(0, 2.58, 0);
  const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), starMat);
  const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), starMat);
  s2.rotation.z = Math.PI * 0.25;
  s1.userData.noInk = true;
  s2.userData.noInk = true;
  s1.layers.set(NOINK);
  s2.layers.set(NOINK);
  star.add(s1, s2);
  ornaments.add(star);

  treeGroup.add(ornaments);
  return ornaments;
}

/** Stylized extruded multi-part Honeymoon Jet-Sleigh (twin turbines, afterburners, luggage, hearts!). */
export function buildJetSleigh(): {
  group: THREE.Group;
  flames: THREE.Mesh[];
  hearts: THREE.Group;
} {
  const group = new THREE.Group();
  const crimson = twoTone(
    new THREE.MeshPhongMaterial({ color: "#cf2836", specular: "#ff9a96", shininess: 68 })
  );
  const gold = twoTone(
    new THREE.MeshPhongMaterial({ color: "#e8bc48", specular: "#fff6cc", shininess: 85 })
  );
  const velvet = twoTone(new THREE.MeshLambertMaterial({ color: "#681d2c" }));
  const steel = twoTone(
    new THREE.MeshPhongMaterial({ color: "#9da8bc", specular: "#f2f6ff", shininess: 95 })
  );

  // Sculpted side hull profile extruded for authentic curved sleigh silhouette
  const shape = new THREE.Shape();
  shape.moveTo(-1.15, 0.35);
  shape.lineTo(0.85, 0.35);
  shape.quadraticCurveTo(1.25, 0.42, 1.38, 0.92);
  shape.quadraticCurveTo(1.42, 1.08, 1.24, 1.06);
  shape.quadraticCurveTo(1.08, 0.85, 0.72, 0.82);
  shape.lineTo(-0.35, 0.82);
  shape.quadraticCurveTo(-0.75, 1.05, -0.95, 1.38);
  shape.quadraticCurveTo(-1.22, 1.48, -1.25, 1.15);
  shape.lineTo(-1.15, 0.35);

  const sideGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
  const leftSide = new THREE.Mesh(sideGeo, crimson);
  leftSide.position.set(0, 0, -0.78);
  leftSide.castShadow = true;
  const rightSide = new THREE.Mesh(sideGeo, crimson);
  rightSide.position.set(0, 0, 0.64);
  rightSide.castShadow = true;
  group.add(leftSide, rightSide);

  // Floor & front cowl & back panel
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 1.48), crimson);
  floor.position.set(-0.08, 0.40, 0);
  floor.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 1.48), crimson);
  back.position.set(-1.05, 0.85, 0);
  back.rotation.z = 0.25;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 1.48), crimson);
  nose.position.set(1.05, 0.66, 0);
  nose.rotation.z = -0.35;
  group.add(floor, back, nose);

  // Plush bench seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 1.32), velvet);
  seat.position.set(-0.22, 0.58, 0);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.58, 1.32), velvet);
  backrest.position.set(-0.68, 0.90, 0);
  backrest.rotation.z = 0.2;
  group.add(seat, backrest);

  // Curved brass runners (skis)
  for (const sz of [-0.62, 0.62]) {
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 0.08, sz),
      new THREE.Vector3(0.95, 0.08, sz),
      new THREE.Vector3(1.42, 0.28, sz),
      new THREE.Vector3(1.56, 0.58, sz),
    ]);
    const runner = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 22, 0.048, 8, false), gold);
    runner.castShadow = true;
    group.add(runner);
    for (const sx of [-0.72, 0.62]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 8), gold);
      strut.position.set(sx, 0.24, sz);
      group.add(strut);
    }
  }

  // Twin turbo jet-booster pods strapped to sides!
  const flames: THREE.Mesh[] = [];
  for (const sz of [-0.94, 0.94]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.25, 16), steel);
    pod.rotation.z = Math.PI * 0.5;
    pod.position.set(-0.42, 0.68, sz);
    pod.castShadow = true;
    group.add(pod);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 16), gold);
    nozzle.rotation.z = Math.PI * 0.5;
    nozzle.position.set(-1.08, 0.68, sz);
    group.add(nozzle);

    const flameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.8, 1.45, 0.25),
      transparent: true,
      opacity: 0.94,
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.85, 16), flameMat);
    flame.rotation.z = Math.PI * 0.5; // base at nozzle (+X), sharp tip blasting backward (-X)!
    flame.position.set(-2.02, 0.68, sz);
    flame.userData.noInk = true;
    flame.layers.set(NOINK);
    group.add(flame);
    flames.push(flame);

    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 1.05, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 3.8, 1.4) })
    );
    innerFlame.rotation.z = Math.PI * 0.5;
    innerFlame.position.set(-1.62, 0.68, sz);
    innerFlame.userData.noInk = true;
    innerFlame.layers.set(NOINK);
    group.add(innerFlame);
  }

  // Honeymoon suitcases stacked on back rack
  const bag1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.62), twoTone(new THREE.MeshLambertMaterial({ color: "#b87a3c" })));
  bag1.position.set(-1.0, 1.24, -0.22);
  bag1.rotation.y = 0.14;
  const bag2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.52), twoTone(new THREE.MeshLambertMaterial({ color: "#d65e88" })));
  bag2.position.set(-1.02, 1.50, 0.18);
  bag2.rotation.y = -0.18;
  group.add(bag1, bag2);

  // Trailing floating 3D glowing hearts (NOINK)
  const hearts = new THREE.Group();
  const hShape = new THREE.Shape();
  hShape.moveTo(0, -0.12);
  hShape.bezierCurveTo(0.18, 0.04, 0.20, 0.24, 0, 0.12);
  hShape.bezierCurveTo(-0.20, 0.24, -0.18, 0.04, 0, -0.12);
  const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.04, bevelEnabled: false });
  const hMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 0.45, 0.95) });
  for (let i = 0; i < 6; i++) {
    const h = new THREE.Mesh(hGeo, hMat);
    h.userData.noInk = true;
    h.layers.set(NOINK);
    hearts.add(h);
  }
  group.add(hearts);

  return { group, flames, hearts };
}

/** Animated 3D wall power cord & plug that pops out of the socket on "unplugged"! */
export function buildPowerCord(): {
  cordGroup: THREE.Group;
  outletPos: THREE.Vector3;
  plug: THREE.Mesh;
  sparks: THREE.Group;
} {
  const cordGroup = new THREE.Group();
  const outletMat = twoTone(new THREE.MeshLambertMaterial({ color: "#f0ece2" }));
  const slotMat = new THREE.MeshBasicMaterial({ color: "#1c1e26" });

  // Recessed socket plate on back wall behind TV
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.28, 0.03), outletMat);
  plate.position.set(-2.55, 0.45, -3.95);
  cordGroup.add(plate);
  for (const dy of [-0.05, 0.05]) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.035), slotMat);
    slot.position.set(-2.55, 0.45 + dy, -3.94);
    cordGroup.add(slot);
  }

  const plugMat = twoTone(new THREE.MeshPhongMaterial({ color: "#222430", specular: "#8890a8", shininess: 60 }));
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.12), plugMat);
  plug.castShadow = true;
  cordGroup.add(plug);

  // Electric spark burst (HDR yellow-cyan)
  const sparks = new THREE.Group();
  sparks.position.set(-2.55, 0.45, -3.86);
  sparks.visible = false;
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.045, 0),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? new THREE.Color(4.0, 3.6, 1.0) : new THREE.Color(1.0, 3.2, 4.2),
      })
    );
    s.userData.noInk = true;
    s.layers.set(NOINK);
    sparks.add(s);
  }
  cordGroup.add(sparks);

  return { cordGroup, outletPos: new THREE.Vector3(-2.55, 0.45, -3.88), plug, sparks };
}
