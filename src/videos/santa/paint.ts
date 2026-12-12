import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function rng(seed: number) {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeTex(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, r: () => number) => void,
  repX = 1,
  repY = 1
): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/** HD oak floorboards matching templates/bridge/paint.ts planksHD (warm grain, seams, beveled highlights, nails). */
export function makeOakFloorHD(): THREE.CanvasTexture {
  return makeTex("oakFloorHD", 1024, 1024, (g, r) => {
    const S = 1024;
    const B = 128;
    const fills = ["#b97d4d", "#ae7344", "#c48856", "#a86d3f", "#b67b4b"];
    for (let i = 0; i < 8; i++) {
      const y = i * B;
      g.fillStyle = fills[i % fills.length];
      g.fillRect(0, y, S, B);
      g.strokeStyle = "rgba(85,42,14,0.28)";
      g.lineWidth = 2;
      for (let k = 0; k < 7; k++) {
        const gy = y + 12 + r() * (B - 24);
        g.beginPath();
        g.moveTo(0, gy);
        g.bezierCurveTo(320, gy + (r() - 0.5) * 8, 680, gy - (r() - 0.5) * 8, S, gy);
        g.stroke();
      }
      // Sunlit edge bevel + shadow groove
      g.fillStyle = "rgba(255,235,198,0.25)";
      g.fillRect(0, y + 4, S, 3);
      g.fillStyle = "#3b1b0a";
      g.fillRect(0, y, S, 4);
      const jx = 180 + Math.floor(r() * 680);
      g.fillRect(jx, y, 3, B);
      for (const nx of [jx - 16, jx + 18]) {
        for (const ny of [y + 28, y + B - 28]) {
          g.beginPath();
          g.arc(nx, ny, 3, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  }, 3.5, 3.5);
}

/** Upper striped sage wallpaper only (clean match above/below windows without repeating chair rail!). */
export function makeUpperWallHD(): THREE.CanvasTexture {
  return makeTex("upperWallHD", 256, 256, (g) => {
    g.fillStyle = "#3e6452";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#4d7863";
    for (let x = 0; x < 256; x += 64) {
      g.fillRect(x, 0, 28, 256);
    }
    g.fillStyle = "rgba(246, 212, 130, 0.16)";
    for (let x = 0; x < 256; x += 64) {
      g.fillRect(x + 28, 0, 4, 256);
    }
  }, 2, 1);
}

/** Festive sage-and-cream striped wallpaper + dark walnut wood wainscoting base! */
export function makeFestiveWallHD(): THREE.CanvasTexture {
  return makeTex("festiveWallHD", 512, 512, (g) => {
    // Upper sage-green & warm gold stripe wallpaper (y 0..360)
    g.fillStyle = "#3e6452";
    g.fillRect(0, 0, 512, 368);
    g.fillStyle = "#4d7863";
    for (let x = 0; x < 512; x += 64) {
      g.fillRect(x, 0, 28, 368);
    }
    g.fillStyle = "rgba(246, 212, 130, 0.16)";
    for (let x = 0; x < 512; x += 64) {
      g.fillRect(x + 28, 0, 4, 368);
    }
    // Crisp cream chair rail molding
    g.fillStyle = "#f2e6cf";
    g.fillRect(0, 356, 512, 18);
    g.fillStyle = "rgba(70,40,25,0.35)";
    g.fillRect(0, 372, 512, 4);

    // Lower walnut wood wainscoting (y 374..512)
    g.fillStyle = "#6c422c";
    g.fillRect(0, 374, 512, 138);
    for (let x = 0; x < 512; x += 128) {
      g.strokeStyle = "#47291a";
      g.lineWidth = 4;
      g.strokeRect(x + 10, 386, 108, 114);
      g.strokeStyle = "#916144";
      g.lineWidth = 2;
      g.strokeRect(x + 15, 391, 98, 104);
    }
  }, 3, 1);
}

/** Hand-painted brick with warm per-brick value jitter & bright cream mortar (matching textures.md). */
export function makeBrickHD(): THREE.CanvasTexture {
  return makeTex("brickHD", 512, 512, (g, r) => {
    g.fillStyle = "#e8d6b8";
    g.fillRect(0, 0, 512, 512);
    const cols = ["#c3593c", "#b54f34", "#cd6542", "#aa4932", "#d47147"];
    for (let row = 0; row < 16; row++) {
      for (let i = 0; i < 8; i++) {
        const x = i * 64 + (row % 2) * 32 + 2;
        const y = row * 32 + 2;
        const c = cols[Math.floor(r() * cols.length)];
        for (const ox of [0, -512]) {
          g.fillStyle = c;
          g.fillRect(x + ox, y, 59, 27);
          g.fillStyle = "rgba(255,235,210,0.18)";
          g.fillRect(x + ox + 2, y, 55, 3);
          g.fillStyle = "rgba(65,25,18,0.18)";
          g.fillRect(x + ox + 2, y + 24, 55, 3);
        }
      }
    }
  }, 2, 2.2);
}

/** Painted snowy mountain-cabin art texture for living room wall frames (zero text). */
export function makeWinterPaintingTexture(): THREE.CanvasTexture {
  return makeTex("winterPainting", 256, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#1d386e");
    g.addColorStop(0.65, "#4d78ba");
    g.addColorStop(1, "#e8f2ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#f2f7ff";
    ctx.beginPath();
    ctx.moveTo(0, 175);
    ctx.quadraticCurveTo(95, 145, 256, 170);
    ctx.lineTo(256, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#194534";
    for (const [px, py, ph] of [[42, 175, 58], [76, 180, 44], [205, 174, 62], [232, 182, 40]]) {
      ctx.beginPath();
      ctx.moveTo(px, py - ph);
      ctx.lineTo(px - ph * 0.35, py);
      ctx.lineTo(px + ph * 0.35, py);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#75432e";
    ctx.fillRect(112, 150, 46, 32);
    ctx.fillStyle = "#ffd66b";
    ctx.fillRect(126, 160, 14, 14);
    ctx.fillStyle = "#f4f8ff";
    ctx.beginPath();
    ctx.moveTo(106, 150);
    ctx.lineTo(135, 128);
    ctx.lineTo(164, 150);
    ctx.closePath();
    ctx.fill();
  });
}

/** Rich woven Persian-style holiday area rug (zero text/digits). */
export function makeRugTexture(): THREE.CanvasTexture {
  return makeTex("rugTex", 512, 512, (ctx) => {
    ctx.fillStyle = "#982732";
    ctx.fillRect(0, 0, 512, 512);
    const borders = [
      { pad: 14, col: "#e6b85c", w: 10 },
      { pad: 30, col: "#225c47", w: 20 },
      { pad: 56, col: "#f7e7c1", w: 6 },
      { pad: 68, col: "#6e1b24", w: 14 },
    ];
    for (const b of borders) {
      ctx.strokeStyle = b.col;
      ctx.lineWidth = b.w;
      ctx.strokeRect(b.pad, b.pad, 512 - b.pad * 2, 512 - b.pad * 2);
    }
    ctx.save();
    ctx.translate(256, 256);
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.fillStyle = i % 2 === 0 ? "#e2b254" : "#25664f";
      ctx.beginPath();
      ctx.ellipse(0, 74, 24, 52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f5e4bc";
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a82d38";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

export function makeCandyCaneTexture(): THREE.CanvasTexture {
  return makeTex("candyCane", 256, 256, (ctx) => {
    ctx.fillStyle = "#faf6ef";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#d42430";
    for (let i = -256; i < 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 32, 0);
      ctx.lineTo(i + 288, 256);
      ctx.lineTo(i + 256, 256);
      ctx.closePath();
      ctx.fill();
    }
  });
}

export function makeGiftWrapTexture(baseCol: string, ribbonCol: string): THREE.CanvasTexture {
  return makeTex(`gift_${baseCol}_${ribbonCol}`, 256, 256, (ctx) => {
    ctx.fillStyle = baseCol;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (let y = 16; y < 256; y += 32) {
      for (let x = y % 64 === 16 ? 16 : 32; x < 256; x += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = ribbonCol;
    ctx.fillRect(108, 0, 40, 256);
    ctx.fillRect(0, 108, 256, 40);
  });
}

export function makeCookieTexture(): THREE.CanvasTexture {
  return makeTex("cookieTex", 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 130);
    g.addColorStop(0, "#ebaf65");
    g.addColorStop(0.7, "#cf8a3d");
    g.addColorStop(1, "#a25f26");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const chips = [
      [76, 82, 16], [156, 68, 14], [186, 134, 17],
      [118, 136, 15], [70, 168, 14], [148, 188, 16],
    ];
    for (const [x, y, r] of chips) {
      ctx.fillStyle = "#3c1f14";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function makePineNeedleTexture(): THREE.CanvasTexture {
  return makeTex("pineNeedle", 256, 256, (ctx, r) => {
    ctx.fillStyle = "#1b543b";
    ctx.fillRect(0, 0, 256, 256);
    const cols = ["#256b4b", "#14422e", "#32805a", "#1f5e42"];
    for (let i = 0; i < 650; i++) {
      const x = r() * 256;
      const y = r() * 256;
      ctx.strokeStyle = cols[i % cols.length];
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * 14, y + 14);
      ctx.stroke();
    }
  }, 2, 2);
}

/** Light-cone gradient texture for glowing wall sconces & pendant lamp pools (How-Mine-Salting / short20 look!). */
export function makeLightConeTexture(): THREE.CanvasTexture {
  return makeTex("lightConeTex", 128, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255, 228, 155, 0.42)");
    g.addColorStop(0.5, "rgba(255, 212, 130, 0.16)");
    g.addColorStop(1, "rgba(255, 200, 110, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
  });
}

/** Soft multiply contact shadow disc right beneath feet (`blobMaterial`, matching toon.ts fxContact). */
export function makeContactShadowTexture(): THREE.CanvasTexture {
  return makeTex("contactBlob", 128, 128, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 62);
    gr.addColorStop(0, "#38344c");
    gr.addColorStop(0.35, "#494460");
    gr.addColorStop(0.68, "#a6a2b8");
    gr.addColorStop(1, "#ffffff");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
}

export function makeAuroraMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uPhase: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
varying vec2 vUv;
uniform float uPhase;
void main() {
  vUv = uv;
  vec3 p = position;
  p.z += sin(p.x * 0.18 + uPhase * 6.2831853) * 1.4;
  p.y += cos(p.x * 0.25 - uPhase * 6.2831853) * 0.55;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: `
varying vec2 vUv;
uniform float uPhase;
void main() {
  float wave1 = sin(vUv.x * 16.0 + uPhase * 6.2831853 * 2.0) * 0.5 + 0.5;
  float wave2 = sin(vUv.x * 29.0 - uPhase * 6.2831853 * 3.0) * 0.5 + 0.5;
  float curtain = smoothstep(0.05, 0.35, vUv.y) * (1.0 - smoothstep(0.45, 0.95, vUv.y));
  float xFade = smoothstep(0.05, 0.25, vUv.x) * (1.0 - smoothstep(0.75, 0.95, vUv.x));
  vec3 em = mix(vec3(0.14, 0.68, 0.45), vec3(0.28, 0.42, 0.85), vUv.y * 0.8 + wave2 * 0.3);
  float alpha = curtain * xFade * (0.24 + 0.36 * wave1 * wave2);
  gl_FragColor = vec4(em * 0.85, alpha);
}`,
  });
}
