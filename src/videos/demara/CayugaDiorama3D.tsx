import React from "react";
import { AbsoluteFill } from "remotion";
import {
  FONT_MONO,
  STEEL_LAMP,
  clamp01,
  easeInCubic,
  easeInOutCubic,
  lerp,
  mulberry32,
} from "./theme";

export type CayugaPreset =
  | "destroyer_fog"
  | "porthole_portal"
  | "brass_cabin"
  | "prison_corridor"
  | "sickbay_or";

export interface CayugaDiorama3DProps {
  preset: CayugaPreset;
  localFrame: number;
  durationFrames: number;
  /** Optional subtle push acceleration for match-cut launches */
  launchOut?: boolean;
  /** Optional rack-focus style blur amount in px */
  opticalBlurPx?: number;
  /** Optional brass lamp pulse multiplier */
  lampIntensity?: number;
  /** Beat-seeded camera framing offset so recurring sets vary purposefully per cut */
  variantSeed?: number;
}

/**
 * Cinema-grade architectural 1 px monoline / blueprint & volumetric silhouette
 * plates inspired by Fern's Dark Web King (39% monoline diagrams) & Math Scandal.
 *
 * Replaces low-poly/toy 3D primitives completely:
 *   - ZERO peg-men, ZERO boxy yellow windows, ZERO plastic shading!
 *   - Mid-key "Steel & Lamp" lighting (luma_mean ~96-116)
 *   - Distinct deterministic camera crop/orbit per beat via `variantSeed`
 *   - Renders instantaneously and identically on Ubuntu CI SwiftShader!
 */
export const CayugaDiorama3D: React.FC<CayugaDiorama3DProps> = ({
  preset,
  localFrame,
  durationFrames,
  launchOut = false,
  opticalBlurPx = 0,
  lampIntensity = 1,
  variantSeed = 0,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const e = launchOut ? easeInCubic(t) : easeInOutCubic(t);
  const rnd = mulberry32((variantSeed + 1) * 7919);

  // Subtle varied framing per occurrence so no two beats feel identical
  const camDir = variantSeed % 2 === 0 ? 1 : -1;
  const focusShiftX = (rnd() - 0.5) * 90;
  const focusShiftY = (rnd() - 0.5) * 34;
  const baseZoom = 1.02 + (variantSeed % 3) * 0.055;
  const zoom = launchOut ? lerp(baseZoom, baseZoom + 0.16, e) : lerp(baseZoom, baseZoom + 0.07, e);
  const panX = focusShiftX + lerp(-28 * camDir, 28 * camDir, e);
  const panY = focusShiftY + lerp(8, -10, e);

  const driftSec = localFrame / 25;
  const drawU = easeInOutCubic(clamp01(localFrame / Math.min(34, safeDur * 0.5)));
  const glowPulse = (0.88 + 0.12 * Math.sin(driftSec * 1.4)) * lampIntensity;

  const blurStyle =
    opticalBlurPx > 0.25 ? { filter: `blur(${opticalBlurPx.toFixed(1)}px)` } : undefined;

  if (preset === "destroyer_fog") {
    const waveShift = -driftSec * 26;
    const mistShiftA = Math.sin(driftSec * 0.28 + variantSeed) * 42;
    const mistShiftB = Math.cos(driftSec * 0.22 + variantSeed * 0.7) * 58;
    const hullHeave = Math.sin(driftSec * 0.9) * 3.5;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#3D5266",
          backgroundImage:
            "linear-gradient(180deg, #5B7388 0%, #4A6277 44%, #364B5E 62%, #293B4C 100%)",
          overflow: "hidden",
          ...blurStyle,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`,
            transformOrigin: "50% 56%",
          }}
        >
          <svg width={1920} height={960} viewBox="0 0 1920 960">
            <defs>
              <linearGradient id={`skyGlow-${variantSeed}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C94A8" stopOpacity="0.48" />
                <stop offset="65%" stopColor="#587085" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#2D3E4E" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`mistOrb-${variantSeed}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#BAC9D6" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#BAC9D6" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`lampHalo-${variantSeed}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F5D9A8" stopOpacity={0.85 * glowPulse} />
                <stop offset="35%" stopColor="#C99A4E" stopOpacity={0.34 * glowPulse} />
                <stop offset="100%" stopColor="#C99A4E" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`hullGrad-${variantSeed}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#526576" />
                <stop offset="55%" stopColor="#354656" />
                <stop offset="100%" stopColor="#263442" />
              </linearGradient>
            </defs>

            {/* Atmospheric overcast sky bloom */}
            <rect x={0} y={0} width={1920} height={600} fill={`url(#skyGlow-${variantSeed})`} />

            {/* Subtle drafting longitude/latitude tick frame */}
            <g stroke="rgba(242,239,233,0.09)" strokeWidth={1}>
              {Array.from({ length: 13 }).map((_, i) => (
                <line key={i} x1={i * 160} y1={0} x2={i * 160} y2={960} />
              ))}
              {[240, 480, 610, 740].map((y, i) => (
                <line key={i} x1={0} y1={y} x2={1920} y2={y} strokeDasharray="6 10" />
              ))}
            </g>

            {/* Distant mountain/island fog horizon */}
            <path
              d="M -60 580 Q 190 520 420 558 Q 670 505 940 562 Q 1240 522 1520 555 Q 1780 515 1980 565 L 1980 620 L -60 620 Z"
              fill="#465C70"
              opacity={0.48}
            />

            {/* Back drifting fog bank */}
            <ellipse cx={640 + mistShiftB} cy={560} rx={680} ry={95} fill={`url(#mistOrb-${variantSeed})`} />
            <ellipse cx={1420 - mistShiftA} cy={540} rx={620} ry={85} fill={`url(#mistOrb-${variantSeed})`} />

            {/* Refined Tribal-class destroyer HMCS Cayuga silhouette + 1px brass drafting elevation */}
            <g transform={`translate(0, ${hullHeave.toFixed(2)})`}>
              {/* Filled low-contrast matte steel silhouette */}
              <path
                d="M 210 552 L 260 606 L 1595 606 L 1715 474 L 1438 474 L 1388 456 L 1255 456 L 1255 398 L 1120 398 L 1098 446 L 980 446 L 966 340 L 1018 340 L 1030 446 L 860 446 L 848 358 L 896 358 L 908 446 L 690 446 L 664 510 L 245 510 Z"
                fill={`url(#hullGrad-${variantSeed})`}
                stroke={STEEL_LAMP.brassSoft}
                strokeWidth={1.3}
                strokeOpacity={0.62 * drawU + 0.25}
              />

              {/* Hairline mast, lattice radar & rigging */}
              <g stroke="rgba(223,186,118,0.72)" strokeWidth={1.2} fill="none">
                <line x1={1162} y1={398} x2={1175} y2={232} />
                <line x1={1126} y1={398} x2={1168} y2={285} />
                <line x1={1198} y1={398} x2={1172} y2={285} />
                <line x1={1135} y1={288} x2={1210} y2={288} />
                <line x1={1156} y1={246} x2={1196} y2={242} strokeWidth={2.2} />
                {/* Signal stays */}
                <line x1={1174} y1={240} x2={1665} y2={486} strokeOpacity={0.28} strokeWidth={0.9} />
                <line x1={1174} y1={240} x2={992} y2={342} strokeOpacity={0.28} strokeWidth={0.9} />
                <line x1={992} y1={342} x2={310} y2={510} strokeOpacity={0.24} strokeWidth={0.9} />
                {/* Twin 4-inch naval guns */}
                <line x1={1545} y1={454} x2={1635} y2={444} stroke="#E2E6EA" strokeWidth={2} />
                <line x1={1395} y1={432} x2={1478} y2={422} stroke="#E2E6EA" strokeWidth={1.8} />
                <line x1={430} y1={492} x2={348} y2={482} stroke="#E2E6EA" strokeWidth={1.8} />
                {/* Funnel black cap lines */}
                <line x1={966} y1={356} x2={1018} y2={356} stroke="#202B36" strokeWidth={6} />
                <line x1={848} y1={372} x2={896} y2={372} stroke="#202B36" strokeWidth={5} />
              </g>

              {/* Soft tiny brass sickbay porthole light + wide volumetric glow (NOT big square blocks!) */}
              <circle cx={962} cy={494} r={54} fill={`url(#lampHalo-${variantSeed})`} />
              <circle cx={962} cy={494} r={4.2} fill="#FFE9BC" />
              <circle cx={994} cy={494} r={2.8} fill="#DFBA76" opacity={0.85} />
              <circle cx={930} cy={494} r={2.6} fill="#DFBA76" opacity={0.7} />
              <circle cx={1210} cy={424} r={2.4} fill="#FFE4B0" opacity={0.8} />

              {/* Subtle hull pennant stencil */}
              <text
                x={1475}
                y={548}
                fill="rgba(242,239,233,0.42)"
                fontFamily={FONT_MONO}
                fontSize={34}
                fontWeight={700}
                letterSpacing="0.08em"
              >
                218
              </text>

              {/* Water reflection shimmer from sickbay porthole */}
              <line
                x1={962}
                y1={614}
                x2={962}
                y2={740}
                stroke={STEEL_LAMP.brassBright}
                strokeWidth={2}
                strokeDasharray="6 14"
                opacity={0.22 * glowPulse}
              />
            </g>

            {/* Foreground slate sea swell lines */}
            <g fill="none" stroke="rgba(186,208,224,0.22)" strokeWidth={1.2}>
              {Array.from({ length: 12 }).map((_, i) => {
                const y = 608 + i * 28;
                const offset = ((waveShift * (0.45 + i * 0.08)) % 360);
                return (
                  <path
                    key={i}
                    d={`M ${-360 + offset} ${y} Q ${40 + offset} ${y - 6} ${440 + offset} ${y} T ${1240 + offset} ${y} T ${2040 + offset} ${y} T ${2840 + offset} ${y}`}
                    opacity={0.18 + (i / 12) * 0.28}
                  />
                );
              })}
            </g>

            {/* Front drifting sea mist */}
            <ellipse cx={420 + mistShiftA} cy={618} rx={580} ry={66} fill={`url(#mistOrb-${variantSeed})`} />
            <ellipse cx={1360 - mistShiftB * 0.7} cy={612} rx={640} ry={70} fill={`url(#mistOrb-${variantSeed})`} />

            {/* Subtle minimal technical coordinate readout */}
            <g fill="rgba(242,239,233,0.44)" fontFamily={FONT_MONO} fontSize={14} letterSpacing="0.18em">
              <text x={1560} y={84}>
                HMCS CAYUGA · DDE 218
              </text>
              <text x={1560} y={108} fill="rgba(223,186,118,0.52)">
                38°12&apos;N · 124°38&apos;E
              </text>
            </g>
          </svg>
        </div>
      </AbsoluteFill>
    );
  }

  if (preset === "brass_cabin") {
    const beamOp = 0.24 * glowPulse;
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#2C3B4B",
          backgroundImage:
            "radial-gradient(ellipse 68% 64% at 62% 38%, #475869 0%, #2E3E4E 58%, #22303D 100%)",
          overflow: "hidden",
          ...blurStyle,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`,
            transformOrigin: "54% 48%",
          }}
        >
          <svg width={1920} height={960} viewBox="0 0 1920 960">
            <defs>
              <linearGradient id={`cabinCone-${variantSeed}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5D9A8" stopOpacity={beamOp * 1.4} />
                <stop offset="62%" stopColor="#C99A4E" stopOpacity={beamOp * 0.52} />
                <stop offset="100%" stopColor="#C99A4E" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`portholeSky-${variantSeed}`} cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#C4D6E4" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#587086" stopOpacity="0.45" />
              </radialGradient>
            </defs>

            {/* Architectural drafting grid */}
            <g stroke="rgba(242,239,233,0.065)" strokeWidth={1}>
              {Array.from({ length: 19 }).map((_, i) => (
                <line key={`x-${i}`} x1={i * 100 + 60} y1={0} x2={i * 100 + 60} y2={960} />
              ))}
              {Array.from({ length: 10 }).map((_, i) => (
                <line key={`y-${i}`} x1={0} y1={i * 96 + 48} x2={1920} y2={i * 96 + 48} />
              ))}
            </g>

            {/* Bulkhead panel seams */}
            <g stroke="rgba(242,239,233,0.16)" strokeWidth={1}>
              <line x1={320} y1={0} x2={320} y2={665} />
              <line x1={760} y1={0} x2={760} y2={665} />
              <line x1={1220} y1={0} x2={1220} y2={665} />
              <line x1={1620} y1={0} x2={1620} y2={665} />
              <line x1={0} y1={665} x2={1920} y2={665} strokeWidth={1.5} />
            </g>

            {/* Left circular ship porthole with overcast horizon */}
            <g transform="translate(495, 315)">
              <circle cx={0} cy={0} r={128} fill="none" stroke={STEEL_LAMP.brassLamp} strokeWidth={2} strokeOpacity={0.72} />
              <circle cx={0} cy={0} r={112} fill={`url(#portholeSky-${variantSeed})`} stroke="#2B3946" strokeWidth={10} />
              <line x1={-106} y1={14} x2={106} y2={14} stroke="#3B5164" strokeWidth={1.4} opacity={0.55} />
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                  <circle
                    key={i}
                    cx={Math.cos(a) * 128}
                    cy={Math.sin(a) * 128}
                    r={3.5}
                    fill={STEEL_LAMP.brassSoft}
                  />
                );
              })}
            </g>

            {/* Volumetric amber pendant lamp cone illuminating the desk & textbook */}
            <polygon
              points="1135,192 660,720 1610,720"
              fill={`url(#cabinCone-${variantSeed})`}
            />
            <g stroke={STEEL_LAMP.brassSoft} strokeWidth={1.6} fill="none">
              <line x1={1135} y1={0} x2={1135} y2={142} strokeWidth={2} />
              <path d="M 1068 192 L 1094 142 L 1176 142 L 1202 192 Z" fill="#3B4A58" />
              <ellipse cx={1135} cy={192} rx={67} ry={9} fill="#F5D9A8" fillOpacity={0.78} />
            </g>

            {/* Crisp 1px perspective cabin desk + open hardcover medical manual */}
            <g stroke="rgba(242,239,233,0.48)" strokeWidth={1.4} fill="none">
              <polygon points="560,670 1680,670 1760,750 480,750" fill="rgba(53,69,84,0.68)" />
              <line x1={540} y1={750} x2={540} y2={920} strokeWidth={2} />
              <line x1={1700} y1={750} x2={1700} y2={920} strokeWidth={2} />
              {/* Open manual pages (Taylor's Principles silhouette) */}
              <polygon points="940,686 1135,698 1135,660 956,648" fill="#ECE5D6" fillOpacity={0.86} stroke="#C99A4E" strokeWidth={1.2} />
              <polygon points="1135,698 1330,686 1314,648 1135,660" fill="#DDD4C2" fillOpacity={0.86} stroke="#C99A4E" strokeWidth={1.2} />
              {/* Hairline text rows across manual */}
              {[0, 1, 2, 3].map((li) => (
                <g key={li} stroke="rgba(20,22,26,0.34)" strokeWidth={1}>
                  <line x1={966} y1={658 + li * 7} x2={1118} y2={668 + li * 7} />
                  <line x1={1152} y1={668 + li * 7} x2={1302} y2={658 + li * 7} />
                </g>
              ))}
              {/* Brass calipers / fountain pen */}
              <line x1={1375} y1={692} x2={1470} y2={710} stroke={STEEL_LAMP.brassBright} strokeWidth={2.2} />
              {/* Stethoscope loop */}
              <path
                d="M 790 688 C 760 645, 835 630, 865 675 C 885 705, 825 724, 804 714"
                stroke={STEEL_LAMP.brassSoft}
                strokeWidth={2}
              />
            </g>

            {/* Locked cabin door elevation on right wall */}
            <g stroke="rgba(242,239,233,0.22)" strokeWidth={1.2} fill="none">
              <rect x={1415} y={180} width={215} height={485} />
              <rect x={1435} y={200} width={175} height={445} strokeDasharray="5 5" />
              <circle cx={1452} cy={432} r={8} stroke={STEEL_LAMP.brassSoft} strokeWidth={1.6} />
              <line x1={1444} y1={432} x2={1476} y2={432} stroke={STEEL_LAMP.brassSoft} strokeWidth={2.4} />
            </g>

            {/* Minimal callout crosshair */}
            <g opacity={0.58 * drawU} stroke={STEEL_LAMP.brassSoft} strokeWidth={1} fill="none">
              <circle cx={1135} cy={676} r={44} strokeDasharray="4 4" />
              <text
                x={1135}
                y={802}
                textAnchor="middle"
                fill={STEEL_LAMP.brassSoft}
                fontFamily={FONT_MONO}
                fontSize={14}
                letterSpacing="0.2em"
              >
                SURGEON&apos;S CABIN · DECK 02
              </text>
            </g>
          </svg>
        </div>
      </AbsoluteFill>
    );
  }

  if (preset === "sickbay_or") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#3D4F60",
          backgroundImage:
            "radial-gradient(ellipse 70% 60% at 50% 42%, #596D80 0%, #3E5061 62%, #2F3F4F 100%)",
          overflow: "hidden",
          ...blurStyle,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`,
            transformOrigin: "50% 50%",
          }}
        >
          <svg width={1920} height={960} viewBox="0 0 1920 960">
            <defs>
              <linearGradient id={`orCone-${variantSeed}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F8E9C8" stopOpacity={0.34 * glowPulse} />
                <stop offset="70%" stopColor="#C99A4E" stopOpacity={0.14 * glowPulse} />
                <stop offset="100%" stopColor="#C99A4E" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Clean architectural tile grid */}
            <g stroke="rgba(242,239,233,0.08)" strokeWidth={1}>
              {Array.from({ length: 24 }).map((_, i) => (
                <line key={`ox-${i}`} x1={i * 80} y1={0} x2={i * 80} y2={960} />
              ))}
              {Array.from({ length: 12 }).map((_, i) => (
                <line key={`oy-${i}`} x1={0} y1={i * 80} x2={1920} y2={i * 80} />
              ))}
            </g>

            {/* Overhead surgical dome reflector + volumetric light shaft */}
            <polygon points="820,210 1100,210 1440,680 480,680" fill={`url(#orCone-${variantSeed})`} />
            <g stroke={STEEL_LAMP.lightInk} strokeWidth={1.5} fill="none">
              <line x1={960} y1={0} x2={960} y2={145} strokeWidth={2.5} />
              <path d="M 800 210 Q 960 118 1120 210 Z" fill="#475A6C" stroke={STEEL_LAMP.brassSoft} />
              <line x1={822} y1={210} x2={1098} y2={210} stroke="#F5E2B8" strokeWidth={3} />
            </g>

            {/* Architectural hairline operating table elevation */}
            <g stroke={STEEL_LAMP.lightInk} strokeWidth={1.5} fill="none">
              <rect x={630} y={548} width={660} height={24} fill="#ECE5D6" fillOpacity={0.86} />
              <rect x={612} y={572} width={696} height={18} fill="#465868" />
              <rect x={896} y={590} width={128} height={148} fill="#364654" />
              <line x1={836} y1={738} x2={1084} y2={738} strokeWidth={3} />
            </g>

            {/* Steel surgical instrument tray vector outline (right) */}
            <g stroke="rgba(242,239,233,0.68)" strokeWidth={1.4} fill="none">
              <line x1={1415} y1={528} x2={1665} y2={528} strokeWidth={2.2} />
              <line x1={1540} y1={528} x2={1540} y2={738} />
              <line x1={1460} y1={738} x2={1620} y2={738} strokeWidth={2} />
              {/* Instrument silhouettes */}
              <line x1={1448} y1={518} x2={1498} y2={518} stroke={STEEL_LAMP.brassBright} strokeWidth={2} />
              <line x1={1520} y1={516} x2={1566} y2={516} stroke={STEEL_LAMP.lightInk} strokeWidth={1.8} />
              <line x1={1586} y1={516} x2={1638} y2={516} stroke={STEEL_LAMP.lightInk} strokeWidth={1.8} />
            </g>

            {/* Subtle surgical crimson crosshair + ECG hairline pulse wave */}
            <g opacity={0.62 * drawU}>
              <polyline
                points="240,420 380,420 402,420 416,386 432,458 446,412 464,420 560,420"
                fill="none"
                stroke={STEEL_LAMP.surgicalCrimson}
                strokeWidth={2}
              />
              <circle cx={960} cy={520} r={42} fill="none" stroke={STEEL_LAMP.surgicalCrimson} strokeWidth={1.2} strokeDasharray="5 5" />
              <text
                x={960}
                y={816}
                textAnchor="middle"
                fill={STEEL_LAMP.lightInk}
                fontFamily={FONT_MONO}
                fontSize={16}
                letterSpacing="0.22em"
                opacity={0.76}
              >
                SICKBAY OPERATING ROOM · HMCS CAYUGA
              </text>
            </g>
          </svg>
        </div>
      </AbsoluteFill>
    );
  }

  if (preset === "prison_corridor") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#3D4C59",
          backgroundImage:
            "radial-gradient(ellipse 46% 52% at 50% 48%, #73828E 0%, #445462 56%, #2F3C47 100%)",
          overflow: "hidden",
          ...blurStyle,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`,
            transformOrigin: "50% 48%",
          }}
        >
          <svg width={1920} height={960} viewBox="0 0 1920 960">
            <defs>
              <radialGradient id={`doorGlow-${variantSeed}`} cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#F5DBA6" stopOpacity={0.92 * glowPulse} />
                <stop offset="48%" stopColor="#C99A4E" stopOpacity={0.38 * glowPulse} />
                <stop offset="100%" stopColor="#C99A4E" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* 1-point perspective corridor receding to warm sunlit Texas doorway */}
            <rect x={850} y={356} width={220} height={248} fill="#DFBA76" fillOpacity={0.62} />
            <ellipse cx={960} cy={480} rx={360} ry={290} fill={`url(#doorGlow-${variantSeed})`} />

            {/* Perspective ceiling/floor/wall convergence rays */}
            <g stroke="rgba(242,239,233,0.22)" strokeWidth={1.2}>
              <line x1={0} y1={0} x2={850} y2={356} />
              <line x1={1920} y1={0} x2={1070} y2={356} />
              <line x1={0} y1={960} x2={850} y2={604} />
              <line x1={1920} y1={960} x2={1070} y2={604} />
              <rect x={850} y={356} width={220} height={248} fill="none" stroke={STEEL_LAMP.brassSoft} strokeWidth={1.5} />
            </g>

            {/* Repeating receding cellblock steel gates */}
            {[0.12, 0.28, 0.46, 0.66, 0.84].map((p, i) => {
              const xL = lerp(0, 850, p);
              const xR = lerp(1920, 1070, p);
              const yT = lerp(0, 356, p);
              const yB = lerp(960, 604, p);
              return (
                <g key={i} stroke="rgba(28,36,44,0.68)" strokeWidth={lerp(7, 1.5, p)} fill="none">
                  <line x1={xL} y1={yT} x2={xL} y2={yB} />
                  <line x1={xR} y1={yT} x2={xR} y2={yB} />
                  <line x1={xL} y1={yT} x2={xR} y2={yT} strokeOpacity={0.35} strokeWidth={lerp(3, 1, p)} />
                  <line x1={xL} y1={yB} x2={xR} y2={yB} strokeOpacity={0.38} strokeWidth={lerp(2.5, 1, p)} />
                </g>
              );
            })}

            {/* Subtle left cell bars silhouette */}
            <g stroke="#24303B" strokeWidth={5}>
              {[120, 210, 300, 390, 470, 540, 605, 665, 715, 760].map((bx, i) => {
                const p = bx / 850;
                const yT = lerp(0, 356, p);
                const yB = lerp(960, 604, p);
                return <line key={i} x1={bx} y1={yT} x2={bx} y2={yB} strokeWidth={lerp(6, 1.8, p)} />;
              })}
            </g>

            {/* Warm floor light spill */}
            <polygon
              points="850,604 1070,604 1390,960 530,960"
              fill={STEEL_LAMP.brassSoft}
              fillOpacity={0.14 * glowPulse}
            />
            <text
              x={960}
              y={888}
              textAnchor="middle"
              fill={STEEL_LAMP.lightInk}
              fontFamily={FONT_MONO}
              fontSize={16}
              letterSpacing="0.22em"
              opacity={0.72}
            >
              TEXAS STATE PRISON · HUNTSVILLE &quot;WALLS UNIT&quot;
            </text>
          </svg>
        </div>
      </AbsoluteFill>
    );
  }

  // porthole_portal — riveted machined steel bulkhead & warm amber brass bezel
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#314252",
        backgroundImage:
          "radial-gradient(circle at 50% 50%, #44586A 0%, #2C3D4D 58%, #22303E 100%)",
        overflow: "hidden",
        ...blurStyle,
      }}
    >
      <svg width={1920} height={960} viewBox="0 0 1920 960">
        <defs>
          <radialGradient id="portCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#14110D" />
            <stop offset="72%" stopColor="#261D12" />
            <stop offset="94%" stopColor="#C99A4E" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#F5D9A8" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <g stroke="rgba(242,239,233,0.08)" strokeWidth={1}>
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={i} x1={i * 160} y1={0} x2={i * 160} y2={960} />
          ))}
        </g>
        <circle cx={960} cy={480} r={242} fill="#364654" stroke="#222E3A" strokeWidth={8} />
        <circle cx={960} cy={480} r={208} fill="none" stroke={STEEL_LAMP.brassLamp} strokeWidth={18} />
        <circle cx={960} cy={480} r={190} fill="url(#portCore)" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <circle
              key={i}
              cx={960 + Math.cos(a) * 228}
              cy={480 + Math.sin(a) * 228}
              r={8}
              fill={STEEL_LAMP.brassSoft}
              stroke="#5A421C"
              strokeWidth={2}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
