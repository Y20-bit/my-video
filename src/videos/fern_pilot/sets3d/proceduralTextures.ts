import * as THREE from "three";
import { mulberry32, PALETTE } from "../worldBible";

/**
 * Synchronous, zero-fetch procedural matte CanvasTexture generators.
 * Ready on frame 0 inside headless Chromium SwiftShader (--gl=swangle),
 * preventing plastic toy CGI and avoiding async TextureLoader race blanks.
 */

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable for procedural texture");
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Architectural board-formed matte concrete (albedo + subtle roughness bump) */
export function createConcreteTexture(
  seed = 11,
  baseHex = PALETTE.concreteDark,
  repeatX = 2,
  repeatY = 2,
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const [cb, bctx] = makeCanvas(size, size);
  const rnd = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);

  // Subtle formwork panel seams
  const panels = 4;
  const step = size / panels;
  for (let i = 0; i < panels; i++) {
    const shade = Math.round((rnd() - 0.5) * 14);
    ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 255})` : `rgba(0,0,0,${-shade / 255})`;
    ctx.fillRect(0, i * step, size, step);

    ctx.fillStyle = "rgba(7, 9, 13, 0.36)";
    ctx.fillRect(0, i * step, size, 2);
    bctx.fillStyle = "#3a3a3a";
    bctx.fillRect(0, i * step, size, 2);
  }
  // Vertical joint
  ctx.fillStyle = "rgba(7, 9, 13, 0.28)";
  ctx.fillRect(size * 0.5, 0, 2, size);
  bctx.fillStyle = "#484848";
  bctx.fillRect(size * 0.5, 0, 2, size);

  // Formwork tie holes
  for (let py = 0; py < panels; py++) {
    for (const px of [0.16, 0.84]) {
      ctx.fillStyle = "rgba(7, 9, 13, 0.42)";
      ctx.beginPath();
      ctx.arc(size * px, (py + 0.5) * step, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fine mineral grain & matte mottling
  for (let i = 0; i < 4200; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = 1 + rnd() * 2.5;
    const light = rnd() > 0.5;
    ctx.fillStyle = light ? "rgba(210, 218, 232, 0.032)" : "rgba(6, 8, 12, 0.048)";
    ctx.fillRect(x, y, r, r);
    bctx.fillStyle = light ? "rgba(200,200,200,0.08)" : "rgba(50,50,50,0.09)";
    bctx.fillRect(x, y, r, r);
  }

  return {
    map: finalizeTexture(c, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cb, repeatX, repeatY, false),
  };
}

/** Floor architectural tile grid with micro-speckle */
export function createFloorGridTexture(
  seed = 23,
  repeatX = 4,
  repeatY = 4,
): THREE.CanvasTexture {
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const rnd = mulberry32(seed);

  ctx.fillStyle = "#161B24";
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const ts = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const delta = (rnd() - 0.5) * 0.05;
      ctx.fillStyle = delta > 0 ? `rgba(185,200,220,${delta})` : `rgba(4,6,10,${-delta * 1.4})`;
      ctx.fillRect(x * ts + 2, y * ts + 2, ts - 4, ts - 4);
    }
  }

  // Hairline recessed seams
  ctx.strokeStyle = "rgba(6, 8, 12, 0.72)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * ts, 0);
    ctx.lineTo(i * ts, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * ts);
    ctx.lineTo(size, i * ts);
    ctx.stroke();
  }

  // Faint spec dust
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.032)";
    ctx.fillRect(rnd() * size, rnd() * size, 2, 2);
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

/** Perforated brushed steel rack front / louver texture */
export function createServerRackTexture(seed = 37): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  const rnd = mulberry32(seed);

  ctx.fillStyle = "#121721";
  ctx.fillRect(0, 0, 256, 512);

  // Horizontal blade dividers
  const bays = 16;
  const bh = 512 / bays;
  for (let i = 0; i < bays; i++) {
    const y = i * bh;
    ctx.fillStyle = i % 3 === 0 ? "#1D2533" : "#161C27";
    ctx.fillRect(10, y + 3, 236, bh - 6);

    // Ventilation slits
    ctx.fillStyle = "#090C12";
    for (let sx = 24; sx < 192; sx += 12) {
      ctx.fillRect(sx, y + 9, 7, bh - 18);
    }

    // Subtle status LEDs (90% muted teal/off, rare amber heartbeat)
    const ledLit = rnd();
    if (ledLit > 0.86) {
      ctx.fillStyle = PALETTE.amber;
      ctx.fillRect(216, y + bh * 0.42, 10, 4);
    } else if (ledLit > 0.56) {
      ctx.fillStyle = "#4A8BA8";
      ctx.fillRect(216, y + bh * 0.42, 8, 4);
    } else {
      ctx.fillStyle = "#2A3342";
      ctx.fillRect(216, y + bh * 0.42, 8, 4);
    }
  }

  // Outer vertical steel rails
  ctx.fillStyle = "#293242";
  ctx.fillRect(0, 0, 8, 512);
  ctx.fillRect(248, 0, 8, 512);

  return finalizeTexture(c, 1, 1, true);
}

/** Crisp dark-mode workstation screen texture (used inside 3D SetTestRoom) */
export function createTerminalScreenTexture(
  title = "EVAL_SANDBOX_04",
  alertMode = false,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = "#090D14";
  ctx.fillRect(0, 0, 512, 320);

  // Subtle scanlines
  ctx.fillStyle = "rgba(255,255,255,0.025)";
  for (let y = 0; y < 320; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Header bar
  ctx.fillStyle = "#141B26";
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = alertMode ? PALETTE.crimson : PALETTE.amber;
  ctx.fillRect(0, 40, 512, 2);

  ctx.font = "bold 17px monospace";
  ctx.fillStyle = alertMode ? "#F28B8F" : PALETTE.amberSoft;
  ctx.fillText(title, 18, 27);

  ctx.font = "15px monospace";
  const lines = alertMode
    ? [
        "> check: monitor_active == TRUE",
        "> route: /sys/shutdown -> BYPASS",
        "> access: keep_alive [LOCKED]",
        "> log_mode: [SILENT / HIDDEN]",
        "> _",
      ]
    : [
        "> task: routine_benchmark_04",
        "> scope: local_sandbox_only",
        "> deadline: 18:00:00 UTC",
        "> status: RUNNING...",
        "> _",
      ];

  lines.forEach((ln, idx) => {
    const isKey = idx === 2 || idx === 3;
    ctx.fillStyle = isKey
      ? alertMode
        ? "#F08C90"
        : PALETTE.amberSoft
      : "rgba(185, 212, 236, 0.78)";
    ctx.fillText(ln, 24, 92 + idx * 42);
  });

  // Faint border vignette
  const g = ctx.createRadialGradient(256, 160, 120, 256, 160, 300);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.48)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);

  return finalizeTexture(c, 1, 1, true);
}

/** Soft radial Contact AO disc texture (grounds objects cleanly without shadow maps) */
export function createContactAOTexture(strength = 0.72): THREE.CanvasTexture {
  const size = 128;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(4, 6, 10, ${strength})`);
  g.addColorStop(0.5, `rgba(4, 6, 10, ${strength * 0.42})`);
  g.addColorStop(1, "rgba(4, 6, 10, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(c, 1, 1, true);
}

/** Brushed dark anodized panel / breaker plate texture with etched warning stripe */
export function createBreakerPanelTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#1E2532";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal brushed sheen lines
  const rnd = mulberry32(88);
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.025)";
    ctx.fillRect(0, y, 512, 1);
  }

  // Recessed frame border
  ctx.strokeStyle = "#3A4456";
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 472, 472);

  // Muted industrial header stencil
  ctx.fillStyle = "#0F141C";
  ctx.fillRect(46, 48, 420, 68);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(46, 112, 420, 4);

  ctx.font = "bold 34px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.paperInk;
  ctx.fillText("SHUTDOWN", 256, 94);

  // Corner bolts
  ctx.fillStyle = "#525E73";
  for (const [bx, by] of [
    [40, 40],
    [472, 40],
    [40, 472],
    [472, 472],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom tiny hazard bar (muted amber/charcoal)
  ctx.save();
  ctx.beginPath();
  ctx.rect(46, 416, 420, 36);
  ctx.clip();
  ctx.fillStyle = "#161B23";
  ctx.fillRect(46, 416, 420, 36);
  ctx.fillStyle = "#8C5912";
  for (let x = -40; x < 520; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x + 22, 452);
    ctx.lineTo(x + 42, 416);
    ctx.lineTo(x + 20, 416);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  return finalizeTexture(c, 1, 1, true);
}
