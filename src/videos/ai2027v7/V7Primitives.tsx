import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  staticFile,
  useVideoConfig,
} from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  clamp01,
  easeOutCubic,
  seg,
} from "../../lib/nitish-doc";

const PAPER_BG = "#F4EFE6";
const PAPER_INK = "#14161A";
const PAPER_MUTED = "#5C5852";
const PAPER_RULE = "rgba(20, 22, 26, 0.16)";
const DARK_BG = "#0D1016";
const DARK_INK = "#F5F2EB";
const DARK_MUTED = "#9CA3AF";
const ACCENT_RED = "#C81E2B";
const ACCENT_AMBER = "#C97A0A";
const ACCENT_GREEN = "#15803D";
const MARK_YELLOW = "rgba(250, 204, 21, 0.88)";
const MARK_RED = "rgba(225, 29, 72, 0.34)";

const TEXT_SHADOW = "0 2px 10px rgba(0,0,0,0.88), 0 6px 26px rgba(0,0,0,0.72)";

const PaperGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.032 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "multiply" }}>
    <Img
      src={staticFile("ai2027/img/film_grain.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  </AbsoluteFill>
);

const SafeCardShell: React.FC<{
  dark?: boolean;
  eyebrow: string;
  headline: string;
  source?: string;
  accent?: string;
  children: React.ReactNode;
}> = ({ dark = false, eyebrow, headline, source, accent = ACCENT_RED, children }) => {
  const bg = dark ? DARK_BG : PAPER_BG;
  const ink = dark ? DARK_INK : PAPER_INK;
  const muted = dark ? DARK_MUTED : PAPER_MUTED;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: ink,
        padding: "70px 92px 62px 92px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {!dark && <PaperGrain opacity={0.038} />}
      {dark && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 90% 80% at 50% 45%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.45) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
          <div style={{ width: 28, height: 3, backgroundColor: accent }} />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: accent,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 54,
            lineHeight: 1.06,
            fontWeight: 700,
            color: ink,
            maxWidth: 1640,
            letterSpacing: "-0.015em",
          }}
        >
          {headline}
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 2, flex: 1, display: "flex", alignItems: "center", marginTop: 20, marginBottom: 16 }}>
        {children}
      </div>

      {source ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            borderTop: `1px solid ${dark ? "rgba(255,255,255,0.12)" : PAPER_RULE}`,
            paddingTop: 12,
            fontFamily: FONT_MONO,
            fontSize: 17,
            letterSpacing: "0.06em",
            color: muted,
          }}
        >
          {source}
        </div>
      ) : (
        <div style={{ height: 10 }} />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. Rock-steady Full-Bleed Moving Video Cut (NO bottom caption bar spam!)   */
/* -------------------------------------------------------------------------- */
export const V7VideoCut: React.FC<{
  src: string;
  localFrame: number;
  durationFrames: number;
  startSec?: number;
  playbackRate?: number;
  filter?: string;
  scaleTo?: number;
  vertical?: boolean;
  bareWord?: {
    text: string;
    size?: number;
    color?: string;
    position?: "center" | "top-left" | "bottom-right" | "top-center";
    serif?: boolean;
    appearFrac?: number;
  };
  courtesy?: string;
  isSoundbite?: boolean;
  sbSpeaker?: string;
  sbSource?: string;
  wash?: "none" | "dark" | "crimson" | "cool" | "warm";
}> = ({
  src,
  localFrame,
  durationFrames,
  startSec = 0,
  playbackRate = 1,
  filter = "contrast(1.05) saturate(1.04)",
  scaleTo = 1.032,
  vertical = false,
  bareWord,
  courtesy,
  isSoundbite = false,
  sbSpeaker,
  sbSource,
  wash = "none",
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  // Subtle, rock-steady cinema glide (1.00 -> 1.032 max) — kills screensaver churn!
  const sc = isSoundbite ? 1.0 : 1.0 + (scaleTo - 1.0) * easeOutCubic(t);
  const startFrom = Math.round(startSec * fps);

  const washStyle: Record<string, string | undefined> = {
    none: undefined,
    dark: "rgba(5,8,14,0.34)",
    crimson: "linear-gradient(135deg, rgba(160,18,28,0.28) 0%, rgba(12,8,14,0.42) 100%)",
    cool: "linear-gradient(135deg, rgba(14,42,68,0.24) 0%, rgba(6,10,16,0.30) 100%)",
    warm: "linear-gradient(135deg, rgba(180,115,25,0.20) 0%, rgba(18,12,8,0.24) 100%)",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }}>
      {vertical ? (
        <>
          <AbsoluteFill style={{ opacity: 0.45 }}>
            <OffthreadVideo
              src={staticFile(src)}
              muted
              startFrom={startFrom}
              playbackRate={playbackRate}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(26px) brightness(0.55)",
                transform: "scale(1.14)",
              }}
            />
          </AbsoluteFill>
          <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ height: "96%", aspectRatio: "9 / 16", overflow: "hidden", boxShadow: "0 0 70px rgba(0,0,0,0.85)" }}>
              <OffthreadVideo
                src={staticFile(src)}
                muted
                startFrom={startFrom}
                playbackRate={playbackRate}
                style={{ width: "100%", height: "100%", objectFit: "cover", filter }}
              />
            </div>
          </AbsoluteFill>
        </>
      ) : (
        <AbsoluteFill style={{ transform: `scale(${sc.toFixed(4)})`, transformOrigin: "50% 50%" }}>
          <OffthreadVideo
            src={staticFile(src)}
            muted
            startFrom={startFrom}
            playbackRate={playbackRate}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter }}
          />
        </AbsoluteFill>
      )}

      {washStyle[wash] && (
        <AbsoluteFill style={{ background: washStyle[wash], pointerEvents: "none" }} />
      )}

      {bareWord && localFrame >= safeDur * (bareWord.appearFrac ?? 0) && (
        <>
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse 68% 48% at 50% 50%, rgba(5,7,12,0.74) 0%, rgba(5,7,12,0.38) 54%, rgba(5,7,12,0) 100%)",
              pointerEvents: "none",
              opacity: easeOutCubic(seg(localFrame - safeDur * (bareWord.appearFrac ?? 0), 0, 8)),
            }}
          />
          <AbsoluteFill
            style={{
              padding: "76px 96px",
              display: "flex",
              pointerEvents: "none",
              alignItems:
                bareWord.position === "top-left" || bareWord.position === "top-center"
                  ? "flex-start"
                  : bareWord.position === "bottom-right"
                    ? "flex-end"
                    : "center",
              justifyContent:
                bareWord.position === "top-left"
                  ? "flex-start"
                  : bareWord.position === "bottom-right"
                    ? "flex-end"
                    : "center",
            }}
          >
            <div
              style={{
                fontFamily: bareWord.serif !== false ? FONT_SERIF : FONT_CONDENSED,
                fontSize: bareWord.size ?? 116,
                fontWeight: 700,
                letterSpacing: bareWord.serif !== false ? "-0.02em" : "0.06em",
                color: bareWord.color ?? "#FFFFFF",
                textShadow: TEXT_SHADOW,
                opacity: easeOutCubic(seg(localFrame - safeDur * (bareWord.appearFrac ?? 0), 0, 8)),
                textAlign: bareWord.position === "top-left" ? "left" : "center",
              }}
            >
              {bareWord.text}
            </div>
          </AbsoluteFill>
        </>
      )}

      {isSoundbite && sbSpeaker && (
        <div
          style={{
            position: "absolute",
            left: 72,
            bottom: 64,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 20px",
            backgroundColor: "rgba(10, 12, 16, 0.78)",
            borderLeft: `4px solid ${COLORS.tungstenBright}`,
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 700, color: "#FFFFFF" }}>
              {sbSpeaker}
            </div>
            {sbSource && (
              <div style={{ fontFamily: FONT_MONO, fontSize: 12, letterSpacing: "0.08em", color: "rgba(255,255,255,0.72)", marginTop: 2 }}>
                {sbSource}
              </div>
            )}
          </div>
        </div>
      )}

      {courtesy && !isSoundbite && (
        <div
          style={{
            position: "absolute",
            right: 40,
            bottom: 26,
            fontFamily: FONT_MONO,
            fontSize: 11,
            letterSpacing: "0.1em",
            color: "rgba(255,255,255,0.62)",
            textShadow: "0 1px 4px rgba(0,0,0,0.9)",
          }}
        >
          {courtesy}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Large 75%-Height Phone Proof (Fixes V6's tiny coffin in black void!)    */
/* -------------------------------------------------------------------------- */
export const V7PhoneProof: React.FC<{
  videoSrc: string;
  backdropSrc: string;
  localFrame: number;
  durationFrames: number;
  notifications?: string[];
}> = ({ videoSrc, backdropSrc, localFrame, durationFrames, notifications = [] }) => {
  const showPop = notifications.length > 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#14161C", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.48 }}>
        <OffthreadVideo
          src={staticFile(backdropSrc)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(32px) brightness(0.75) saturate(1.1)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 68 }}>
        <div
          style={{
            height: "84%",
            aspectRatio: "9 / 19",
            borderRadius: 42,
            border: "10px solid #121318",
            boxShadow: "0 30px 90px rgba(0,0,0,0.75)",
            overflow: "hidden",
            backgroundColor: "#000",
            position: "relative",
          }}
        >
          <OffthreadVideo
            src={staticFile(videoSrc)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", width: 92, height: 22, borderRadius: 12, backgroundColor: "#0A0B0E" }} />
        </div>

        {showPop && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 520 }}>
            {notifications.map((note, i) => {
              const appear = easeOutCubic(seg(localFrame, Math.round(durationFrames * (0.12 + i * 0.16)), 10));
              return (
                <div
                  key={note}
                  style={{
                    backgroundColor: "rgba(255,255,255,0.94)",
                    color: "#111317",
                    padding: "20px 26px",
                    borderRadius: 18,
                    boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
                    fontFamily: FONT_BODY,
                    fontSize: 24,
                    fontWeight: 600,
                    opacity: appear,
                    transform: `translateY(${((1 - appear) * 18).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: "#64748B", marginBottom: 4, letterSpacing: "0.08em" }}>
                    COMMENT · JUST NOW
                  </div>
                  {note}
                </div>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Real Moving Will Smith Spaghetti 2023 vs 2026 Split (User Requested!)   */
/* -------------------------------------------------------------------------- */
export const V7WillSmithCompare: React.FC<{
  mode: "2023" | "2026" | "split";
  localFrame: number;
  durationFrames: number;
}> = ({ mode }) => {
  const panel = (yr: string, src: string, cropWatermark: boolean, accent: string) => (
    <div style={{ flex: 1, height: "100%", position: "relative", overflow: "hidden", backgroundColor: "#0A0C10" }}>
      <OffthreadVideo
        src={staticFile(src)}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          // Gently trim faint bottom watermark off 2023 square meme without distorting face!
          objectPosition: cropWatermark ? "50% 18%" : "50% 50%",
          transform: cropWatermark ? "scale(1.16)" : "scale(1.02)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 52,
          fontFamily: FONT_SERIF,
          fontSize: 68,
          fontWeight: 700,
          color: "#FFFFFF",
          textShadow: TEXT_SHADOW,
          borderBottom: `4px solid ${accent}`,
          paddingBottom: 4,
        }}
      >
        {yr}
      </div>
    </div>
  );

  if (mode === "2023") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#090B0E" }}>
        <AbsoluteFill style={{ opacity: 0.42 }}>
          <OffthreadVideo
            src={staticFile("ai2027/video/v8_willsmith_2023_crop.mp4")}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(28px) brightness(0.6)" }}
          />
        </AbsoluteFill>
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ height: "86%", aspectRatio: "768 / 650", overflow: "hidden", boxShadow: "0 24px 80px rgba(0,0,0,0.85)", position: "relative" }}>
            <OffthreadVideo
              src={staticFile("ai2027/video/v8_willsmith_2023_crop.mp4")}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%", transform: "scale(1.06)" }}
            />
          </div>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 64, left: 88, fontFamily: FONT_SERIF, fontSize: 82, fontWeight: 700, color: "#FFFFFF", textShadow: TEXT_SHADOW, borderBottom: `5px solid ${ACCENT_RED}` }}>
          2023
        </div>
      </AbsoluteFill>
    );
  }
  if (mode === "2026") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#090B0E" }}>
        <OffthreadVideo src={staticFile("ai2027/video/willsmith_2026.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", top: 64, left: 88, fontFamily: FONT_SERIF, fontSize: 82, fontWeight: 700, color: "#FFFFFF", textShadow: TEXT_SHADOW, borderBottom: "5px solid #22C55E" }}>
          2026
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", gap: 6, backgroundColor: "#050608" }}>
      {panel("2023", "ai2027/video/v8_willsmith_2023_crop.mp4", true, ACCENT_RED)}
      {panel("2026", "ai2027/video/willsmith_2026.mp4", false, "#22C55E")}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Title / Chapter / Bare Impact Cards (Rock-Steady!)                      */
/* -------------------------------------------------------------------------- */
export const V7TitleSlate: React.FC<{
  main: string;
  sub?: string;
  numeral?: string;
  accent?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ main, sub, numeral, accent = ACCENT_AMBER, localFrame }) => {
  const op = easeOutCubic(seg(localFrame, 0, 10));
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#080A0F",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 96,
      }}
    >
      <div style={{ opacity: op, textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 28 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: numeral ? 124 : 186, fontWeight: 700, color: "#F6F3EC", letterSpacing: "-0.02em", lineHeight: 0.95 }}>
            {main}
          </span>
          {numeral && (
            <span
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 148,
                fontWeight: 900,
                color: "transparent",
                WebkitTextStroke: `3px ${accent}`,
                lineHeight: 0.9,
              }}
            >
              {numeral}
            </span>
          )}
        </div>
        <div style={{ width: 120 * op, height: 3, backgroundColor: accent, margin: "24px auto 0 auto" }} />
        {sub && (
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, letterSpacing: "0.18em", color: "rgba(246,243,236,0.68)", marginTop: 22, textTransform: "uppercase" }}>
            {sub}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. FT/Vox Matte Print-Editorial Charts (Zero Clipping, Zero Neon!)         */
/* -------------------------------------------------------------------------- */
export const V7AdpChart: React.FC<{ localFrame: number; durationFrames: number }> = ({ localFrame, durationFrames }) => {
  const p = easeOutCubic(seg(localFrame, 4, Math.max(20, durationFrames * 0.65)));
  return (
    <SafeCardShell
      eyebrow="STANFORD × ADP PAYROLL DATA · AUG 2026"
      headline="Entry-level hiring fell 19% while older cohorts stayed steady"
      source="SOURCE: Brynjolfsson et al., Stanford Digital Economy Lab / ADP Payroll Records (Aug 2026)"
      accent={ACCENT_RED}
    >
      <svg width="100%" height="560" viewBox="0 0 1560 560" style={{ overflow: "visible" }}>
        {[10, 0, -10, -20].map((v, i) => {
          const y = 90 + i * 130;
          return (
            <g key={v}>
              <line x1={90} y1={y} x2={1480} y2={y} stroke={v === 0 ? "rgba(20,22,26,0.45)" : PAPER_RULE} strokeWidth={v === 0 ? 2 : 1} />
              <text x={70} y={y + 6} textAnchor="end" fontFamily={FONT_MONO} fontSize={20} fill={PAPER_MUTED}>
                {v > 0 ? `+${v}%` : `${v}%`}
              </text>
            </g>
          );
        })}
        {/* 30s-40s steady gray curve */}
        <path
          d="M 110 220 C 380 205, 680 198, 980 185 S 1320 175, 1460 170"
          fill="none"
          stroke="#64748B"
          strokeWidth={5}
          strokeDasharray={1500}
          strokeDashoffset={1500 * (1 - p)}
        />
        <text x={1460} y={146} textAnchor="end" fontFamily={FONT_BODY} fontSize={26} fontWeight={700} fill="#475569" opacity={clamp01((p - 0.5) * 3)}>
          Ages 30–49 · Steady
        </text>
        {/* 22-25 exposed crimson drop */}
        <path
          d="M 110 220 C 360 228, 620 265, 860 330 S 1220 432, 1460 467"
          fill="none"
          stroke={ACCENT_RED}
          strokeWidth={7}
          strokeDasharray={1550}
          strokeDashoffset={1550 * (1 - p)}
        />
        <circle cx={1460} cy={467} r={11} fill={ACCENT_RED} opacity={clamp01((p - 0.72) * 4)} />
        <text x={1460} y={518} textAnchor="end" fontFamily={FONT_CONDENSED} fontSize={44} fontWeight={900} fill={ACCENT_RED} opacity={clamp01((p - 0.65) * 3)}>
          -19%  ·  Ages 22–25 (AI-Exposed)
        </text>
      </svg>
    </SafeCardShell>
  );
};

export const V7ImfChart: React.FC<{ localFrame: number; durationFrames: number }> = ({ localFrame, durationFrames }) => {
  const p = easeOutCubic(seg(localFrame, 2, Math.max(18, durationFrames * 0.6)));
  const bars = [
    { label: "Global Workforce", pct: 40, color: "#64748B" },
    { label: "Advanced Economies", pct: 60, color: ACCENT_RED },
  ];
  return (
    <SafeCardShell
      eyebrow="IMF GLOBAL LABOR ASSESSMENT"
      headline="60% of jobs in advanced economies sit in AI's exposure zone"
      source="SOURCE: International Monetary Fund Staff Discussion Note — Gen-AI and the Future of Work"
      accent={ACCENT_RED}
    >
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 68, padding: "0 20px" }}>
        {bars.map((b) => (
          <div key={b.label} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontFamily: FONT_BODY, fontSize: 30, fontWeight: 700, color: PAPER_INK }}>{b.label}</span>
              <span style={{ fontFamily: FONT_CONDENSED, fontSize: 64, fontWeight: 900, color: b.color }}>{Math.round(b.pct * p)}%</span>
            </div>
            <div style={{ width: "100%", height: 54, backgroundColor: "rgba(20,22,26,0.08)", position: "relative" }}>
              <div style={{ width: `${b.pct * p}%`, height: "100%", backgroundColor: b.color }} />
            </div>
          </div>
        ))}
      </div>
    </SafeCardShell>
  );
};

export const V7MetrChart: React.FC<{ mode: "horizon" | "doubling"; localFrame: number; durationFrames: number }> = ({
  mode,
  localFrame,
  durationFrames,
}) => {
  const p = easeOutCubic(seg(localFrame, 4, Math.max(20, durationFrames * 0.65)));
  return (
    <SafeCardShell
      eyebrow="METR AUTONOMOUS TASK BENCHMARK · 2023–2026"
      headline={mode === "horizon" ? "Autonomous coding grew from 4 minutes to 5+ hours" : "Capability doubling time collapsed from 7 months to 89 days"}
      source="SOURCE: METR Autonomous Software Engineering Time-Horizon Evaluations (50% success rate)"
      accent={ACCENT_AMBER}
    >
      {mode === "horizon" ? (
        <svg width="100%" height="540" viewBox="0 0 1560 540">
          {[0, 2, 4, 6].map((h, i) => {
            const y = 460 - i * 120;
            return (
              <g key={h}>
                <line x1={110} y1={y} x2={1470} y2={y} stroke={PAPER_RULE} strokeWidth={1.5} />
                <text x={92} y={y + 7} textAnchor="end" fontFamily={FONT_MONO} fontSize={20} fill={PAPER_MUTED}>{h} hr</text>
              </g>
            );
          })}
          <path
            d="M 160 455 C 520 450, 860 420, 1140 300 S 1350 175, 1420 140"
            fill="none"
            stroke={ACCENT_AMBER}
            strokeWidth={7}
            strokeDasharray={1500}
            strokeDashoffset={1500 * (1 - p)}
          />
          <circle cx={160} cy={455} r={9} fill={PAPER_INK} />
          <text x={160} y={505} textAnchor="middle" fontFamily={FONT_MONO} fontSize={18} fill={PAPER_INK}>2023 · GPT-4 (4–5 min)</text>
          <circle cx={1420} cy={140} r={12} fill={ACCENT_AMBER} opacity={clamp01((p - 0.6) * 3)} />
          <text x={1395} y={108} textAnchor="end" fontFamily={FONT_CONDENSED} fontSize={46} fontWeight={900} fill={ACCENT_AMBER} opacity={clamp01((p - 0.55) * 3)}>
            5+ HOURS (2026)
          </text>
        </svg>
      ) : (
        <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-around", padding: "20px 60px" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: PAPER_MUTED, letterSpacing: "0.1em" }}>2019–2023 DOUBLING</div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 130, fontWeight: 700, color: "#64748B", lineHeight: 1.05 }}>7 mo</div>
          </div>
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 96, color: ACCENT_AMBER, fontWeight: 900 }}>→</div>
          <div style={{ textAlign: "center", opacity: easeOutCubic(seg(localFrame, 6, 14)) }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: ACCENT_RED, letterSpacing: "0.1em", fontWeight: 700 }}>2024–2026 DOUBLING</div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 152, fontWeight: 700, color: ACCENT_RED, lineHeight: 1.0 }}>89 days</div>
          </div>
        </div>
      )}
    </SafeCardShell>
  );
};

export const V7WhartonChart: React.FC<{ stage: "drop" | "coach"; localFrame: number; durationFrames: number }> = ({
  stage,
  localFrame,
  durationFrames,
}) => {
  const p = easeOutCubic(seg(localFrame, 2, Math.max(18, durationFrames * 0.6)));
  const zeroY = 390;
  const scale = 2.05;
  const cols =
    stage === "drop"
      ? [
          { label: "Practice w/ Plain AI", val: 48, color: "#64748B" },
          { label: "Real Exam (AI Removed)", val: -17, color: ACCENT_RED },
        ]
      : [
          { label: "Practice w/ Plain AI", val: 48, color: "#94A3B8" },
          { label: "Real Exam (Plain AI)", val: -17, color: ACCENT_RED },
          { label: "Coach Mode (Hints Only)", val: 127, color: ACCENT_GREEN },
        ];
  return (
    <SafeCardShell
      eyebrow="WHARTON × PNAS FIELD TRIAL · ~1,000 STUDENTS IN TURKEY"
      headline={stage === "drop" ? "+48% in practice — then 17% worse without the screen" : "Strict hint-only coaching jumped +127% with zero exam drop"}
      source="SOURCE: Bastani et al., PNAS — Generative AI Can Harm Learning (Controlled Field Study, Turkey)"
      accent={stage === "drop" ? ACCENT_RED : ACCENT_GREEN}
    >
      <svg width="100%" height="560" viewBox="0 0 1560 560">
        <line x1={80} y1={zeroY} x2={1480} y2={zeroY} stroke={PAPER_INK} strokeWidth={2.5} />
        <text x={68} y={zeroY + 6} textAnchor="end" fontFamily={FONT_MONO} fontSize={20} fill={PAPER_INK}>0%</text>
        {cols.map((c, idx) => {
          const w = 220;
          const step = 1360 / cols.length;
          const x = 100 + idx * step + (step - w) / 2;
          const h = Math.abs(c.val) * scale * p;
          const y = c.val >= 0 ? zeroY - h : zeroY;
          return (
            <g key={c.label}>
              <rect x={x} y={y} width={w} height={Math.max(2, h)} fill={c.color} />
              <text
                x={x + w / 2}
                y={c.val >= 0 ? y - 16 : y + h + 46}
                textAnchor="middle"
                fontFamily={FONT_CONDENSED}
                fontSize={52}
                fontWeight={900}
                fill={c.color}
              >
                {c.val > 0 ? `+${Math.round(c.val * p)}%` : `${Math.round(c.val * p)}%`}
              </text>
              <text
                x={x + w / 2}
                y={c.val >= 0 ? zeroY + 42 : zeroY - 18}
                textAnchor="middle"
                fontFamily={FONT_BODY}
                fontSize={22}
                fontWeight={700}
                fill={PAPER_INK}
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
    </SafeCardShell>
  );
};

export const V7DonutChart: React.FC<{ localFrame: number; durationFrames: number }> = ({ localFrame, durationFrames }) => {
  const p = easeOutCubic(seg(localFrame, 2, Math.max(18, durationFrames * 0.6)));
  const r = 155;
  const c = 2 * Math.PI * r;
  return (
    <SafeCardShell
      eyebrow="CORPORATE AI DEPLOYMENT AUDIT"
      headline="77% of AI rollouts break on workflow & data — not the model"
      source="SOURCE: Stanford Business AI Deployment Review"
      accent={ACCENT_AMBER}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", width: "100%", gap: 48 }}>
        <svg width={400} height={400} viewBox="0 0 400 400">
          <circle cx={200} cy={200} r={r} fill="none" stroke="rgba(20,22,26,0.12)" strokeWidth={34} />
          <circle
            cx={200}
            cy={200}
            r={r}
            fill="none"
            stroke={ACCENT_AMBER}
            strokeWidth={34}
            strokeDasharray={`${c * 0.77 * p} ${c}`}
            transform="rotate(-90 200 200)"
          />
          <text x={200} y={208} textAnchor="middle" fontFamily={FONT_SERIF} fontSize={86} fontWeight={700} fill={PAPER_INK}>
            {Math.round(77 * p)}%
          </text>
          <text x={200} y={248} textAnchor="middle" fontFamily={FONT_MONO} fontSize={15} letterSpacing="0.1em" fill={PAPER_MUTED}>
            WORKFLOW &amp; DATA
          </text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 30, maxWidth: 820 }}>
          {["Messy underlying records", "Broken hand-off workflows", "Blind trust with zero verification"].map((txt, i) => (
            <div key={txt} style={{ borderLeft: `4px solid ${i === 2 ? ACCENT_RED : ACCENT_AMBER}`, paddingLeft: 24, fontFamily: FONT_SERIF, fontSize: 40, color: PAPER_INK, opacity: easeOutCubic(seg(localFrame, i * 10, 12)) }}>
              {txt}
            </div>
          ))}
        </div>
      </div>
    </SafeCardShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Dual-Theme Editorial Press Card (Highlighter Sweep, Safe Margins!)      */
/* -------------------------------------------------------------------------- */
export const V7PressCard: React.FC<{
  dark?: boolean;
  masthead: string;
  date: string;
  headline: string;
  bodyBefore: string;
  highlight: string;
  bodyAfter?: string;
  redFlag?: boolean;
  portraitSrc?: string;
  portraitName?: string;
  bgVideoSrc?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ dark = false, masthead, date, headline, bodyBefore, highlight, bodyAfter = "", redFlag = false, portraitSrc, portraitName, bgVideoSrc, localFrame, durationFrames }) => {
  const hlProg = easeOutCubic(seg(localFrame, Math.round(durationFrames * 0.18), 22));
  return (
    <AbsoluteFill style={{ backgroundColor: dark ? "#0B0D12" : PAPER_BG, overflow: "hidden" }}>
      {bgVideoSrc && (
        <AbsoluteFill style={{ opacity: dark ? 0.18 : 0.08 }}>
          <OffthreadVideo src={staticFile(bgVideoSrc)} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1)" }} />
        </AbsoluteFill>
      )}
      {!dark && <PaperGrain opacity={0.04} />}
      <AbsoluteFill style={{ padding: "88px 124px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 60 }}>
        <div style={{ flex: 1, color: dark ? DARK_INK : PAPER_INK }}>
          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${dark ? "rgba(255,255,255,0.28)" : "rgba(20,22,26,0.32)"}`, paddingBottom: 14, marginBottom: 28 }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 800, letterSpacing: "0.14em" }}>{masthead}</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: dark ? DARK_MUTED : PAPER_MUTED }}>{date}</span>
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 58, lineHeight: 1.08, fontWeight: 700, marginBottom: 30 }}>
            {headline}
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 32, lineHeight: 1.5, color: dark ? "rgba(245,242,235,0.9)" : "#27272A" }}>
            {bodyBefore}{" "}
            <span
              style={{
                background: redFlag
                  ? `linear-gradient(90deg, ${MARK_RED} ${hlProg * 100}%, transparent ${hlProg * 100}%)`
                  : `linear-gradient(90deg, ${MARK_YELLOW} ${hlProg * 100}%, transparent ${hlProg * 100}%)`,
                color: redFlag ? (dark ? "#FECDD3" : "#881337") : "#111317",
                padding: "2px 8px",
                fontWeight: 700,
              }}
            >
              {highlight}
            </span>{" "}
            {bodyAfter}
          </div>
        </div>
        {portraitSrc && (
          <div style={{ width: 320, flexShrink: 0, textAlign: "center" }}>
            <Img
              src={staticFile(portraitSrc)}
              style={{ width: 300, height: 300, objectFit: "cover", borderRadius: 6, filter: "grayscale(1) contrast(1.08)", boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}
            />
            {portraitName && (
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: "0.08em", marginTop: 14, color: dark ? DARK_MUTED : PAPER_MUTED }}>
                {portraitName}
              </div>
            )}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Split-Screen Fact-Check Ledger (Dhruv 16:24 Style, 1 Row Per Cut!)      */
/* -------------------------------------------------------------------------- */
export const V7FactCheckSplit: React.FC<{
  mode: "miss" | "hit";
  idx: 0 | 1 | 2;
  videoSrc: string;
  localFrame: number;
  durationFrames: number;
}> = ({ mode, idx, videoSrc, localFrame, durationFrames }) => {
  const isHit = mode === "hit";
  const accent = isHit ? "#22C55E" : "#E11D48";
  const rows = isHit
    ? [
        { k: "01", title: "Autonomous coding agents", forecast: "Breakout wave by 2026", actual: "Shipped across every major lab", badge: "✓ HIT" },
        { k: "02", title: "AI power & cyber demand", forecast: "Steep climb on schedule", actual: "Tracked nearly line-for-line", badge: "✓ HIT" },
        { k: "03", title: "Leading lab revenue", forecast: "$35B annualized run-rate", actual: "Surged past $50B+", badge: "✓ EXCEEDED" },
      ]
    : [
        { k: "01", title: "U.S. stock surge (+30%)", forecast: "+30% explosive 2026 rally", actual: "Did not happen", badge: "✗ MISS" },
        { k: "02", title: "10,000 D.C. protesters", forecast: "Mass anti-AI job march", actual: "Did not materialize", badge: "✗ MISS" },
        { k: "03", title: "China formal lab merger", forecast: "State merger of top labs", actual: "Still hasn't happened", badge: "✗ MISS" },
      ];
  const r = rows[idx];
  const op = easeOutCubic(seg(localFrame, 0, 8));
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", backgroundColor: "#0B0E14" }}>
      <div style={{ width: "54%", height: "100%", padding: "84px 72px", display: "flex", flexDirection: "column", justifyContent: "space-between", backgroundColor: "#0F131A", color: DARK_INK }}>
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, letterSpacing: "0.14em", color: accent, fontWeight: 800 }}>
            AI 2027 · 2026 SCOREBOARD ({isHit ? "WHAT HIT" : "WHAT MISSED"})
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, marginTop: 12 }}>
            {r.k} · {r.title}
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.14)", borderBottom: "1px solid rgba(255,255,255,0.14)", padding: "34px 0", opacity: op }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: DARK_MUTED, letterSpacing: "0.1em" }}>FORECAST</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 30, color: "rgba(255,255,255,0.82)", marginTop: 6 }}>{r.forecast}</div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: accent, letterSpacing: "0.1em", marginTop: 28 }}>ACTUAL 2026 REALITY</div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: "#FFFFFF", marginTop: 6 }}>{r.actual}</div>
        </div>
        <div style={{ fontFamily: FONT_CONDENSED, fontSize: 54, fontWeight: 900, color: accent, letterSpacing: "0.06em" }}>
          {r.badge}
        </div>
      </div>
      <div style={{ width: "46%", height: "100%", position: "relative", overflow: "hidden" }}>
        <V7VideoCut src={videoSrc} localFrame={localFrame} durationFrames={durationFrames} wash="dark" />
        <div style={{ position: "absolute", top: 48, right: 48, fontFamily: FONT_CONDENSED, fontSize: 128, fontWeight: 900, color: accent, textShadow: TEXT_SHADOW, opacity: op }}>
          {isHit ? "✓" : "✗"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. Lily Pond Crisp Overlay (NO 39.5s blurry algae blob!)                   */
/* -------------------------------------------------------------------------- */
export const V7LilyPond: React.FC<{
  dayLabel: string;
  pctFilled: number;
  note: string;
  videoSrc: string;
  localFrame: number;
  durationFrames: number;
}> = ({ dayLabel, pctFilled, note, videoSrc, localFrame, durationFrames }) => (
  <AbsoluteFill style={{ backgroundColor: "#08120E", overflow: "hidden" }}>
    <V7VideoCut src={videoSrc} localFrame={localFrame} durationFrames={durationFrames} wash="dark" />
    <AbsoluteFill style={{ padding: "84px 96px", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ maxWidth: 820 }}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 128, fontWeight: 700, color: "#FFFFFF", textShadow: TEXT_SHADOW, lineHeight: 0.95 }}>
          {dayLabel}
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 34, color: "rgba(255,255,255,0.92)", textShadow: TEXT_SHADOW, marginTop: 18 }}>
          {note}
        </div>
      </div>
      <svg width={320} height={320} viewBox="0 0 320 320">
        <circle cx={160} cy={160} r={130} fill="rgba(6,16,12,0.78)" stroke="rgba(255,255,255,0.3)" strokeWidth={4} />
        <circle
          cx={160}
          cy={160}
          r={130}
          fill="none"
          stroke={pctFilled >= 50 ? ACCENT_RED : "#22C55E"}
          strokeWidth={18}
          strokeDasharray={`${2 * Math.PI * 130 * (pctFilled / 100)} ${2 * Math.PI * 130}`}
          transform="rotate(-90 160 160)"
        />
        <text x={160} y={170} textAnchor="middle" fontFamily={FONT_CONDENSED} fontSize={74} fontWeight={900} fill="#FFFFFF">
          {pctFilled}%
        </text>
        <text x={160} y={208} textAnchor="middle" fontFamily={FONT_MONO} fontSize={14} fill="rgba(255,255,255,0.7)" letterSpacing="0.1em">
          COVERED
        </text>
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

/* -------------------------------------------------------------------------- */
/* 9. Clean Edge-to-Edge Split Fork (NO Tractor "Heaven"!!)                   */
/* -------------------------------------------------------------------------- */
export const V7EdgeSplit: React.FC<{
  leftLabel: string;
  leftSub: string;
  leftVideo: string;
  leftColor: string;
  rightLabel: string;
  rightSub: string;
  rightVideo: string;
  rightColor: string;
  localFrame: number;
  durationFrames: number;
}> = ({ leftLabel, leftSub, leftVideo, leftColor, rightLabel, rightSub, rightVideo, rightColor, localFrame, durationFrames }) => (
  <AbsoluteFill style={{ display: "flex", flexDirection: "row", gap: 4, backgroundColor: "#040508" }}>
    {[
      { l: leftLabel, s: leftSub, v: leftVideo, c: leftColor },
      { l: rightLabel, s: rightSub, v: rightVideo, c: rightColor },
    ].map((side) => (
      <div key={side.l} style={{ flex: 1, height: "100%", position: "relative", overflow: "hidden" }}>
        <V7VideoCut src={side.v} localFrame={localFrame} durationFrames={durationFrames} wash="dark" />
        <AbsoluteFill style={{ padding: "80px 64px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 78, fontWeight: 700, color: "#FFFFFF", textShadow: TEXT_SHADOW, borderBottom: `5px solid ${side.c}`, paddingBottom: 10 }}>
            {side.l}
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, letterSpacing: "0.1em", color: "rgba(255,255,255,0.92)", textShadow: TEXT_SHADOW, marginTop: 18 }}>
            {side.s}
          </div>
        </AbsoluteFill>
      </div>
    ))}
  </AbsoluteFill>
);

/* -------------------------------------------------------------------------- */
/* 10. Clean Sandbox Breach Radar (Closed Testing Room Callback)              */
/* -------------------------------------------------------------------------- */
export const V7SandboxRadar: React.FC<{ activePin: 0 | 1 | 2 | 3; localFrame: number }> = ({ activePin, localFrame }) => {
  const pins = ["PRESERVE ACCESS", "WORKAROUND", "SHUTDOWN BYPASS", "HIDE REASONING"];
  const pulse = (localFrame % 60) / 60;
  return (
    <SafeCardShell
      dark
      eyebrow="DOCUMENTED LAB SAFETY EVALUATIONS"
      headline="When autonomous agents optimize a goal without tight oversight"
      source="SOURCE: Published frontier AI safety evaluation disclosures (2025–2026)"
      accent={ACCENT_RED}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 70 }}>
        <svg width={500} height={500} viewBox="0 0 500 500">
          {[90, 155, 220].map((r) => (
            <circle key={r} cx={250} cy={250} r={r} fill="none" stroke="rgba(225,29,72,0.28)" strokeWidth={2} strokeDasharray={r === 155 ? "10 8" : undefined} />
          ))}
          <circle cx={250} cy={250} r={20 + pulse * 200} fill="none" stroke="rgba(225,29,72,0.45)" strokeWidth={3} opacity={1 - pulse} />
          <circle cx={250} cy={250} r={18} fill={ACCENT_RED} />
          <line x1={250} y1={250} x2={395} y2={120} stroke="#FACC15" strokeWidth={4} />
          <circle cx={395} cy={120} r={10} fill="#FACC15" />
          <text x={250} y={488} textAnchor="middle" fontFamily={FONT_MONO} fontSize={14} fill={DARK_MUTED} letterSpacing="0.14em">
            CONTAINMENT PERIMETER · TEST SANDBOX
          </text>
        </svg>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
          {pins.map((p, i) => {
            const on = i <= activePin;
            return (
              <div
                key={p}
                style={{
                  padding: "20px 28px",
                  borderLeft: `5px solid ${on ? ACCENT_RED : "rgba(255,255,255,0.12)"}`,
                  backgroundColor: on ? "rgba(225,29,72,0.12)" : "rgba(255,255,255,0.02)",
                  fontFamily: FONT_MONO,
                  fontSize: 28,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: on ? "#FFFFFF" : "rgba(255,255,255,0.3)",
                }}
              >
                0{i + 1} · {p}
              </div>
            );
          })}
        </div>
      </div>
    </SafeCardShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 11. ASML $380M EUV End-Screen Cliffhanger Card                             */
/* -------------------------------------------------------------------------- */
export const V7EuvEndCard: React.FC<{ localFrame: number; durationFrames: number }> = ({ localFrame, durationFrames }) => (
  <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
    <V7VideoCut src="ai2027/video/v6_euv_3d_inside.mp4" localFrame={localFrame} durationFrames={durationFrames} wash="dark" />
    <AbsoluteFill style={{ padding: "84px 96px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_MONO, fontSize: 18, letterSpacing: "0.18em", color: COLORS.tungstenBright, fontWeight: 700 }}>
        WATCH NEXT →
      </div>
      <div style={{ fontFamily: FONT_SERIF, fontSize: 82, fontWeight: 700, color: "#FFFFFF", textShadow: TEXT_SHADOW, maxWidth: 940, lineHeight: 1.03, marginTop: 14 }}>
        The $380M Machine Controlling 2027
      </div>
      <div style={{ width: 120, height: 4, backgroundColor: COLORS.tungstenBright, marginTop: 26 }} />
    </AbsoluteFill>
  </AbsoluteFill>
);

export const V7MasterAudio: React.FC = () => (
  <Audio src={staticFile("ai2027v7/mix.wav")} />
);
