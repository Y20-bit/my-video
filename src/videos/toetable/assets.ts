import * as THREE from "three";
import { loadGlbBatch, normalizeGlbInstance, NormalizeOptions } from "../../lib/glbLoader";
import { stylizeMaterial } from "./shade";

export const GLB_MANIFEST = {
  // Living Room Hero & Furniture
  coffeeTable: "models/toetable/tableCoffee.glb",
  sofa: "models/toetable/loungeSofa.glb",
  armchair: "models/toetable/loungeChairRelax.glb",
  rug: "models/toetable/rugRectangle.glb",
  sideTable: "models/toetable/sideTableDrawers.glb",
  bookcase: "models/toetable/bookcaseOpen.glb",
  books: "models/toetable/books.glb",
  tv: "models/toetable/televisionModern.glb",
  tvStand: "models/toetable/cabinetTelevision.glb",
  fireplace: "models/toetable/Fireplace.glb",
  curtains: "models/toetable/Curtains_Double.glb",
  windowLarge: "models/toetable/Window_Large1.glb",
  doorway: "models/toetable/doorwayFront.glb",
  doorPanel: "models/toetable/Door_1.glb",
  chandelier: "models/toetable/Light_Chandelier.glb",
  lampFloor: "models/toetable/lampRoundFloor.glb",
  lampTable: "models/toetable/lampRoundTable.glb",
  lampWall: "models/toetable/lampWall.glb",
  houseplant1: "models/toetable/Houseplant_1.glb",
  houseplant3: "models/toetable/Houseplant_3.glb",
  // Suburban Block & Non-Snow Rounded Foliage (ZERO cone trees!)
  house1: "models/toetable/House1.glb",
  house2: "models/toetable/House2.glb",
  neighborGable: "models/toetable/Neighbor_Gable.glb",
  neighborCottage: "models/toetable/Neighbor_Cottage.glb",
  chimney: "models/toetable/chimney_detailed.glb",
  streetlight: "models/toetable/Streetlight_Single.glb",
  tree1: "models/toetable/CommonTree_1.glb",
  tree2: "models/toetable/CommonTree_2.glb",
  birch1: "models/toetable/BirchTree_1.glb",
  bush1: "models/toetable/Bush_1.glb",
  bush2: "models/toetable/Bush_2.glb",
} as const;

export type AssetKey = keyof typeof GLB_MANIFEST;
export type GlbLibrary = Record<AssetKey, THREE.Group>;

export function loadToeTableAssets(): Promise<GlbLibrary> {
  return loadGlbBatch(GLB_MANIFEST);
}

/** Place a Box3-normalized, twoTone-shaded CC0 GLB flush on Y=0 (layer 0 for crisp world ink). */
export function spawnGlb(
  lib: GlbLibrary,
  key: AssetKey,
  targetHeight: number,
  extra?: Partial<Omit<NormalizeOptions, "targetHeight">>
): THREE.Group {
  return normalizeGlbInstance(lib[key], {
    targetHeight,
    materialAdapter: stylizeMaterial,
    castShadow: true,
    receiveShadow: true,
    layer: 0,
    ...extra,
  });
}
