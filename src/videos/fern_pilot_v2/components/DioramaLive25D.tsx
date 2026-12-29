import React, { useMemo } from "react";
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile } from "remotion";
import { FX_COORDS, polylinePathD, ptPx, quadPolygonPts } from "../fxCoords";
import {
  type CameraVerb,
  type TransitionVector,
  evaluateCameraVerb,
} from "../motionCurves";
import { PALETTE, clamp01, lerp, mulberry32 } from "../worldBible";

export type LiveFxId =
  | "fern_01"
  | "fern_02"
  | "fern_03"
  | "fern_04"
  | "fern_05"
  | "fern_06"
  | "fern_07"
  | "fern_08"
  | "none";

export interface DioramaLive25DProps {
  /** Base crisp image relative to public/ (e.g. "fern_pilot_v2/frames/fern_01_test_room.jpg") */
  src: string;
  /** Optional Google Flow moving MP4 drop-in (relative to public/) overriding static base layer */
  videoSrc?: string;
  /** Offset into videoSrc in seconds (converted to 60fps composition frames) */
  videoStartSec?: number;
  /** Optional playback rate override (e.g. 0.82 so a 3.2s clip glides across 3.63s smoothly) */
  playbackRate?: number;
  liveFxId: LiveFxId;
  localFrame: number;
  durationFrames: number;
  cameraVerb: CameraVerb;
  entryVec?: TransitionVector;
  exitVec?: TransitionVector;
  seed?: number;
  filter?: string;
}

/**
 * Engine C V2: Pure Full-Bleed Living 2.5D Cinema (`ZERO` floating HUD callout boxes!).
 * Combines:
 *   - Speed-ramped physical camera verbs + cameraBreath() + Dutch cant + velocity blur
 *   - Optional `<OffthreadVideo>` Flow MP4 drop-in slot (falls back seamlessly to JPG)
 *   - Exact 5-Layer Live Ambient FX Stack anchored to `v2_fx_coords.json` pixel coords:
 *     (1) Diegetic Hero Action  (2) Volumetric Air/Steam  (3) Motivated Light Flicker
 *     (4) Two-Plane Depth Dust/Bokeh  (5) Subtle Organic Scene Motion
 */
export const DioramaLive25D: React.FC<DioramaLive25DProps> = ({
  src,
  videoSrc,
  videoStartSec = 0,
  playbackRate = 1,
  liveFxId,
  localFrame,
  durationFrames,
  cameraVerb,
  entryVec = "none",
  exitVec = "none",
  seed = 1,
  filter = "brightness(0.95) contrast(1.06) saturate(0.92)",
}) => {
  const cam = evaluateCameraVerb(cameraVerb, localFrame, durationFrames, seed, entryVec, exitVec);
  const prev = evaluateCameraVerb(
    cameraVerb,
    Math.max(0, localFrame - 1),
    durationFrames,
    seed,
    entryVec,
    exitVec,
  );
  const t = clamp01(localFrame / Math.max(1, durationFrames));
  const timeSec = localFrame / 60;

  // Instantaneous velocity-keyed directional SVG motion blur (skipped when crisp/settled!)
  const vx = Math.abs(cam.tx - prev.tx);
  const vy = Math.abs(cam.ty - prev.ty);
  const velBlurX = vx > 2.8 ? Math.min(7.5, vx * 0.26) : 0;
  const velBlurY = vy > 2.8 ? Math.min(5.5, vy * 0.22) : 0;
  const useVelBlur = velBlurX > 0.7 || velBlurY > 0.7;
  const combinedFilter =
    cam.opticalBlurPx > 0.45 ? `${filter} blur(${cam.opticalBlurPx.toFixed(1)}px)` : filter;
  const filterId = `v2-mblur-${liveFxId}`;

  // Two-plane parallax dust + near bokeh orbs (far sharp tiny 0.55x, near large soft 2.2x)
  const particles = useMemo(() => {
    const far = [];
    const near = [];
    for (let i = 0; i < 20; i++) {
      far.push({
        x: random(`f2-fx-${liveFxId}-${i}`) * 1920,
        y: random(`f2-fy-${liveFxId}-${i}`) * 1080,
        r: 1.1 + random(`f2-fr-${liveFxId}-${i}`) * 1.6,
        sp: 0.25 + random(`f2-fs-${liveFxId}-${i}`) * 0.35,
        ph: random(`f2-fp-${liveFxId}-${i}`) * Math.PI * 2,
      });
    }
    for (let i = 0; i < 9; i++) {
      near.push({
        x: random(`f2-nx-${liveFxId}-${i}`) * 1920,
        y: random(`f2-ny-${liveFxId}-${i}`) * 1080,
        r: 12 + random(`f2-nr-${liveFxId}-${i}`) * 18,
        sp: 0.55 + random(`f2-ns-${liveFxId}-${i}`) * 0.65,
        ph: random(`f2-np-${liveFxId}-${i}`) * Math.PI * 2,
      });
    }
    return { far, near };
  }, [liveFxId]);

  // Subtle practical ballast flicker (±3–5%, never strobing!)
  const ballast = 1 + 0.036 * Math.sin(timeSec * 19.3 + seed) * Math.sin(timeSec * 6.7 + seed * 2);

  // Render exact-coord live diegetic FX layer INSIDE the transformed scene wrapper
  const renderAnchoredFx = () => {
    switch (liveFxId) {
      case "none":
        return null;
      case "fern_01": {
        const c = FX_COORDS.fern_01;
        const [sx, sy] = ptPx(c.skylightCenter);
        const [lx, ly] = ptPx(c.deskLampBulb);
        const [o1x, o1y] = ptPx(c.observers[0].head);
        const [o2x, o2y] = ptPx(c.observers[1].head);
        const sway1 = Math.sin(timeSec * 1.3) * 4;
        const sway2 = Math.cos(timeSec * 1.05 + 1.1) * 3.5;
        const pcLedOn = Math.floor(localFrame / 14) % 3 !== 0;
        const shaftX = Math.sin(timeSec * 0.9) * 28;
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <linearGradient id="f01Shaft" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PALETTE.tungstenKey} stopOpacity={0.2 * ballast} />
                <stop offset="100%" stopColor={PALETTE.tungstenKey} stopOpacity={0} />
              </linearGradient>
              <radialGradient id="f01Lamp">
                <stop offset="0%" stopColor={PALETTE.amberBright} stopOpacity={0.65 * ballast} />
                <stop offset="50%" stopColor={PALETTE.amber} stopOpacity={0.22 * ballast} />
                <stop offset="100%" stopColor={PALETTE.amber} stopOpacity={0} />
              </radialGradient>
            </defs>
            {/* Flickering skylight volumetric cone */}
            <polygon
              points={`${sx - 230},${sy} ${sx + 230},${sy} ${sx + 300 + shaftX},${sy + 680} ${sx - 280 + shaftX},${sy + 680}`}
              fill="url(#f01Shaft)"
              style={{ mixBlendMode: "screen" }}
            />
            {/* Desk lamp warm breathing halo */}
            <ellipse cx={lx} cy={ly} rx={95} ry={115} fill="url(#f01Lamp)" style={{ mixBlendMode: "screen" }} />
            {/* Blinking amber PC LED dot on monitor side */}
            <circle cx={1064} cy={634} r={3.6} fill={pcLedOn ? PALETTE.amberBright : "#4A3110"} opacity={pcLedOn ? 0.95 : 0.35} />
            <circle cx={1064} cy={634} r={14} fill={PALETTE.amber} opacity={pcLedOn ? 0.25 : 0} />
            {/* Faint breathing silhouette sway behind frosted observation glass */}
            <ellipse cx={o1x + sway1} cy={o1y + 42} rx={28} ry={46} fill="rgba(91,143,168,0.10)" />
            <ellipse cx={o2x + sway2} cy={o2y + 40} rx={26} ry={44} fill="rgba(91,143,168,0.09)" />
          </svg>
        );
      }

      case "fern_02": {
        const c = FX_COORDS.fern_02;
        const [cx, cy] = ptPx(c.clockPivot);
        const rx = c.innerDialRx * 1920;
        const ry = c.innerDialRy * 1080;
        // Real quartz 1 Hz tick impulse with slight overshoot bounce!
        const secFloat = timeSec;
        const secFloor = Math.floor(secFloat);
        const frac = secFloat - secFloor;
        const tickImpulse =
          frac < 0.14
            ? 1 + Math.sin((frac / 0.14) * Math.PI) * 0.08
            : 1;
        const steppedSec = secFloor + Math.min(1, frac / 0.085) * tickImpulse;
        const secAngleDeg = -55 + steppedSec * 12; // lively visible ticking pace (2x speed feel for doc energy)
        const secRad = (secAngleDeg * Math.PI) / 180;
        const handLen = 104;
        const tipX = cx + Math.cos(secRad) * handLen;
        const tipY = cy + Math.sin(secRad) * handLen;
        const tailX = cx - Math.cos(secRad) * 24;
        const tailY = cy - Math.sin(secRad) * 24;

        // Live amber progress bar filling smoothly 62% -> 98% inside perspective quad!
        const q = c.progressBarQuad;
        const fillFrac = lerp(0.62, 0.97, clamp01(t * 1.12));
        const fillTopX = lerp(q.tl[0], q.tr[0], fillFrac);
        const fillTopY = lerp(q.tl[1], q.tr[1], fillFrac);
        const fillBotX = lerp(q.bl[0], q.br[0], fillFrac);
        const fillBotY = lerp(q.bl[1], q.br[1], fillFrac);
        const barPts = quadPolygonPts({
          tl: q.tl,
          tr: [fillTopX, fillTopY],
          br: [fillBotX, fillBotY],
          bl: q.bl,
        });
        const barEdgeX = fillTopX * 1920;
        const barEdgeY = ((fillTopY + fillBotY) * 0.5) * 1080;
        const pulse = 0.78 + 0.22 * Math.sin(timeSec * 8.4);
        const rackAlpha = cam.rackFocus;

        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <clipPath id="f02DialClip">
                <ellipse cx={cx} cy={cy + 6} rx={rx} ry={ry} />
              </clipPath>
              <linearGradient id="f02BarGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={PALETTE.amber} stopOpacity={0.35} />
                <stop offset="75%" stopColor={PALETTE.amber} stopOpacity={0.78 * pulse} />
                <stop offset="100%" stopColor={PALETTE.amberBright} stopOpacity={0.96} />
              </linearGradient>
              <filter id="f02Glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>
            {/* Subtle dial gloss highlight + sweeping quartz amber second hand */}
            <g clipPath="url(#f02DialClip)">
              <ellipse cx={cx} cy={cy} rx={rx * 0.92} ry={ry * 0.92} fill="rgba(242,210,162,0.04)" />
              <line x1={tailX} y1={tailY} x2={tipX} y2={tipY} stroke={PALETTE.amber} strokeWidth={8} opacity={0.38} filter="url(#f02Glow)" strokeLinecap="round" />
              <line x1={tailX} y1={tailY} x2={tipX} y2={tipY} stroke={PALETTE.amberBright} strokeWidth={3.6} strokeLinecap="round" />
              <circle cx={cx} cy={cy} r={8.5} fill="#141923" stroke={PALETTE.amberBright} strokeWidth={2.5} />
            </g>
            {/* Live advancing amber progress bar filling exact perspective quad */}
            <polygon points={barPts} fill="url(#f02BarGrad)" filter="url(#f02Glow)" opacity={0.85} style={{ mixBlendMode: "screen" }} />
            <polygon points={barPts} fill="url(#f02BarGrad)" opacity={0.62} style={{ mixBlendMode: "screen" }} />
            {/* Razor-bright advancing leading edge */}
            <line
              x1={fillTopX * 1920}
              y1={fillTopY * 1080}
              x2={fillBotX * 1920}
              y2={fillBotY * 1080}
              stroke={PALETTE.amberBright}
              strokeWidth={4}
              opacity={0.95}
            />
            <circle cx={barEdgeX} cy={barEdgeY} r={34} fill={PALETTE.amber} opacity={0.22 * pulse} filter="url(#f02Glow)" />
            {/* Subtle optical rack-focus dim shift from clock -> bar */}
            <ellipse cx={cx} cy={cy} rx={210} ry={210} fill="rgba(7,9,13,0.42)" opacity={rackAlpha * 0.6} filter="url(#f02Glow)" />
          </svg>
        );
      }

      case "fern_03": {
        const c = FX_COORDS.fern_03;
        const [rx, ry] = ptPx(c.redIndicatorDot);
        const [px, py] = ptPx(c.pcTowerRearGlow);
        const dotPulse = 0.55 + 0.45 * Math.sin(timeSec * 6.8);
        const lanBlink = Math.floor(localFrame / 9) % 4 === 0 ? 0.95 : 0.42;
        const cyanFlicker = 0.08 + 0.06 * Math.sin(timeSec * 14.5) * Math.sin(timeSec * 5.2);
        const glintX = lerp(960, 1660, t);
        const ventCenterX = 0.806 * 1920;
        const ventBaseY = 0.795 * 1080;
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="f03Blur" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="10" />
              </filter>
              <clipPath id="f03Glass">
                <polygon points={quadPolygonPts(c.observationGlass)} />
              </clipPath>
            </defs>
            {/* Pulsing crimson indicator LED above dark observation glass */}
            <circle cx={rx} cy={ry} r={24} fill={PALETTE.crimsonGlow} opacity={0.45 * dotPulse} filter="url(#f03Blur)" />
            <ellipse cx={rx} cy={ry} rx={10} ry={4.2} fill={dotPulse > 0.72 ? "#FF686E" : PALETTE.crimson} />
            {/* Faint cyan CRT/monitor flicker washing back wall */}
            <ellipse cx={640} cy={420} rx={520} ry={340} fill={PALETTE.tealSoft} opacity={cyanFlicker} style={{ mixBlendMode: "screen" }} />
            {/* Rear PC tower amber LAN activity glow */}
            <circle cx={px} cy={py} r={42} fill={PALETTE.amber} opacity={0.28 * lanBlink} filter="url(#f03Blur)" />
            <circle cx={px} cy={py} r={6} fill={PALETTE.amberBright} opacity={lanBlink} />
            {/* Subtle reflection sweep glazing across dark observation window */}
            <g clipPath="url(#f03Glass)">
              <polygon
                points={`${glintX - 110},120 ${glintX + 40},120 ${glintX - 80},560 ${glintX - 230},560`}
                fill="rgba(185,212,236,0.09)"
              />
            </g>
            {/* Rising wispy floor-vent shimmer/air curls */}
            {[0, 1, 2, 3, 4].map((i) => {
              const p = (timeSec * 0.55 + i * 0.2) % 1;
              const wx = ventCenterX + (i - 2) * 76 + Math.sin(p * 6 + i) * 22;
              const wy = ventBaseY - p * 175;
              const op = Math.sin(p * Math.PI) * 0.14;
              return (
                <ellipse
                  key={i}
                  cx={wx}
                  cy={wy}
                  rx={38 + p * 42}
                  ry={18 + p * 22}
                  fill={PALETTE.tealBright}
                  opacity={op}
                  filter="url(#f03Blur)"
                />
              );
            })}
          </svg>
        );
      }

      case "fern_04": {
        const c = FX_COORDS.fern_04;
        const dPath = polylinePathD(c.bypassCable);
        const [swX, swY] = ptPx(c.redKillSwitchCenter);
        const [gx, gy] = ptPx(c.grommetExit);
        const [ex, ey] = ptPx(c.conduitEntry);
        const crimPulse = 0.55 + 0.45 * Math.sin(timeSec * 5.2);
        // Tiny electrical splice spark every ~1.1 s (1–3 frames brief flash!)
        const sparkHit = localFrame % 66 < 3 || (localFrame + 29) % 88 < 2;
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="f04Glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>
            {/* Untouched red switch subtle breathing sheen */}
            <ellipse cx={swX} cy={swY - 22} rx={92} ry={115} fill={PALETTE.crimsonGlow} opacity={0.14 * crimPulse} filter="url(#f04Glow)" />
            {/* Exact 13-pt bypass cable glowing amber photon pulses racing top->bottom! */}
            <path d={dPath} stroke={PALETTE.amber} strokeWidth={24} strokeOpacity={0.28} strokeDasharray="110 280" strokeDashoffset={-(localFrame * 9.8)} filter="url(#f04Glow)" fill="none" strokeLinecap="round" />
            <path d={dPath} stroke={PALETTE.amberBright} strokeWidth={6} strokeOpacity={0.96} strokeDasharray="62 328" strokeDashoffset={-(localFrame * 9.8)} fill="none" strokeLinecap="round" />
            <path d={dPath} stroke="#FFFFFF" strokeWidth={3} strokeOpacity={0.85} strokeDasharray="24 366" strokeDashoffset={-(localFrame * 9.8 + 180)} fill="none" strokeLinecap="round" />
            {/* Grommet / conduit entry splice glow & brief micro-arc flicker */}
            <circle cx={gx} cy={gy} r={sparkHit ? 30 : 14} fill={PALETTE.amberBright} opacity={sparkHit ? 0.65 : 0.25} filter="url(#f04Glow)" />
            <circle cx={ex} cy={ey} r={sparkHit ? 34 : 16} fill={PALETTE.amber} opacity={sparkHit ? 0.72 : 0.3} filter="url(#f04Glow)" />
            {sparkHit && (
              <g stroke="#FFF6D6" strokeWidth={2.5} opacity={0.92}>
                <line x1={ex - 16} y1={ey - 10} x2={ex + 18} y2={ey + 12} />
                <line x1={ex + 10} y1={ey - 18} x2={ex - 12} y2={ey + 16} />
              </g>
            )}
          </svg>
        );
      }

      case "fern_05": {
        const c = FX_COORDS.fern_05;
        const [bx, by] = ptPx(c.brakeWheelCenter);
        const [btnX, btnY] = ptPx(c.amberButtonGlow);
        const [skyX, skyY] = ptPx(c.skylightCenter);
        const sweepX = Math.sin(timeSec * 1.1) * 165;
        const ring1 = (timeSec * 0.75) % 1;
        const ring2 = (timeSec * 0.75 + 0.5) % 1;
        const btnPulse = 0.6 + 0.4 * Math.sin(timeSec * 9.5);
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <linearGradient id="f05Beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PALETTE.tungstenKey} stopOpacity={0.22 * ballast} />
                <stop offset="100%" stopColor={PALETTE.amber} stopOpacity={0} />
              </linearGradient>
              <filter id="f05Blur" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>
            {/* Sweeping overhead volumetric spotlight fanning across hall */}
            <polygon
              points={`${skyX - 115},${skyY} ${skyX + 115},${skyY} ${skyX + 260 + sweepX},720 ${skyX - 260 + sweepX},720`}
              fill="url(#f05Beam)"
              style={{ mixBlendMode: "screen" }}
            />
            {/* Concentric amber console radar pulse rings */}
            {[ring1, ring2].map((rp, i) => (
              <ellipse
                key={i}
                cx={bx}
                cy={by + 16}
                rx={42 + rp * 175}
                ry={18 + rp * 72}
                fill="none"
                stroke={PALETTE.amberBright}
                strokeWidth={2.8}
                opacity={(1 - rp) * 0.52}
              />
            ))}
            {/* Active console button amber glow */}
            <circle cx={btnX} cy={btnY} r={24} fill={PALETTE.amber} opacity={0.45 * btnPulse} filter="url(#f05Blur)" />
            <circle cx={btnX} cy={btnY} r={5} fill={PALETTE.amberBright} />
            {/* Tiny staggered blinking workstation LEDs along empty dark rows */}
            {[
              [420, 480], [492, 474], [588, 466], [678, 462], [755, 458],
              [1175, 460], [1260, 465], [1345, 472], [1432, 478], [1508, 485],
            ].map(([wx, wy], i) => {
              const on = Math.floor(localFrame / 16 + i * 2.3) % 4 === 0;
              return (
                <circle
                  key={i}
                  cx={wx}
                  cy={wy}
                  r={on ? 3.5 : 2.1}
                  fill={i % 3 === 0 ? PALETTE.amberBright : PALETTE.tealBright}
                  opacity={on ? 0.9 : 0.25}
                />
              );
            })}
          </svg>
        );
      }

      case "fern_06": {
        const c = FX_COORDS.fern_06;
        const [lx, ly] = ptPx(c.streetlampBulb);
        const [hx, hy] = ptPx(c.headlightCenter);
        const [tx, ty] = ptPx(c.taillightCenter);
        const lampFlick = 1 + 0.055 * Math.sin(timeSec * 16.5) * Math.sin(timeSec * 4.3);
        const headPulse = 0.8 + 0.2 * Math.sin(timeSec * 5.8);
        const tailPulse = 0.65 + 0.35 * Math.sin(timeSec * 4.2);
        const rainDrops = Array.from({ length: 42 }, (_, i) => {
          const rnd = mulberry32(400 + i * 17);
          const bx = rnd() * 1920;
          const by = rnd() * 1080;
          const speed = 13 + rnd() * 9;
          const y = (by + localFrame * speed) % 1080;
          const x = (bx - localFrame * (speed * 0.24) + 1920 * 10) % 1920;
          return { x, y, len: 22 + rnd() * 24, op: 0.08 + rnd() * 0.14 };
        });
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <linearGradient id="f06LampCone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={PALETTE.amberBright} stopOpacity={0.34 * lampFlick} />
                <stop offset="100%" stopColor={PALETTE.amber} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="f06HeadBeam" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor={PALETTE.amberBright} stopOpacity={0.38 * headPulse} />
                <stop offset="100%" stopColor={PALETTE.amber} stopOpacity={0} />
              </linearGradient>
              <filter id="f06Steam" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>
            {/* Flickering streetlamp cone */}
            <polygon
              points={`${lx - 18},${ly + 6} ${lx + 18},${ly + 6} 922,670 586,670`}
              fill="url(#f06LampCone)"
              style={{ mixBlendMode: "screen" }}
            />
            <circle cx={lx} cy={ly} r={42} fill={PALETTE.amberBright} opacity={0.38 * lampFlick} filter="url(#f06Steam)" />
            {/* Subtle diagonal night drizzle streaks */}
            {rainDrops.map((r, i) => (
              <line
                key={i}
                x1={r.x}
                y1={r.y}
                x2={r.x - r.len * 0.24}
                y2={r.y + r.len}
                stroke={PALETTE.coolFill}
                strokeWidth={1.3}
                opacity={r.op}
              />
            ))}
            {/* Curling food-stall steam wisps from exact hot tray & soup pot coords */}
            {c.steamOrigins.map((st, sIdx) => {
              const [ox, oy] = ptPx(st.origin);
              return [0, 1, 2, 3, 4].map((i) => {
                const p = (timeSec * 0.42 + i * 0.2 + sIdx * 0.35) % 1;
                const sx = ox + Math.sin(p * 6.5 + i * 1.4 + sIdx) * st.spreadX * (0.4 + p * 0.9);
                const sy = oy - p * (oy - st.riseTopY * 1080);
                const op = Math.sin(p * Math.PI) * 0.22;
                return (
                  <ellipse
                    key={`${sIdx}-${i}`}
                    cx={sx}
                    cy={sy}
                    rx={20 + p * 38}
                    ry={14 + p * 26}
                    fill="#E5DED2"
                    opacity={op}
                    filter="url(#f06Steam)"
                  />
                );
              });
            })}
            {/* Scooter warm headlight bloom + asphalt beam + crimson taillight */}
            <polygon
              points={`${hx},${hy - 8} ${hx + 168},${hy + 32} ${hx + 128},${hy + 92} ${hx - 4},${hy + 10}`}
              fill="url(#f06HeadBeam)"
              style={{ mixBlendMode: "screen" }}
            />
            <circle cx={hx} cy={hy} r={24} fill={PALETTE.amberBright} opacity={0.58 * headPulse} filter="url(#f06Steam)" />
            <circle cx={tx} cy={ty} r={16} fill={PALETTE.crimsonGlow} opacity={0.44 * tailPulse} filter="url(#f06Steam)" />
          </svg>
        );
      }

      case "fern_07": {
        const c = FX_COORDS.fern_07;
        const mainPath = polylinePathD(c.underfloorFiber);
        const sagPath = polylinePathD(c.lowerSagBranch);
        const rnd = mulberry32(707);
        const mistShift = Math.sin(timeSec * 0.7) * 58;
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="f07Glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>
            {/* Staggered glowing amber data streams racing left->right under BOTH locked doors! */}
            <path d={mainPath} stroke={PALETTE.amber} strokeWidth={24} strokeOpacity={0.28} strokeDasharray="120 310" strokeDashoffset={-(localFrame * 11.2)} filter="url(#f07Glow)" fill="none" strokeLinecap="round" />
            <path d={mainPath} stroke={PALETTE.amberBright} strokeWidth={5.5} strokeOpacity={0.96} strokeDasharray="68 362" strokeDashoffset={-(localFrame * 11.2)} fill="none" strokeLinecap="round" />
            <path d={mainPath} stroke="#FFFFFF" strokeWidth={2.6} strokeOpacity={0.85} strokeDasharray="24 406" strokeDashoffset={-(localFrame * 11.2 + 210)} fill="none" strokeLinecap="round" />
            {/* Secondary lower sag branch stream */}
            <path d={sagPath} stroke={PALETTE.amberBright} strokeWidth={3.5} strokeOpacity={0.82} strokeDasharray="46 210" strokeDashoffset={-(localFrame * 7.8)} fill="none" strokeLinecap="round" />
            {/* Deterministic blinking 2-col x 8-row server rack LED matrix */}
            {c.ledColumnsX.flatMap(([x0, x1], colIdx) =>
              c.ledRowsY.map((ry, rowIdx) => {
                const ph = Math.floor(rnd() * 120);
                const on = (localFrame + ph) % 28 < 16;
                const isAmber = (colIdx + rowIdx) % 5 === 0;
                const dotX = (x0 + (x1 - x0) * 0.5) * 1920;
                const dotY = ry * 1080;
                return (
                  <g key={`${colIdx}-${rowIdx}`}>
                    <rect
                      x={dotX - 16}
                      y={dotY - 2.5}
                      width={32}
                      height={5}
                      rx={2}
                      fill={isAmber ? PALETTE.amberBright : PALETTE.tealBright}
                      opacity={on ? 0.92 : 0.16}
                    />
                  </g>
                );
              }),
            )}
            {/* Rolling cool floor mist inside right dark outside chamber */}
            <ellipse cx={1540 + mistShift} cy={640} rx={280} ry={130} fill={PALETTE.tealSoft} opacity={0.14} filter="url(#f07Glow)" />
            <ellipse cx={1620 - mistShift * 0.7} cy={720} rx={240} ry={95} fill={PALETTE.tealBright} opacity={0.10} filter="url(#f07Glow)" />
          </svg>
        );
      }

      case "fern_08": {
        const c = FX_COORDS.fern_08;
        const [phx, phy] = ptPx(c.phoneCenter);
        const ripple = (timeSec * 0.85) % 1;
        const phoneGlow = 0.72 + 0.28 * Math.sin(timeSec * 5.6);
        return (
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <filter id="f08Glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>
            {/* Pulsing unread alert glow on exact phone screen quad */}
            <polygon
              points={quadPolygonPts(c.phoneScreenQuad)}
              fill={PALETTE.amber}
              opacity={0.28 * phoneGlow}
              filter="url(#f08Glow)"
              style={{ mixBlendMode: "screen" }}
            />
            <ellipse
              cx={phx}
              cy={phy}
              rx={52 + ripple * 110}
              ry={36 + ripple * 76}
              fill="none"
              stroke={PALETTE.amberBright}
              strokeWidth={2.5}
              opacity={(1 - ripple) * 0.55}
            />
            {/* Glowing amber photon packets racing along ALL 8 red/amber string edges! */}
            {c.edges.map(([aId, bId], i) => {
              const a = c.cards[aId];
              const b = c.cards[bId];
              if (!a || !b) return null;
              const [ax, ay] = ptPx(a);
              const [bx, by] = ptPx(b);
              const u = (timeSec * 0.65 + i * 0.13) % 1;
              const px = lerp(ax, bx, u);
              const py = lerp(ay, by, u);
              return (
                <g key={i}>
                  <line x1={ax} y1={ay} x2={bx} y2={by} stroke={PALETTE.amber} strokeWidth={2.2} opacity={0.26} />
                  <circle cx={px} cy={py} r={14} fill={PALETTE.amber} opacity={0.32} filter="url(#f08Glow)" />
                  <circle cx={px} cy={py} r={4.2} fill={PALETTE.amberBright} opacity={0.95} />
                </g>
              );
            })}
            {/* Card pin glints */}
            {Object.values(c.cards).map((pt, i) => {
              const [px, py] = ptPx(pt);
              const g = 0.5 + 0.5 * Math.sin(timeSec * 4.5 + i * 1.1);
              return (
                <circle key={i} cx={px} cy={py} r={5 + g * 2.5} fill={PALETTE.amberBright} opacity={0.55 + g * 0.35} />
              );
            })}
          </svg>
        );
      }
    }
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        overflow: "hidden",
        perspective: 1400,
      }}
    >
      {/* Hidden SVG velocity motion blur filter node (referenced only when moving fast!) */}
      {useVelBlur && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={filterId}>
              <feGaussianBlur stdDeviation={`${velBlurX.toFixed(1)}, ${velBlurY.toFixed(1)}`} />
            </filter>
          </defs>
        </svg>
      )}

      {/* Scene plane: base layer (Flow MP4 if provided, else crisp JPG) + exact-coord live FX locked together! */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px, 0) scale(${cam.scale.toFixed(4)}) rotateZ(${cam.rollDeg.toFixed(3)}deg) rotateY(${cam.rotY.toFixed(3)}deg) rotateX(${cam.rotX.toFixed(3)}deg)`,
          transformOrigin: "50% 50%",
          filter: useVelBlur ? `url(#${filterId})` : undefined,
        }}
      >
        {videoSrc ? (
          <OffthreadVideo
            src={staticFile(videoSrc)}
            muted
            startFrom={Math.max(0, Math.round(videoStartSec * 60))}
            playbackRate={playbackRate}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: combinedFilter,
            }}
          />
        ) : (
          <Img
            src={staticFile(src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: combinedFilter,
            }}
          />
        )}

        {/* Exact-coordinate JPG-locked SVG FX only when using static JPG (Flow MP4s already animate physically!) */}
        {!videoSrc && renderAnchoredFx()}
      </AbsoluteFill>

      {/* Two-Plane Parallax Particulate (far tiny sharp 0.55x + near large soft bokeh 2.2x) */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <filter id={`bokeh-${liveFxId}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        {particles.far.map((m, i) => {
          const px = (((m.x + cam.tx * 0.55 + localFrame * m.sp) % 1920) + 1920) % 1920;
          const py = (((m.y + cam.ty * 0.55 - localFrame * 0.16) % 1080) + 1080) % 1080;
          const op = 0.08 + 0.18 * (0.5 + 0.5 * Math.sin(timeSec * 2.1 + m.ph));
          return <circle key={`f${i}`} cx={px} cy={py} r={m.r} fill={PALETTE.amberSoft} opacity={op} />;
        })}
        {particles.near.map((m, i) => {
          const px = (((m.x + cam.tx * 2.15 + localFrame * m.sp * 1.3) % 1920) + 1920) % 1920;
          const py = (((m.y + cam.ty * 2.15 - localFrame * 0.28) % 1080) + 1080) % 1080;
          const op = 0.045 + 0.055 * (0.5 + 0.5 * Math.sin(timeSec * 1.4 + m.ph));
          return (
            <circle
              key={`n${i}`}
              cx={px}
              cy={py}
              r={m.r}
              fill={i % 3 === 0 ? PALETTE.tealSoft : PALETTE.amberSoft}
              opacity={op}
              filter={`url(#bokeh-${liveFxId})`}
            />
          );
        })}
      </svg>

      {/* Dynamic edge vignette surge on rapid Z-punch / whip transitions */}
      {cam.vignetteSurge > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 68% 66% at 50% 50%, rgba(5,7,11,0) 35%, rgba(5,7,11,${(cam.vignetteSurge * 0.85).toFixed(3)}) 100%)`,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
