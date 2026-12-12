import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { twoTone } from "./shade";

export type SantaModelId =
  | "sofa_02"
  | "sofa_03"
  | "CoffeeTable_01"
  | "Shelf_01"
  | "book_encyclopedia_set_01"
  | "carved_wooden_plate"
  | "tea_set_01"
  | "wooden_lantern_01"
  | "wooden_crate_01"
  | "vintage_cabinet_01"
  | "ArmChair_01"
  | "ClassicConsole_01"
  | "hanging_picture_frame_01"
  | "wooden_bookshelf_worn"
  | "throw_pillows_01"
  | "modern_ceiling_lamp_01"
  | "brass_vase_01"
  | "desk_lamp_arm_01";

export type SantaTexId =
  | "snow_02"
  | "brick_wall_001"
  | "stained_pine"
  | "wood_table_001"
  | "bark_brown_01"
  | "wood_floor"
  | "painted_plaster_wall"
  | "ceramic_roof_01";

export interface TexSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

const SANTA_MODELS = new Set<SantaModelId>([
  "sofa_02",
  "sofa_03",
  "CoffeeTable_01",
  "Shelf_01",
  "book_encyclopedia_set_01",
  "carved_wooden_plate",
  "tea_set_01",
  "wooden_lantern_01",
  "wooden_crate_01",
  "vintage_cabinet_01",
]);

const SANTA_TEXS = new Set<SantaTexId>([
  "snow_02",
  "brick_wall_001",
  "stained_pine",
  "wood_table_001",
  "bark_brown_01",
]);

function modelUrl(id: SantaModelId): string {
  const root = SANTA_MODELS.has(id) ? "santa" : "scroll2am";
  return staticFile(`${root}/assets/models/${id}/${id}_1k.gltf`);
}

function texUrl(id: SantaTexId, kind: "diff" | "nor" | "rough"): string {
  const root = SANTA_TEXS.has(id) ? "santa" : "scroll2am";
  return staticFile(`${root}/assets/tex/${id}_${kind}.jpg`);
}

export interface LoadedAssets {
  models: Map<SantaModelId, THREE.Group>;
  textures: Map<SantaTexId, TexSet>;
}

function configureTex(t: THREE.Texture, srgb: boolean, repX = 1, repY = 1): THREE.Texture {
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

function tuneModelMaterials(group: THREE.Group, id: SantaModelId, winterArtTex: THREE.Texture): void {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const tuned = mats.map((m) => {
      const std = m as THREE.MeshStandardMaterial;
      const isPictureCanvas =
        id === "hanging_picture_frame_01" &&
        std?.name?.toLowerCase().includes("canvas");

      let col = std?.color?.clone() ?? new THREE.Color("#ffffff");
      // Lift cozy Christmas upholstery & natural woods cleanly above dark crush
      if (id === "sofa_02") col = new THREE.Color("#a8383b");
      if (id === "sofa_03") col = new THREE.Color("#ba2530");
      if (id === "ArmChair_01") col = new THREE.Color("#9e5c3a");
      if (id === "throw_pillows_01") col = new THREE.Color("#e6b95c");

      const lam = twoTone(
        new THREE.MeshPhongMaterial({
          name: std?.name || `${id}_mat`,
          color: isPictureCanvas ? new THREE.Color("#ffffff") : col,
          map: isPictureCanvas ? winterArtTex : std?.map ?? null,
          normalMap: std?.normalMap ?? null,
          normalScale: std?.normalScale?.clone() ?? new THREE.Vector2(0.85, 0.85),
          shininess: id === "brass_vase_01" || id === "wooden_lantern_01" ? 55 : 22,
          specular: id === "brass_vase_01" ? new THREE.Color("#ffdca8") : new THREE.Color("#3b302a"),
        }),
        1.0
      );
      lam.userData.shadedHook = true;
      return lam;
    });
    mesh.material = Array.isArray(mesh.material) ? tuned : tuned[0];
  });
}

export async function loadSantaAssets(
  modelIds: SantaModelId[],
  texIds: SantaTexId[],
  winterArtTex: THREE.Texture
): Promise<LoadedAssets> {
  const manager = new THREE.LoadingManager();
  const gltfLoader = new GLTFLoader(manager);
  const texLoader = new THREE.TextureLoader(manager);

  const models = new Map<SantaModelId, THREE.Group>();
  const textures = new Map<SantaTexId, TexSet>();

  const loadModel = async (id: SantaModelId) => {
    const gltf = await gltfLoader.loadAsync(modelUrl(id));
    tuneModelMaterials(gltf.scene, id, winterArtTex);
    models.set(id, gltf.scene);
  };

  const loadTex = async (id: SantaTexId) => {
    const [diff, nor, rough] = await Promise.all([
      texLoader.loadAsync(texUrl(id, "diff")),
      texLoader.loadAsync(texUrl(id, "nor")).catch(() => undefined),
      texLoader.loadAsync(texUrl(id, "rough")).catch(() => undefined),
    ]);
    configureTex(diff, true);
    if (nor) configureTex(nor, false);
    if (rough) configureTex(rough, false);
    textures.set(id, { map: diff, normalMap: nor, roughnessMap: rough });
  };

  await Promise.all([
    ...modelIds.map((id) => loadModel(id)),
    ...texIds.map((id) => loadTex(id)),
  ]);

  return { models, textures };
}

export function placeModel(
  assets: LoadedAssets,
  id: SantaModelId,
  opts: {
    targetHeight?: number;
    targetWidth?: number;
    scale?: number;
    pos?: [number, number, number];
    rotY?: number;
    noInk?: boolean;
  } = {}
): THREE.Group {
  const src = assets.models.get(id);
  if (!src) throw new Error(`Model not loaded: ${id}`);
  const clone = src.clone(true);
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  let s = opts.scale ?? 1;
  if (opts.targetHeight && size.y > 1e-4) s = opts.targetHeight / size.y;
  else if (opts.targetWidth && size.x > 1e-4) s = opts.targetWidth / size.x;

  const inner = new THREE.Group();
  inner.add(clone);
  clone.position.set(-center.x, -box.min.y, -center.z);
  inner.scale.setScalar(s);

  if (opts.noInk) {
    clone.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.userData.noInk = true;
    });
  }

  const wrap = new THREE.Group();
  wrap.add(inner);
  if (opts.pos) wrap.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
  if (opts.rotY !== undefined) wrap.rotation.y = opts.rotY;
  return wrap;
}

export function repeatedTex(
  assets: LoadedAssets,
  id: SantaTexId,
  repX: number,
  repY: number
): TexSet {
  const base = assets.textures.get(id);
  if (!base) throw new Error(`Texture not loaded: ${id}`);
  const cloneTex = (t: THREE.Texture | undefined, srgb: boolean) => {
    if (!t) return undefined;
    const c = t.clone();
    c.repeat.set(repX, repY);
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.anisotropy = 8;
    c.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    c.needsUpdate = true;
    return c;
  };
  return {
    map: cloneTex(base.map, true)!,
    normalMap: cloneTex(base.normalMap, false),
    roughnessMap: cloneTex(base.roughnessMap, false),
  };
}
