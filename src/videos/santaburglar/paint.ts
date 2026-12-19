import * as THREE from "three";

type R = () => number;
const rng = (seed: number): R => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const cache = new Map<string, THREE.CanvasTexture>();

function ctex(
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, r: R) => void,
  repeat = [1, 1] as [number, number]
): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, rng(key.split("").reduce((a, ch) => a * 31 + ch.charCodeAt(0), 17)));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

/** 1024px painted oak floorboards (soft dark-tint seams, sunlit lips, zero pure-black borders). */
export function planksFloorHD(repX = 3, repY = 3): THREE.CanvasTexture {
  return ctex(
    `planksFloor_${repX}_${repY}`,
    1024,
    1024,
    (g, r) => {
      const S = 1024;
      const boards = 8;
      const B = S / boards;
      const fills = ["#d4a26a", "#ca9660", "#dba972", "#c38e58", "#d09e68"];
      for (let i = 0; i < boards; i++) {
        const y = i * B;
        g.fillStyle = fills[Math.floor(r() * fills.length)];
        g.fillRect(0, y, S, B);
        // Broad warm drift blotches
        for (let k = 0; k < 4; k++) {
          const x = r() * S;
          const rad = 80 + r() * 110;
          const gr = g.createRadialGradient(x, y + B * 0.5, 4, x, y + B * 0.5, rad);
          gr.addColorStop(0, r() > 0.5 ? "rgba(255,232,195,0.16)" : "rgba(110,64,28,0.10)");
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.fillRect(0, y, S, B);
        }
        // Subtle grain lines
        for (let k = 0; k < 8; k++) {
          g.strokeStyle = k % 3 === 0 ? "rgba(255,236,204,0.14)" : "rgba(104,60,28,0.13)";
          g.lineWidth = 1.5 + r() * 1.8;
          const gy = y + 12 + r() * (B - 24);
          g.beginPath();
          g.moveTo(0, gy);
          g.bezierCurveTo(S * 0.33, gy + (r() - 0.5) * 10, S * 0.66, gy + (r() - 0.5) * 10, S, gy);
          g.stroke();
        }
        // Sunlit top lip & shaded bottom lip
        g.fillStyle = "rgba(255,236,200,0.28)";
        g.fillRect(0, y + 3, S, 3);
        g.fillStyle = "rgba(82,42,16,0.22)";
        g.fillRect(0, y + B - 8, S, 6);
        // Soft plank seam
        g.fillStyle = "#6c3a18";
        g.fillRect(0, y, S, 4);
        // One butt joint per board
        const jx = 120 + r() * (S - 240);
        g.fillStyle = "#6c3a18";
        g.fillRect(jx, y, 4, B);
        // Nails
        g.fillStyle = "#3c2416";
        for (const dy of [20, B - 22]) {
          g.beginPath();
          g.arc(jx - 12, y + dy, 3.2, 0, Math.PI * 2);
          g.arc(jx + 16, y + dy, 3.2, 0, Math.PI * 2);
          g.fill();
        }
      }
    },
    [repX, repY]
  );
}

/** 1024px cozy sage-cream striped living-room plaster wallpaper. */
export function wallpaperHD(repX = 3, repY = 1): THREE.CanvasTexture {
  return ctex(
    `wallpaper_${repX}_${repY}`,
    1024,
    1024,
    (g, r) => {
      g.fillStyle = "#e6dcc8";
      g.fillRect(0, 0, 1024, 1024);
      // Warm vertical heritage stripes
      g.fillStyle = "rgba(154, 168, 146, 0.24)";
      for (let x = 0; x < 1024; x += 64) {
        g.fillRect(x, 0, 28, 1024);
      }
      // Subtle plaster mottling
      for (let k = 0; k < 48; k++) {
        const x = r() * 1024;
        const y = r() * 1024;
        const rad = 50 + r() * 120;
        const gr = g.createRadialGradient(x, y, 2, x, y, rad);
        gr.addColorStop(0, k % 2 === 0 ? "rgba(255,248,232,0.12)" : "rgba(128,112,92,0.06)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // Wainscoting chair-rail tint at bottom 24%
      g.fillStyle = "#c8b79e";
      g.fillRect(0, 780, 1024, 244);
      g.fillStyle = "#7e6854";
      g.fillRect(0, 774, 1024, 12);
      for (let x = 24; x < 1024; x += 128) {
        g.strokeStyle = "rgba(96,76,58,0.34)";
        g.lineWidth = 4;
        g.strokeRect(x, 816, 80, 164);
      }
    },
    [repX, repY]
  );
}

/** 1024px muted brick & warm mortar texture for fireplace chimney / accents. */
export function brickHD(repX = 2, repY = 2): THREE.CanvasTexture {
  return ctex(
    `brick_${repX}_${repY}`,
    1024,
    1024,
    (g, r) => {
      g.fillStyle = "#d8cab4";
      g.fillRect(0, 0, 1024, 1024);
      const rows = 12;
      const rh = 1024 / rows;
      const bw = 128;
      const cols = ["#b85e46", "#c66c50", "#a95440", "#c27456", "#9f4c3a"];
      for (let row = 0; row < rows; row++) {
        const ox = (row % 2) * (bw * 0.5);
        for (let bx = -bw; bx < 1024 + bw; bx += bw) {
          g.fillStyle = cols[Math.floor(r() * cols.length)];
          g.fillRect(bx + ox + 4, row * rh + 4, bw - 8, rh - 8);
          g.fillStyle = "rgba(255,220,190,0.16)";
          g.fillRect(bx + ox + 4, row * rh + 4, bw - 8, 6);
          g.fillStyle = "rgba(70,30,22,0.16)";
          g.fillRect(bx + ox + 4, row * rh + rh - 12, bw - 8, 8);
        }
      }
    },
    [repX, repY]
  );
}

/** 1024px snowy winter ground with subtle blue-lavender drift shading. */
export function snowGroundHD(repX = 6, repY = 6): THREE.CanvasTexture {
  return ctex(
    `snow_${repX}_${repY}`,
    1024,
    1024,
    (g, r) => {
      g.fillStyle = "#e6eefb";
      g.fillRect(0, 0, 1024, 1024);
      for (let k = 0; k < 42; k++) {
        const x = r() * 1024;
        const y = r() * 1024;
        const rad = 70 + r() * 180;
        const gr = g.createRadialGradient(x, y, 10, x, y, rad);
        gr.addColorStop(0, k % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(150,174,228,0.22)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // Sparse crisp sparkle flecks
      g.fillStyle = "rgba(255,255,255,0.85)";
      for (let k = 0; k < 120; k++) {
        g.beginPath();
        g.arc(r() * 1024, r() * 1024, 1.5 + r() * 2.2, 0, Math.PI * 2);
        g.fill();
      }
    },
    [repX, repY]
  );
}

/** 1024px glossy wet winter road/driveway with light snow edges. */
export function wetRoadHD(): THREE.CanvasTexture {
  return ctex(
    "wetRoad",
    1024,
    1024,
    (g, r) => {
      g.fillStyle = "#2b3248";
      g.fillRect(0, 0, 1024, 1024);
      for (let k = 0; k < 36; k++) {
        const x = r() * 1024;
        const y = r() * 1024;
        const rad = 60 + r() * 140;
        const gr = g.createRadialGradient(x, y, 4, x, y, rad);
        gr.addColorStop(0, k % 3 === 0 ? "rgba(92,118,168,0.22)" : "rgba(22,26,40,0.25)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      // Snow dusted curb bands
      g.fillStyle = "rgba(220,232,252,0.55)";
      g.fillRect(0, 0, 74, 1024);
      g.fillRect(950, 0, 74, 1024);
    },
    [1, 4]
  );
}

/** Zero-text framed landscape painting for living room wall. */
export function paintingArt(): THREE.CanvasTexture {
  return ctex("winterPainting", 512, 384, (g) => {
    const sk = g.createLinearGradient(0, 0, 0, 260);
    sk.addColorStop(0, "#243b70");
    sk.addColorStop(0.6, "#5a7ec2");
    sk.addColorStop(1, "#f2c6a0");
    g.fillStyle = sk;
    g.fillRect(0, 0, 512, 384);
    // Moon
    g.fillStyle = "#fff4d6";
    g.beginPath();
    g.arc(380, 96, 36, 0, Math.PI * 2);
    g.fill();
    // Distant mountains
    g.fillStyle = "#5c6c9e";
    g.beginPath();
    g.moveTo(0, 250);
    g.lineTo(130, 140);
    g.lineTo(250, 210);
    g.lineTo(390, 128);
    g.lineTo(512, 225);
    g.lineTo(512, 384);
    g.lineTo(0, 384);
    g.closePath();
    g.fill();
    // Snowy peaks
    g.fillStyle = "#eef4fc";
    g.beginPath();
    g.moveTo(130, 140);
    g.lineTo(175, 170);
    g.lineTo(148, 176);
    g.lineTo(126, 166);
    g.lineTo(95, 170);
    g.closePath();
    g.fill();
    // Foreground snowy hill
    g.fillStyle = "#dce8fa";
    g.beginPath();
    g.moveTo(0, 265);
    g.quadraticCurveTo(220, 230, 512, 285);
    g.lineTo(512, 384);
    g.lineTo(0, 384);
    g.closePath();
    g.fill();
    // Cozy silhouettes (layered pine ovals, no raw triangles)
    g.fillStyle = "#2b4d42";
    for (const [px, py, sc] of [[86, 268, 1.0], [128, 276, 0.78], [430, 282, 0.92]]) {
      g.fillRect(px - 4 * sc, py, 8 * sc, 24 * sc);
      g.beginPath();
      g.ellipse(px, py - 8 * sc, 22 * sc, 18 * sc, 0, 0, Math.PI * 2);
      g.ellipse(px, py - 24 * sc, 17 * sc, 14 * sc, 0, 0, Math.PI * 2);
      g.ellipse(px, py - 38 * sc, 11 * sc, 10 * sc, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
}

/** Colorful zero-text holiday wrapping paper. */
export function giftWrap(id: string, bg: string, ribbon: string): THREE.CanvasTexture {
  return ctex(`gift_${id}`, 256, 256, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(255,255,255,0.16)";
    for (let x = 0; x < 256; x += 32) {
      for (let y = 0; y < 256; y += 32) {
        g.beginPath();
        g.arc(x + 16, y + 16, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = ribbon;
    g.fillRect(108, 0, 40, 256);
    g.fillRect(0, 108, 256, 40);
  });
}

/** Three-tone painted cloud sprite matching textures.md (lit crown, mid, lavender underside). */
export function cloudHD(seed = 1): THREE.CanvasTexture {
  return ctex(`cloud_${seed}`, 512, 256, (g, r) => {
    g.clearRect(0, 0, 512, 256);
    const lobes: [number, number, number][] = [];
    const n = 6 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * 2 - 1;
      const rad = 42 + (1 - t * t) * 46 + r() * 14;
      lobes.push([256 + t * 145, 162 - (1 - t * t) * 28 + (r() - 0.5) * 14, rad]);
    }
    const drawLayer = (dx: number, dy: number, s: number, col: string) => {
      g.fillStyle = col;
      for (const [x, y, rad] of lobes) {
        g.beginPath();
        g.arc(x + dx, y + dy, rad * s, 0, Math.PI * 2);
        g.fill();
      }
    };
    drawLayer(0, 12, 0.98, "#94a2d4"); // Night-lavender underside
    drawLayer(-6, -2, 0.92, "#cfd9f4"); // Mid tone
    drawLayer(-12, -16, 0.78, "#f7f3f0"); // Moonlit crown
    // Soft flat bottom mask
    g.globalCompositeOperation = "destination-in";
    const m = g.createLinearGradient(0, 180, 0, 224);
    m.addColorStop(0, "rgba(0,0,0,1)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = "rgba(0,0,0,1)";
    g.fillRect(0, 0, 512, 180);
    g.fillStyle = m;
    g.fillRect(0, 180, 512, 44);
    g.globalCompositeOperation = "source-over";
  });
}

/** Cozy rich burgundy-navy-gold woven rug texture (lets Santa's crimson coat & red sneakers pop!). */
export function rugHD(): THREE.CanvasTexture {
  return ctex("rugHD_v2", 512, 512, (g) => {
    g.fillStyle = "#4d2536";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#d8bc82";
    g.lineWidth = 18;
    g.strokeRect(24, 24, 464, 464);
    g.strokeStyle = "#264656";
    g.lineWidth = 14;
    g.strokeRect(54, 54, 404, 404);
    g.fillStyle = "#3e1d2c";
    g.fillRect(78, 78, 356, 356);
    g.strokeStyle = "rgba(218,190,132,0.22)";
    g.lineWidth = 4;
    for (let i = -512; i < 1024; i += 64) {
      g.beginPath();
      g.moveTo(i, 78);
      g.lineTo(i + 356, 434);
      g.stroke();
      g.beginPath();
      g.moveTo(i + 356, 78);
      g.lineTo(i, 434);
      g.stroke();
    }
  });
}
