import * as THREE from "three";
import { loadGlbBatch, normalizeGlbInstance, NormalizeOptions } from "../../lib/glbLoader";
import { stylizeMaterial } from "./shade";

export const GLB_MANIFEST = {
  tv: "models/santaburglar/televisionModern.glb",
  tvStand: "models/santaburglar/cabinetTelevision.glb",
  sofa: "models/santaburglar/loungeSofa.glb",
  armchair: "models/santaburglar/loungeChairRelax.glb",
  coffeeTable: "models/santaburglar/tableCoffee.glb",
  bookcase: "models/santaburglar/bookcaseOpen.glb",
  books: "models/santaburglar/books.glb",
  lampFloor: "models/santaburglar/lampRoundFloor.glb",
  lampTable: "models/santaburglar/lampRoundTable.glb",
  lampWall: "models/santaburglar/lampWall.glb",
  rug: "models/santaburglar/rugRectangle.glb",
  sideTable: "models/santaburglar/sideTableDrawers.glb",
  stairs: "models/santaburglar/stairsOpen.glb",
  doorway: "models/santaburglar/doorwayFront.glb",
  chimney: "models/santaburglar/chimney_detailed.glb",
  giftBox: "models/santaburglar/cardboardBoxClosed.glb",
  fireplace: "models/santaburglar/Fireplace.glb",
  curtains: "models/santaburglar/Curtains_Double.glb",
  chandelier: "models/santaburglar/Light_Chandelier.glb",
  doorPanel: "models/santaburglar/Door_1.glb",
  windowLarge: "models/santaburglar/Window_Large1.glb",
  streetlight: "models/santaburglar/Streetlight_Single.glb",
  pineTree: "models/santaburglar/PineTree_1.glb",
  pineSnow1: "models/santaburglar/PineTree_Snow_1.glb",
  pineSnow2: "models/santaburglar/PineTree_Snow_2.glb",
  birchSnow: "models/santaburglar/BirchTree_Snow_1.glb",
  bushSnow: "models/santaburglar/Bush_Snow_1.glb",
  house1: "models/santaburglar/House1.glb",
  house2: "models/santaburglar/House2.glb",
} as const;

export type AssetKey = keyof typeof GLB_MANIFEST;
export type GlbLibrary = Record<AssetKey, THREE.Group>;

export function loadSantaBurglarAssets(): Promise<GlbLibrary> {
  return loadGlbBatch(GLB_MANIFEST);
}

/** Place a normalized, twoTone-shaded CC0 GLB model flush on Y=0. */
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
