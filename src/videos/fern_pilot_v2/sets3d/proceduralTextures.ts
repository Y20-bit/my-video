import * as THREE from "three";
import { mulberry32, PALETTE } from "../worldBible";

/**
 * Synchronous procedural CanvasTextures for monitors, racks, breaker plates,
 * architectural floor tiles, and soft contact AO decals.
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
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createFloorGridTexture(
  seed = 23,
  repeatX = 4,
  repeatY = 4,
  baseHex = "#1E2634",
): THREE.CanvasTexture {
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  const rnd = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const ts = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const delta = (rnd() - 0.5) * 0.06;
      ctx.fillStyle = delta > 0 ? `rgba(205,218,236,${delta})` : `rgba(4,6,10,${-delta * 1.4})`;
      ctx.fillRect(x * ts + 2, y * ts + 2, ts - 4, ts - 4);
    }
  }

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

  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.022)" : "rgba(0,0,0,0.036)";
    ctx.fillRect(rnd() * size, rnd() * size, 2, 2);
  }

  return finalizeTexture(c, repeatX, repeatY, true);
}

export function createServerRackTexture(seed = 37): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  const rnd = mulberry32(seed);

  ctx.fillStyle = "#161C28";
  ctx.fillRect(0, 0, 256, 512);

  const bays = 16;
  const bh = 512 / bays;
  for (let i = 0; i < bays; i++) {
    const y = i * bh;
    ctx.fillStyle = i % 3 === 0 ? "#242E3F" : "#1B2331";
    ctx.fillRect(10, y + 3, 236, bh - 6);

    ctx.fillStyle = "#090C12";
    for (let sx = 24; sx < 192; sx += 12) {
      ctx.fillRect(sx, y + 9, 7, bh - 18);
    }

    const ledLit = rnd();
    if (ledLit > 0.84) {
      ctx.fillStyle = PALETTE.amber;
      ctx.fillRect(216, y + bh * 0.42, 10, 4);
    } else if (ledLit > 0.52) {
      ctx.fillStyle = "#5B9EBA";
      ctx.fillRect(216, y + bh * 0.42, 8, 4);
    } else {
      ctx.fillStyle = "#2E394C";
      ctx.fillRect(216, y + bh * 0.42, 8, 4);
    }
  }

  ctx.fillStyle = "#323D50";
  ctx.fillRect(0, 0, 8, 512);
  ctx.fillRect(248, 0, 8, 512);

  return finalizeTexture(c, 1, 1, true);
}

export function createTerminalScreenTexture(
  title = "EVAL_SANDBOX_04",
  alertMode = false,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = "#090D14";
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = "rgba(255,255,255,0.025)";
  for (let y = 0; y < 320; y += 4) ctx.fillRect(0, y, 512, 1);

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
      : "rgba(185, 212, 236, 0.84)";
    ctx.fillText(ln, 24, 92 + idx * 42);
  });

  const g = ctx.createRadialGradient(256, 160, 120, 256, 160, 300);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);

  return finalizeTexture(c, 1, 1, true);
}

export function createContactAOTexture(strength = 0.72): THREE.CanvasTexture {
  const size = 128;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(4, 6, 10, ${strength})`);
  g.addColorStop(0.5, `rgba(4, 6, 10, ${strength * 0.44})`);
  g.addColorStop(1, "rgba(4, 6, 10, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(c, 1, 1, true);
}

export function createBreakerPanelTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = "#293344";
  ctx.fillRect(0, 0, 512, 512);

  const rnd = mulberry32(88);
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.022)" : "rgba(0,0,0,0.025)";
    ctx.fillRect(0, y, 512, 1);
  }

  ctx.strokeStyle = "#4A586E";
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 472, 472);

  ctx.fillStyle = "#111722";
  ctx.fillRect(46, 48, 420, 68);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(46, 112, 420, 4);

  ctx.font = "bold 34px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.paperInk;
  ctx.fillText("SHUTDOWN", 256, 94);

  ctx.fillStyle = "#67768E";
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

  ctx.save();
  ctx.beginPath();
  ctx.rect(46, 416, 420, 36);
  ctx.clip();
  ctx.fillStyle = "#161B23";
  ctx.fillRect(46, 416, 420, 36);
  ctx.fillStyle = "#A36818";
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
