import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { twoTone } from "./shade";

export interface TexSet {
  diff?: THREE.Texture;
  nor?: THREE.Texture;
  rough?: THREE.Texture;
}

export type TexId =
  | "wood_floor"
  | "brown_planks_03"
  | "weathered_plank_siding"
  | "clay_plaster"
  | "painted_plaster_wall"
  | "rough_linen"
  | "ceramic_roof_01"
  | "asphalt_02"
  | "fine_grained_wood"
  | "grass_ground";

export type ModelId =
  | "ClassicNightstand_01"
  | "alarm_clock_01"
  | "modern_ceiling_lamp_01"
  | "desk_lamp_arm_01"
  | "hanging_picture_frame_01"
  | "baseball_bat"
  | "cardboard_box_01"
  | "hand_truck"
  | "street_lamp_01"
  | "Lantern_01"
  | "wooden_bookshelf_worn"
  | "throw_pillows_01"
  | "ArmChair_01"
  | "brass_vase_01"
  | "fern_02"
  | "covered_car"
  | "ClassicConsole_01";

export interface Scroll2amAssets {
  textures: Record<TexId, TexSet>;
  models: Record<ModelId, THREE.Group>;
}

const TEX_SPEC: Record<TexId, { d?: string; n?: string; r?: string }> = {
  wood_floor: { d: "wood_floor_diff.jpg", n: "wood_floor_nor.jpg", r: "wood_floor_rough.jpg" },
  brown_planks_03: { d: "brown_planks_03_diff.jpg", n: "brown_planks_03_nor.jpg", r: "brown_planks_03_rough.jpg" },
  weathered_plank_siding: { d: "weathered_plank_siding_diff.jpg", n: "weathered_plank_siding_nor.jpg", r: "weathered_plank_siding_rough.jpg" },
  clay_plaster: { d: "clay_plaster_diff.jpg", n: "clay_plaster_nor.jpg", r: "clay_plaster_rough.jpg" },
  painted_plaster_wall: { d: "painted_plaster_wall_diff.jpg", n: "painted_plaster_wall_nor.jpg", r: "painted_plaster_wall_rough.jpg" },
  rough_linen: { d: "rough_linen_diff.jpg", n: "rough_linen_nor.jpg", r: "rough_linen_rough.jpg" },
  ceramic_roof_01: { d: "ceramic_roof_01_diff.jpg", n: "ceramic_roof_01_nor.jpg", r: "ceramic_roof_01_rough.jpg" },
  asphalt_02: { d: "asphalt_02_diff.jpg", n: "asphalt_02_nor.jpg", r: "asphalt_02_rough.jpg" },
  fine_grained_wood: { d: "fine_grained_wood_diff.jpg", n: "fine_grained_wood_nor.jpg", r: "fine_grained_wood_rough.jpg" },
  grass_ground: { d: "grass_ground_diff.jpg", n: "grass_ground_nor.jpg", r: "grass_ground_rough.jpg" },
};

const MODEL_LIST: ModelId[] = [
  "ClassicNightstand_01",
  "alarm_clock_01",
  "modern_ceiling_lamp_01",
  "desk_lamp_arm_01",
  "hanging_picture_frame_01",
  "baseball_bat",
  "cardboard_box_01",
  "hand_truck",
  "street_lamp_01",
  "Lantern_01",
  "wooden_bookshelf_worn",
  "throw_pillows_01",
  "ArmChair_01",
  "brass_vase_01",
  "fern_02",
  "covered_car",
  "ClassicConsole_01",
];

let cachedPromise: Promise<Scroll2amAssets> | null = null;

function prepTex(t: THREE.Texture, isColor: boolean, rx = 1, ry = 1): THREE.Texture {
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export function cloneTexSet(set: TexSet, rx: number, ry: number): TexSet {
  const cloneOne = (src?: THREE.Texture) => {
    if (!src) return undefined;
    const c = src.clone();
    c.repeat.set(rx, ry);
    c.needsUpdate = true;
    return c;
  };
  return {
    diff: cloneOne(set.diff),
    nor: cloneOne(set.nor),
    rough: cloneOne(set.rough),
  };
}

export function loadScroll2amAssets(): Promise<Scroll2amAssets> {
  if (cachedPromise) return cachedPromise;
  const tl = new THREE.TextureLoader();
  const gl = new GLTFLoader();

  const loadTex = (file: string, isColor: boolean) =>
    tl.loadAsync(staticFile(`scroll2am/assets/tex/${file}`))
      .then((t) => prepTex(t, isColor))
      .catch(() => undefined);

  const texPromises = (Object.keys(TEX_SPEC) as TexId[]).map(async (id) => {
    const sp = TEX_SPEC[id];
    const [diff, nor, rough] = await Promise.all([
      sp.d ? loadTex(sp.d, true) : Promise.resolve(undefined),
      sp.n ? loadTex(sp.n, false) : Promise.resolve(undefined),
      sp.r ? loadTex(sp.r, false) : Promise.resolve(undefined),
    ]);
    return [id, { diff, nor, rough }] as const;
  });

  const modPromises = MODEL_LIST.map((id) =>
    gl.loadAsync(staticFile(`scroll2am/assets/models/${id}/${id}_1k.gltf`))
      .then((res) => [id, res.scene] as const)
      .catch(() => [id, new THREE.Group()] as const)
  );

  cachedPromise = Promise.all([Promise.all(texPromises), Promise.all(modPromises)]).then(([texEntries, modEntries]) => ({
    textures: Object.fromEntries(texEntries) as Record<TexId, TexSet>,
    models: Object.fromEntries(modEntries) as Record<ModelId, THREE.Group>,
  }));

  return cachedPromise;
}

const matCache = new WeakMap<THREE.Material, THREE.Material>();

function stylizeMat(src: THREE.Material, tint?: string, emissiveHex?: string): { mat: THREE.Material; isClearGlass: boolean } {
  const keyTint = tint ?? "";
  const keyEm = emissiveHex ?? "";
  const s = src as THREE.MeshStandardMaterial;
  const isGlass = (src.name || "").toLowerCase().includes("glass") || (s.transparent && s.opacity < 0.7);
  if (isGlass) {
    if (emissiveHex) {
      return {
        mat: new THREE.MeshBasicMaterial({
          color: new THREE.Color(emissiveHex).multiplyScalar(1.35),
          transparent: true,
          opacity: 0.88,
        }),
        isClearGlass: false,
      };
    }
    return {
      mat: new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
      }),
      isClearGlass: true,
    };
  }
  if (!keyTint && !keyEm && matCache.has(src)) return { mat: matCache.get(src)!, isClearGlass: false };

  const baseCol = s.color ? s.color.clone() : new THREE.Color("#ffffff");
  if (tint) baseCol.multiply(new THREE.Color(tint));

  const metal = s.metalness ?? 0;
  const rough = s.roughness ?? 0.65;
  const mat = twoTone(
    new THREE.MeshPhongMaterial({
      color: baseCol,
      map: s.map ?? null,
      normalMap: s.normalMap ?? null,
      normalScale: new THREE.Vector2(0.85, 0.85),
      specular: new THREE.Color(metal > 0.4 ? "#f0dcb0" : "#5a6278").multiplyScalar(1.0 - rough * 0.6),
      shininess: Math.round(12 + (1 - rough) * 65),
      side: s.side ?? THREE.FrontSide,
      alphaTest: s.alphaTest ?? 0,
    }),
    1.0
  );
  if (!keyTint && !keyEm) matCache.set(src, mat);
  return { mat, isClearGlass: false };
}

export function spawnModel(
  assets: Scroll2amAssets,
  id: ModelId,
  targetH: number,
  opts: {
    tint?: string;
    emissiveGlass?: string;
    castShadow?: boolean;
    receiveShadow?: boolean;
    rotY?: number;
  } = {}
): THREE.Group {
  const src = assets.models[id];
  const wrapper = new THREE.Group();
  if (!src || src.children.length === 0) return wrapper;

  const clone = src.clone(true);
  // fern_02 GLTF packs 4 spaced fern clumps; keep only centered fern_02_b so fronds don't sprawl 2m!
  if (id === "fern_02") {
    for (const child of [...clone.children]) {
      if (child.name && child.name !== "fern_02_b") child.parent?.remove(child);
    }
  }
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const h = Math.max(0.01, box.max.y - box.min.y);
  const s = targetH / h;
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;

  clone.traverse((node) => {
    const m = node as THREE.Mesh;
    if (!m.isMesh) return;
    let hasClear = false;
    if (Array.isArray(m.material)) {
      m.material = m.material.map((mm) => {
        const res = stylizeMat(mm, opts.tint, opts.emissiveGlass);
        if (res.isClearGlass) hasClear = true;
        return res.mat;
      });
    } else if (m.material) {
      const res = stylizeMat(m.material, opts.tint, opts.emissiveGlass);
      hasClear = res.isClearGlass;
      m.material = res.mat;
    }
    m.castShadow = hasClear ? false : (opts.castShadow ?? true);
    m.receiveShadow = hasClear ? false : (opts.receiveShadow ?? true);
  });

  // Set alarm clock hands cleanly to 2:00 using local dial-axis rotation (local +Y = world +Z)
  if (id === "alarm_clock_01") {
    const hHand = clone.getObjectByName("houd_hand");
    const mHand = clone.getObjectByName("minute_hand");
    const sHand = clone.getObjectByName("second_hand");
    if (hHand) hHand.rotateY(((158.6 - 60) * Math.PI) / 180);
    if (mHand) mHand.rotateY((-60.8 * Math.PI) / 180);
    if (sHand) sHand.visible = false;
  }

  clone.scale.setScalar(s);
  clone.position.set(-cx * s, -box.min.y * s, -cz * s);
  wrapper.add(clone);
  if (opts.rotY) wrapper.rotation.y = opts.rotY;
  return wrapper;
}
