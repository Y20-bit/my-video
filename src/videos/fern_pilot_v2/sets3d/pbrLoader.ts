import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";

/**
 * Remotion-safe cached PBR texture loader using delayRender() / continueRender().
 * Ensures real disk PBR textures (`clay_plaster`, `concrete_real.jpg`) are 100%
 * decoded BEFORE headless Chromium (`--gl=swangle`) captures frame 0.
 * Zero async PMREMGenerator, zero HDRIs, zero flaky race blanks.
 */

export interface LoadedPbrTextures {
  clayDiff: THREE.Texture | null;
  clayNor: THREE.Texture | null;
  clayRough: THREE.Texture | null;
  concreteMap: THREE.Texture | null;
  ready: boolean;
}

const rawCache = new Map<string, Promise<THREE.Texture>>();

function loadCachedTexture(relPath: string, srgb: boolean): Promise<THREE.Texture> {
  const key = `${relPath}|${srgb ? "srgb" : "lin"}`;
  const existing = rawCache.get(key);
  if (existing) return existing;

  const p = new Promise<THREE.Texture>((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      staticFile(relPath),
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      (err) => reject(err),
    );
  });
  rawCache.set(key, p);
  return p;
}

function cloneWithRepeat(tex: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const c = tex.clone();
  c.wrapS = THREE.RepeatWrapping;
  c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.colorSpace = tex.colorSpace;
  c.needsUpdate = true;
  return c;
}

export function useFernV2PbrTextures(
  concreteRepeat: [number, number] = [2, 2],
  clayRepeat: [number, number] = [2, 2],
): LoadedPbrTextures {
  const [state, setState] = useState<LoadedPbrTextures>({
    clayDiff: null,
    clayNor: null,
    clayRough: null,
    concreteMap: null,
    ready: false,
  });
  const [handle] = useState(() => delayRender("Loading FernV2 PBR textures"));
  const rxC = concreteRepeat[0];
  const ryC = concreteRepeat[1];
  const rxL = clayRepeat[0];
  const ryL = clayRepeat[1];

  useEffect(() => {
    let alive = true;
    const owned: THREE.Texture[] = [];
    Promise.all([
      loadCachedTexture("scroll2am/assets/tex/clay_plaster_diff.jpg", true),
      loadCachedTexture("scroll2am/assets/tex/clay_plaster_nor.jpg", false),
      loadCachedTexture("scroll2am/assets/tex/clay_plaster_rough.jpg", false),
      loadCachedTexture("suezdoc/concrete_real.jpg", true),
    ])
      .then(([cd, cn, cr, conc]) => {
        if (!alive) {
          continueRender(handle);
          return;
        }
        const clayDiff = cloneWithRepeat(cd, rxL, ryL);
        const clayNor = cloneWithRepeat(cn, rxL, ryL);
        const clayRough = cloneWithRepeat(cr, rxL, ryL);
        const concreteMap = cloneWithRepeat(conc, rxC, ryC);
        owned.push(clayDiff, clayNor, clayRough, concreteMap);
        setState({ clayDiff, clayNor, clayRough, concreteMap, ready: true });
        continueRender(handle);
      })
      .catch(() => {
        // Gracefully fall back without hanging headless Chromium
        continueRender(handle);
      });

    return () => {
      alive = false;
      for (const t of owned) t.dispose();
    };
  }, [handle, rxC, ryC, rxL, ryL]);

  return state;
}
