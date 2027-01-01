import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_MONO, FONT_SERIF, STEEL_LAMP, easeInOutCubic, easeOutExpo, seg } from "../demara/theme";
import { ShipCrossSection1px } from "../demara/FernRecipes";

/**
 * Fern-Style 1px Monoline Diagrams (`Diagrams1pxV4.tsx`) — Matte Obsidian `#141B24`.
 * Zero AI-box dashboards, zero glow sweeps, zero invented progress bars!
 * Exact Fern ink heights: Title 28-30px mono, hero nodes 34-44px serif, footnote 15px mono.
 */

const BG_OBS = "#141B24";
const GRID_LINE = "rgba(242,239,233,0.045)";

const GridBackdrop: React.FC<{ title: string; footnote?: string; drawU: number }> = ({
  title,
  footnote,
  drawU,
}) => (
  <>
    {Array.from({ length: 19 }).map((_, i) => (
      <line key={`vx-${i}`} x1={i * 100 + 60} y1={0} x2={i * 100 + 60} y2={960} stroke={GRID_LINE} strokeWidth={1} />
    ))}
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={`hy-${i}`} x1={0} y1={i * 96 + 48} x2={1920} y2={i * 96 + 48} stroke={GRID_LINE} strokeWidth={1} />
    ))}
    <text
      x={96}
      y={98}
      fill={STEEL_LAMP.lightInk}
      fontFamily={FONT_MONO}
      fontSize={24}
      fontWeight={700}
      letterSpacing="0.18em"
      opacity={easeOutExpo(drawU)}
    >
      {title}
    </text>
    <line x1={96} y1={122} x2={96 + 1728 * drawU} y2={122} stroke={STEEL_LAMP.steelRule} strokeWidth={1} />
    {footnote && (
      <text
        x={96}
        y={900}
        fill={STEEL_LAMP.mutedLightInk}
        fontFamily={FONT_MONO}
        fontSize={16}
        letterSpacing="0.08em"
      >
        {footnote}
      </text>
    )}
  </>
);

/* -------------------------------------------------------------------------- */
/* 1. IdentityChain1px — Real Demara alias timeline (1940s -> 1982)           */
/* -------------------------------------------------------------------------- */

export interface IdentityChain1pxProps {
  localFrame: number;
  durationFrames: number;
  step?: number;
  highlight?: "demara" | "french" | "payne" | "cyr" | "jones" | "all";
  title?: string;
  footnote?: string;
}

const IDENTITY_NODES = [
  { id: "demara", name: "FERDINAND DEMARA", sub: "1921 · Lawrence, MA", role: "No degree · High school dropout" },
  { id: "french", name: "ROBERT L. FRENCH", sub: "1940s · Washington", role: "Psychology instructor" },
  { id: "payne", name: "BRO. JOHN PAYNE", sub: "Late 1940s · Maine", role: "Catholic brother & teacher" },
  { id: "cyr", name: "DR. JOSEPH C. CYR", sub: "1951 · RCN / Korea", role: "Surgeon-Lieutenant · 16 saved" },
  { id: "jones", name: "LT. BEN W. JONES", sub: "1955 · Texas", role: "Huntsville prison lieutenant" },
] as const;

export const IdentityChain1px: React.FC<IdentityChain1pxProps> = ({
  localFrame,
  durationFrames,
  step = 4,
  highlight = "cyr",
  title = "STOLEN CREDENTIAL CHAIN · 1941–1957",
  footnote = "Source: Historical service records & contemporary press profiles",
}) => {
  const safeDur = Math.max(1, durationFrames);
  const lineU = easeInOutCubic(seg(localFrame, 2, Math.min(34, safeDur * 0.52)));
  const cardU = easeOutExpo(seg(localFrame, 0, 14));
  const xs = [225, 588, 955, 1322, 1688];
  const nodeY = 472;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_OBS, overflow: "hidden" }}>
      <svg width={1920} height={960} viewBox="0 0 1920 960">
        <GridBackdrop title={title} footnote={footnote} drawU={cardU} />

        {/* Horizontal 1px timeline rail */}
        <line
          x1={xs[0]}
          y1={nodeY}
          x2={xs[0] + (xs[4] - xs[0]) * lineU}
          y2={nodeY}
          stroke={STEEL_LAMP.brassLamp}
          strokeWidth={1.6}
        />

        {IDENTITY_NODES.map((n, idx) => {
          const isReached = idx < step;
          const isLit = highlight === "all" || highlight === n.id;
          const cx = xs[idx];
          const delayF = 4 + idx * 5;
          const nodeOp = easeOutExpo(seg(localFrame, delayF, delayF + 12)) * (isLit ? 1 : isReached ? 0.72 : 0.48);
          const above = idx % 2 === 0;
          const stemY2 = above ? nodeY - 122 : nodeY + 122;
          const accent = n.id === "cyr" && isLit ? STEEL_LAMP.surgicalCrimson : STEEL_LAMP.brassBright;

          return (
            <g key={n.id} opacity={nodeOp}>
              <line x1={cx} y1={nodeY} x2={cx} y2={stemY2} stroke={isLit ? accent : STEEL_LAMP.steelRule} strokeWidth={1.2} />
              <circle
                cx={cx}
                cy={nodeY}
                r={isLit ? 14 : 9}
                fill={isLit ? accent : BG_OBS}
                stroke={isLit ? accent : STEEL_LAMP.brassLamp}
                strokeWidth={2}
              />
              {isLit && (
                <circle cx={cx} cy={nodeY} r={24} fill="none" stroke={accent} strokeWidth={1} opacity={0.55} />
              )}
              <text
                x={cx}
                y={above ? stemY2 - 58 : stemY2 + 34}
                textAnchor="middle"
                fill={STEEL_LAMP.brassSoft}
                fontFamily={FONT_MONO}
                fontSize={16}
                letterSpacing="0.1em"
              >
                {n.sub}
              </text>
              <text
                x={cx}
                y={above ? stemY2 - 28 : stemY2 + 68}
                textAnchor="middle"
                fill={STEEL_LAMP.lightInk}
                fontFamily={FONT_SERIF}
                fontSize={24}
                fontWeight={700}
              >
                {n.name}
              </text>
              <text
                x={cx}
                y={above ? stemY2 - 6 : stemY2 + 94}
                textAnchor="middle"
                fill={STEEL_LAMP.mutedLightInk}
                fontFamily={FONT_MONO}
                fontSize={14}
              >
                {n.role}
              </text>
            </g>
          );
        })}

        {/* Quiet verification warning strip at bottom */}
        <text
          x={960}
          y={802}
          textAnchor="middle"
          fill={STEEL_LAMP.mutedLightInk}
          fontFamily={FONT_MONO}
          fontSize={18}
          letterSpacing="0.16em"
          opacity={easeOutExpo(seg(localFrame, 16, 30))}
        >
          {highlight === "cyr"
            ? "BACKGROUND CHECKS PERFORMED: 0"
            : highlight === "all"
              ? "FOUR INSTITUTIONS · ZERO INDEPENDENT VERIFICATIONS"
              : "BORROWED PAPER · CONFIDENT DELIVERY"}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. WartimeTriageTimeline1px — Clean 1px causal schematic for 1951 surgery  */
/* -------------------------------------------------------------------------- */

export interface WartimeTriageTimeline1pxProps {
  localFrame: number;
  durationFrames: number;
  phase?: string;
  count?: number;
  title?: string;
  footnote?: string;
}

const PHASE_STEPS: Record<string, Array<{ tag: string; head: string; detail: string; accent?: boolean }>> = {
  question: [
    { tag: "TRAINING", head: "0 YEARS", detail: "Never attended medical school" },
    { tag: "POSITION", head: "SURGEON-LT.", detail: "HMCS Cayuga · Royal Canadian Navy" },
    { tag: "AUTUMN 1951", head: "16–19 MEN", detail: "Wounded boarded under fire", accent: true },
  ],
  shortcut: [
    { tag: "NORMAL PATH", head: "10 YEARS", detail: "B.Sc. → M.D. → Residency → Board" },
    { tag: "DEMARA PATH", head: "DAYS", detail: "Copied Dr. Joseph Cyr's certificates", accent: true },
    { tag: "RESULT", head: "COMMISSIONED", detail: "Sent directly to Pacific Fleet" },
  ],
  shortage: [
    { tag: "1950–1951", head: "KOREA WAR", detail: "Active destroyer patrols off coast" },
    { tag: "STAFF GAP", head: "CRITICAL", detail: "Few licensed doctors volunteering", accent: true },
    { tag: "ENLISTMENT", head: "FAST-TRACK", detail: "Credentials accepted face-value" },
  ],
  wave: [
    { tag: "09:00", head: "SAMPAN ARRIVES", detail: "Korean guerrillas under shellfire" },
    { tag: "TRIAGE", head: "16+ WOUNDED", detail: "Shrapnel · chest · gunshot wounds", accent: true },
    { tag: "ONLY DOCTOR", head: "F. DEMARA", detail: "No surgeon within hours" },
  ],
  penicillin: [
    { tag: "STEP 01", head: "PENICILLIN", detail: "Injected to stabilize infections" },
    { tag: "STEP 02", head: "LOCKED CABIN", detail: "Speed-read Taylor's textbook", accent: true },
    { tag: "STEP 03", head: "OPERATE", detail: "Directed trained sickbay staff" },
  ],
  operating: [
    { tag: "PROCEDURE A", head: "SHRAPNEL", detail: "Removed with forceps & ligature" },
    { tag: "PROCEDURE B", head: "CHEST WOUND", detail: "Bullet inches from pericardium", accent: true },
    { tag: "OUTCOME", head: "0 DEATHS", detail: "Every casualty survived day" },
  ],
  unbelievable: [
    { tag: "SHIP LOG", head: "16 SAVED", detail: "Captain Plomer praised his surgeon" },
    { tag: "OTTAWA WIRE", head: "IMPOSTOR", detail: "Real Dr. Cyr read the news in NB", accent: true },
    { tag: "DILEMMA", head: "COVER-UP", detail: "Quiet discharge avoided scandal" },
  ],
  record: [
    { tag: "DUTY", head: "MODEL GUARD", detail: "Zero infractions at Huntsville" },
    { tag: "PROMOTION", head: "LIEUTENANT", detail: "Put in charge of prison wing" },
    { tag: "EXPOSURE", head: "LIFE 1952", detail: "Inmate recognized his photo", accent: true },
  ],
  zero_profit: [
    { tag: "THEFT", head: "$0 STOLEN", detail: "Never emptied an institutional vault" },
    { tag: "ESPIONAGE", head: "NONE", detail: "No foreign intelligence ties" },
    { tag: "MOTIVE", head: "STATUS", detail: "Wanted respect the real CV denied", accent: true },
  ],
};

export const WartimeTriageTimeline1px: React.FC<WartimeTriageTimeline1pxProps> = ({
  localFrame,
  durationFrames,
  phase = "wave",
  title = "OPERATIONAL RECORD · 1951",
  footnote = "Source: Royal Canadian Navy service accounts & press archives",
}) => {
  const safeDur = Math.max(1, durationFrames);
  const steps = PHASE_STEPS[phase] ?? PHASE_STEPS.wave;
  const drawU = easeInOutCubic(seg(localFrame, 0, Math.min(28, safeDur * 0.45)));
  const xs = [360, 960, 1560];

  return (
    <AbsoluteFill style={{ backgroundColor: BG_OBS, overflow: "hidden" }}>
      <svg width={1920} height={960} viewBox="0 0 1920 960">
        <GridBackdrop title={title} footnote={footnote} drawU={drawU} />

        {/* Hairline connector */}
        <line x1={360} y1={485} x2={360 + 1200 * drawU} y2={485} stroke={STEEL_LAMP.brassLamp} strokeWidth={1.5} strokeDasharray="8 6" />

        {steps.map((s, idx) => {
          const cx = xs[idx];
          const op = easeOutExpo(seg(localFrame, 4 + idx * 7, 16 + idx * 7));
          const color = s.accent ? STEEL_LAMP.surgicalCrimson : STEEL_LAMP.brassBright;
          return (
            <g key={s.tag} opacity={op}>
              <line x1={cx - 170} y1={370} x2={cx + 170} y2={370} stroke={color} strokeWidth={2} />
              <circle cx={cx} cy={485} r={8} fill={color} />
              <text
                x={cx}
                y={346}
                textAnchor="middle"
                fill={color}
                fontFamily={FONT_MONO}
                fontSize={18}
                fontWeight={700}
                letterSpacing="0.18em"
              >
                {s.tag}
              </text>
              <text
                x={cx}
                y={442}
                textAnchor="middle"
                fill={STEEL_LAMP.lightInk}
                fontFamily={FONT_SERIF}
                fontSize={58}
                fontWeight={700}
              >
                {s.head}
              </text>
              <text
                x={cx}
                y={550}
                textAnchor="middle"
                fill={STEEL_LAMP.mutedLightInk}
                fontFamily={FONT_MONO}
                fontSize={18}
              >
                {s.detail}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export { ShipCrossSection1px };
