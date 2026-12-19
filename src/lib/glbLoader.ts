import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { continueRender, delayRender, staticFile } from "remotion";

export interface NormalizeOptions {
  /** Target real-world height in meters along Y (scaled uniformly). */
  targetHeight: number;
  /** Optional custom material adapter (e.g. stylized twoTone shader). */
  materialAdapter?: (mat: THREE.Material) => THREE.Material;
  /** Override tint color for foliage/accent recoloring. */
  tintHex?: string;
  /** Whether meshes cast and receive shadows (default true). */
  castShadow?: boolean;
  receiveShadow?: boolean;
  /** Keep meshes on layer 0 for world ink outlines (default 0). */
  layer?: number;
}

const rawCache = new Map<string, Promise<THREE.Group>>();
let sharedLoader: GLTFLoader | null = null;

function getLoader(): GLTFLoader {
  if (sharedLoader) return sharedLoader;
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
  loader.setDRACOLoader(draco);
  sharedLoader = loader;
  return loader;
}

/**
 * Load a `.glb` from `public/` via Remotion `staticFile()`, cached in memory.
 * Automatically wraps the first uncached fetch in `delayRender()` / `continueRender()`.
 */
export function loadGlbCached(publicRelPath: string): Promise<THREE.Group> {
  const cached = rawCache.get(publicRelPath);
  if (cached) return cached;

  const url = staticFile(publicRelPath);
  const handle = delayRender(`GLB load: ${publicRelPath}`);
  const promise = new Promise<THREE.Group>((resolve, reject) => {
    getLoader().load(
      url,
      (gltf) => {
        continueRender(handle);
        resolve(gltf.scene);
      },
      undefined,
      (err) => {
        console.error(`[glbLoader] Failed to load ${publicRelPath}:`, err);
        continueRender(handle);
        reject(err);
      }
    );
  });

  rawCache.set(publicRelPath, promise);
  return promise;
}

/**
 * Clone & Box3-normalize a loaded `.glb`:
 *   - Uniformly scales to `targetHeight` meters
 *   - Centers X and Z at origin
 *   - Shifts `min.y = 0` so object sits flush on floors/tables with zero floating
 *   - Wraps materials via `materialAdapter` (e.g. `twoTone`)
 *   - Enables `castShadow` + `receiveShadow` and places meshes on layer 0 for ink outlines
 */
export function normalizeGlbInstance(
  template: THREE.Group,
  opts: NormalizeOptions
): THREE.Group {
  const clone = template.clone(true);
  clone.updateMatrixWorld(true);

  const layer = opts.layer ?? 0;
  const cast = opts.castShadow ?? true;
  const recv = opts.receiveShadow ?? true;

  // Replace materials independently per clone so per-instance tints never bleed
  clone.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = cast;
    mesh.receiveShadow = recv;
    mesh.layers.set(layer);

    const adaptOne = (m: THREE.Material): THREE.Material => {
      const cloned = m.clone();
      const out = opts.materialAdapter ? opts.materialAdapter(cloned) : cloned;
      if (opts.tintHex && (out as THREE.MeshLambertMaterial).color) {
        (out as THREE.MeshLambertMaterial).color.multiply(new THREE.Color(opts.tintHex));
      }
      return out;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(adaptOne);
    } else if (mesh.material) {
      mesh.material = adaptOne(mesh.material);
    }
  });

  // Measure raw bounds
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const rawH = Math.max(size.y, 1e-4);
  const scale = opts.targetHeight / rawH;

  const wrapper = new THREE.Group();
  clone.scale.setScalar(scale);
  clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  wrapper.add(clone);
  wrapper.updateMatrixWorld(true);
  return wrapper;
}

/**
 * Batch-load a dictionary of `.glb` files from `public/` in parallel with caching.
 */
export async function loadGlbBatch<K extends string>(
  manifest: Record<K, string>
): Promise<Record<K, THREE.Group>> {
  const entries = Object.entries(manifest) as [K, string][];
  const results = await Promise.all(
    entries.map(async ([key, relPath]) => {
      const scene = await loadGlbCached(relPath);
      return [key, scene] as const;
    })
  );
  return Object.fromEntries(results) as Record<K, THREE.Group>;
}
