import * as THREE from "three";

function configureTex(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = rx > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = ry > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  return tex;
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 1024px painted warm walnut plank floor (soft dark-brown tinted seams, NO black box borders!). */
export function makeWoodFloorTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  const rand = seededRand(101);

  const rows = 8;
  const rh = S / rows;
  const hues = ["#8c5b34", "#98633a", "#7f512d", "#a16b40", "#865731"];
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    let x = -((r * 173) % 340);
    while (x < S) {
      const pw = 260 + Math.floor(rand() * 210);
      g.fillStyle = hues[Math.floor(rand() * hues.length)];
      g.fillRect(x, y, pw, rh);
      // Soft painted grain strokes
      g.strokeStyle = "rgba(74, 42, 18, 0.22)";
      g.lineWidth = 2.2;
      for (let gi = 0; gi < 4; gi++) {
        const gy = y + 18 + rand() * (rh - 36);
        g.beginPath();
        g.moveTo(x, gy);
        g.bezierCurveTo(x + pw * 0.35, gy + (rand() - 0.5) * 14, x + pw * 0.7, gy + (rand() - 0.5) * 14, x + pw, gy);
        g.stroke();
      }
      // Subtle top bevel highlight + soft butt-joint seam
      g.fillStyle = "rgba(255, 224, 178, 0.10)";
      g.fillRect(x, y + 2, pw, 6);
      g.fillStyle = "rgba(62, 32, 12, 0.58)";
      g.fillRect(x, y, 4, rh);
      // Small subtle peg nails
      g.fillStyle = "rgba(58, 30, 14, 0.45)";
      g.beginPath();
      g.arc(x + 18, y + 24, 3, 0, Math.PI * 2);
      g.arc(x + 18, y + rh - 24, 3, 0, Math.PI * 2);
      g.fill();
      x += pw;
    }
    // Horizontal plank seam (soft tinted brown, NOT black!)
    g.fillStyle = "rgba(62, 32, 12, 0.62)";
    g.fillRect(0, y, S, 4);
  }
  return configureTex(c, 3, 3);
}

/** 1024px muted midnight-blue striped living-room wallpaper with warm woven depth. */
export function makeWallpaperTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#314468";
  g.fillRect(0, 0, S, S);
  const sw = 64;
  for (let x = 0; x < S; x += sw * 2) {
    g.fillStyle = "#3b527a";
    g.fillRect(x, 0, sw, S);
    g.fillStyle = "rgba(220, 232, 255, 0.06)";
    g.fillRect(x + sw - 4, 0, 4, S);
  }
  // Subtle organic vertical fabric sheen
  const vg = g.createLinearGradient(0, 0, 0, S);
  vg.addColorStop(0, "rgba(18, 28, 52, 0.24)");
  vg.addColorStop(0.55, "rgba(255, 255, 255, 0.04)");
  vg.addColorStop(1, "rgba(14, 22, 42, 0.28)");
  g.fillStyle = vg;
  g.fillRect(0, 0, S, S);
  return configureTex(c, 2, 1);
}

/** 1024px cream wainscoting lower wall paneling. */
export function makeWainscotTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b8b0a8";
  g.fillRect(0, 0, S, S);
  const cols = 4;
  const cw = S / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    g.fillStyle = "#cac2b8";
    g.fillRect(x + 28, 86, cw - 56, S - 210);
    g.strokeStyle = "rgba(88, 76, 70, 0.45)";
    g.lineWidth = 10;
    g.strokeRect(x + 28, 86, cw - 56, S - 210);
    g.strokeStyle = "rgba(255, 248, 240, 0.28)";
    g.lineWidth = 4;
    g.strokeRect(x + 38, 96, cw - 76, S - 230);
  }
  // Top chair rail & baseboard shadow hints
  g.fillStyle = "#ddd5ca";
  g.fillRect(0, 0, S, 42);
  g.fillStyle = "rgba(72, 62, 60, 0.35)";
  g.fillRect(0, 42, S, 10);
  g.fillStyle = "#8a827d";
  g.fillRect(0, S - 76, S, 76);
  return configureTex(c, 2, 1);
}

/** 1024px rich burgundy & antique-gold living-room rug. */
export function makeRugTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#6e273c";
  g.fillRect(0, 0, S, S);
  g.strokeStyle = "#d4a64c";
  g.lineWidth = 28;
  g.strokeRect(52, 52, S - 104, S - 104);
  g.strokeStyle = "#3c1928";
  g.lineWidth = 12;
  g.strokeRect(92, 92, S - 184, S - 184);
  // Geometric center diamond medallion
  g.fillStyle = "#92364d";
  g.beginPath();
  g.moveTo(S * 0.5, 190);
  g.lineTo(S - 190, S * 0.5);
  g.lineTo(S * 0.5, S - 190);
  g.lineTo(190, S * 0.5);
  g.closePath();
  g.fill();
  g.strokeStyle = "#d4a64c";
  g.lineWidth = 10;
  g.stroke();
  return configureTex(c, 1, 1);
}

/** 1024px brick hearth / fireplace accent wall texture. */
export function makeBrickTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  const rand = seededRand(202);
  g.fillStyle = "#8a786c"; // warm mortar
  g.fillRect(0, 0, S, S);
  const rows = 12;
  const cols = 6;
  const bh = S / rows;
  const bw = S / cols;
  const tones = ["#a84f39", "#984432", "#b65a42", "#8e3e2d"];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let k = -1; k <= cols; k++) {
      g.fillStyle = tones[Math.floor(rand() * tones.length)];
      g.fillRect(k * bw + off + 6, r * bh + 5, bw - 12, bh - 10);
      g.fillStyle = "rgba(255,220,190,0.12)";
      g.fillRect(k * bw + off + 6, r * bh + 5, bw - 12, 8);
    }
  }
  return configureTex(c, 1, 1);
}

/** 512px analog wall clock face with ZERO numbers/digits/text — luminous red hands strictly at 2:00! */
export function makeAnalogClock2AMTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#18141c";
  g.fillRect(0, 0, S, S);
  const cx = S * 0.5;
  const cy = S * 0.5;
  const R = 224;
  g.fillStyle = "#221a28";
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  // 12 crisp glowing red-amber tick marks (ZERO digits!)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
    const major = i % 3 === 0;
    const r0 = major ? R - 50 : R - 34;
    const r1 = R - 16;
    g.strokeStyle = major ? "#ff4638" : "#c83834";
    g.lineWidth = major ? 16 : 8;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.stroke();
  }
  // Minute hand straight UP (12)
  g.strokeStyle = "#ff4a38";
  g.lineWidth = 14;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx, cy + 16);
  g.lineTo(cx, cy - 165);
  g.stroke();
  // Hour hand pointing strictly to 2:00 (60 deg CW from 12)
  const hA = (2 / 12) * Math.PI * 2 - Math.PI * 0.5;
  g.lineWidth = 20;
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(hA) * 118, cy + Math.sin(hA) * 118);
  g.stroke();
  // Center pin
  g.fillStyle = "#ffd6a0";
  g.beginPath();
  g.arc(cx, cy, 16, 0, Math.PI * 2);
  g.fill();
  return configureTex(c, 1, 1);
}

/** 1024px painted dark midnight suburban lawn with organic patches. */
export function makeLawnTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  const rand = seededRand(303);
  g.fillStyle = "#2d5c3a";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = i % 2 === 0 ? "rgba(62, 118, 66, 0.25)" : "rgba(26, 62, 42, 0.28)";
    g.beginPath();
    g.ellipse(rand() * S, rand() * S, 40 + rand() * 90, 26 + rand() * 55, rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  return configureTex(c, 6, 6);
}

/** 1024px asphalt road with subtle dashed lane stripe. */
export function makeRoadTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2d3344";
  g.fillRect(0, 0, S, S);
  g.fillStyle = "rgba(180, 195, 220, 0.06)";
  g.fillRect(0, 120, S, 180);
  g.fillRect(0, 720, S, 180);
  // Soft center dashed yellow-cream line
  g.fillStyle = "#c8b26a";
  for (let x = 24; x < S; x += 256) {
    g.fillRect(x, S * 0.5 - 12, 128, 24);
  }
  return configureTex(c, 4, 1);
}

/** 1024px scorched crater earth rings. */
export function makeCraterTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  const rg = g.createRadialGradient(512, 512, 40, 512, 512, 500);
  rg.addColorStop(0.0, "#1c1820");
  rg.addColorStop(0.32, "#2f272c");
  rg.addColorStop(0.62, "#46372f");
  rg.addColorStop(0.84, "#354a36");
  rg.addColorStop(1.0, "#2d5c3a");
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  const rand = seededRand(404);
  // Radial blast scorch streaks
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2 + (rand() - 0.5) * 0.1;
    g.strokeStyle = i % 2 === 0 ? "rgba(18,14,18,0.45)" : "rgba(110,82,58,0.22)";
    g.lineWidth = 8 + rand() * 14;
    g.beginPath();
    g.moveTo(512 + Math.cos(a) * 110, 512 + Math.sin(a) * 110);
    g.lineTo(512 + Math.cos(a) * 440, 512 + Math.sin(a) * 440);
    g.stroke();
  }
  return configureTex(c, 1, 1);
}

/** 512px painted framed midnight-mountain wall art (zero text!). */
export function makePaintingTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const g = c.getContext("2d")!;
  const sg = g.createLinearGradient(0, 0, 0, 384);
  sg.addColorStop(0, "#1a2858");
  sg.addColorStop(0.65, "#42588c");
  sg.addColorStop(1, "#7c7298");
  g.fillStyle = sg;
  g.fillRect(0, 0, 512, 384);
  // Moon + peaks
  g.fillStyle = "#ffe8b6";
  g.beginPath();
  g.arc(360, 110, 42, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#2b3050";
  g.beginPath();
  g.moveTo(0, 384);
  g.lineTo(130, 180);
  g.lineTo(250, 290);
  g.lineTo(370, 195);
  g.lineTo(512, 320);
  g.lineTo(512, 384);
  g.closePath();
  g.fill();
  return configureTex(c, 1, 1);
}

/** 512px beveled glowing cream/clapboard house siding for split house halves! */
export function makeSidingTexture(base = "#d8d1c5", seam = "#968e82"): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 32) {
    g.fillStyle = "rgba(255,255,255,0.08)";
    g.fillRect(0, y, S, 5);
    g.fillStyle = seam;
    g.fillRect(0, y + 28, S, 4);
  }
  return configureTex(c, 2, 2);
}

/** 512px roof shingle tiles. */
export function makeRoofShingleTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#3c4356";
  g.fillRect(0, 0, S, S);
  for (let r = 0; r < 10; r++) {
    const y = r * 51.2;
    const off = (r % 2) * 32;
    for (let x = -32; x < S + 32; x += 64) {
      g.fillStyle = (r + Math.floor(x / 64)) % 2 === 0 ? "#464e64" : "#383f52";
      g.fillRect(x + off, y, 60, 48);
      g.fillStyle = "rgba(20,24,36,0.45)";
      g.fillRect(x + off, y + 46, 60, 5);
    }
  }
  return configureTex(c, 2, 2);
}
