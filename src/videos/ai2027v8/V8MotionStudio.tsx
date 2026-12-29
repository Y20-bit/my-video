import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FONT_BODY,
  FONT_MONO,
  FONT_SERIF,
  clamp01,
  easeOutCubic,
} from "../../lib/nitish-doc";

/* -------------------------------------------------------------------------- */
/* Design Tokens — Opus 5.6 + Astra Studio Motion System (Zero Slop!)         */
/* -------------------------------------------------------------------------- */
export const V8_CHAPTERS = [
  { id: 1, code: "01", label: "ROOM", startSec: 0, accent: "#E11D48" },
  { id: 2, code: "02", label: "PROOF", startSec: 47, accent: "#F59E0B" },
  { id: 3, code: "03", label: "DESK", startSec: 120, accent: "#3B82F6" },
  { id: 4, code: "04", label: "CURVE", startSec: 205, accent: "#10B981" },
  { id: 5, code: "05", label: "2027", startSec: 295, accent: "#E11D48" },
  { id: 6, code: "06", label: "AUDIT", startSec: 398, accent: "#F59E0B" },
  { id: 7, code: "07", label: "$380M", startSec: 545, accent: "#0EA5E9" },
] as const;

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, t)));

export const getChapterForSec = (sec: number) => {
  let cur: (typeof V8_CHAPTERS)[number] = V8_CHAPTERS[0];
  for (const ch of V8_CHAPTERS) {
    if (sec >= ch.startSec) cur = ch;
  }
  return cur;
};

/* -------------------------------------------------------------------------- */
/* 1. Persistent Breathing Studio Canvas (Single Cohesive World!)             */
/* -------------------------------------------------------------------------- */
export const V8StudioCanvas: React.FC<{
  totalFrames: number;
  theme?: "dark" | "paper";
  accent?: string;
  children?: React.ReactNode;
}> = ({ totalFrames, theme = "dark", accent, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const ch = getChapterForSec(sec);
  const activeAccent = accent ?? ch.accent;
  const isPaper = theme === "paper";

  // Continuous, never-stopping organic loop coordinates (zero frozen pixels!)
  const driftX = Math.sin(frame * 0.0085) * 34;
  const driftY = Math.cos(frame * 0.0068) * 24;
  const ringRot = frame * 0.032;
  const gridShiftX = (frame * 0.38) % 80;
  const gridShiftY = (frame * 0.22) % 80;

  // Traveling signature signal dot gliding continuously around the studio frame!
  const orbX = 960 + Math.sin(frame * 0.0115) * 760 + Math.cos(frame * 0.023) * 90;
  const orbY = 510 + Math.cos(frame * 0.0092) * 365 + Math.sin(frame * 0.019) * 55;
  const orbTrailX = 960 + Math.sin((frame - 22) * 0.0115) * 760 + Math.cos((frame - 22) * 0.023) * 90;
  const orbTrailY = 510 + Math.cos((frame - 22) * 0.0092) * 365 + Math.sin((frame - 22) * 0.019) * 55;
  const orbPulse = 1 + 0.16 * Math.sin(frame * 0.14);

  const bgBase = isPaper ? "#F2EBE0" : "#090C12";
  const lineCol = isPaper ? "rgba(20, 22, 26, 0.055)" : "rgba(255, 255, 255, 0.038)";
  const ringCol = isPaper ? "rgba(20, 22, 26, 0.08)" : "rgba(255, 255, 255, 0.06)";
  const numeralCol = isPaper ? "rgba(20, 22, 26, 0.045)" : "rgba(255, 255, 255, 0.038)";

  return (
    <AbsoluteFill style={{ backgroundColor: bgBase, overflow: "hidden" }}>
      {/* Layer 1: Soft drifting radial studio light pools (velvet depth, never flat black!) */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          background: isPaper
            ? `radial-gradient(ellipse 62% 56% at ${30 + driftX * 0.18}% ${32 + driftY * 0.18}%, rgba(217,119,6,0.10), transparent 62%), radial-gradient(ellipse 55% 50% at ${72 - driftX * 0.14}% ${70 - driftY * 0.15}%, rgba(20,22,26,0.06), transparent 65%)`
            : `radial-gradient(ellipse 58% 52% at ${26 + driftX * 0.18}% ${28 + driftY * 0.18}%, ${activeAccent}22, transparent 64%), radial-gradient(ellipse 56% 52% at ${74 - driftX * 0.15}% ${72 - driftY * 0.14}%, rgba(56,189,248,0.10), transparent 65%)`,
          pointerEvents: "none",
        }}
      />

      {/* Layer 2: Continuously gliding architectural micro-grid (0.3x parallax feel) */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <pattern
            id={`v8grid-${isPaper ? "p" : "d"}`}
            width={80}
            height={80}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${gridShiftX.toFixed(1)} ${gridShiftY.toFixed(1)})`}
          >
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke={lineCol} strokeWidth={1} />
            <circle cx={0} cy={0} r={1.6} fill={lineCol} />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill={`url(#v8grid-${isPaper ? "p" : "d"})`} />

        {/* Layer 3: Concentric hairline orbital rings (loop-like continuous motion!) */}
        <g transform={`translate(${(960 + driftX * 0.4).toFixed(1)} ${(520 + driftY * 0.4).toFixed(1)}) rotate(${ringRot.toFixed(2)})`}>
          <circle r={420} fill="none" stroke={ringCol} strokeWidth={1} strokeDasharray="8 14" />
          <circle r={610} fill="none" stroke={ringCol} strokeWidth={1} />
          <circle r={790} fill="none" stroke={ringCol} strokeWidth={1} strokeDasharray="3 18" />
        </g>

        {/* Layer 4: Persistent traveling signal dot + dashed momentum arc */}
        <path
          d={`M ${orbTrailX.toFixed(1)} ${orbTrailY.toFixed(1)} Q ${(960 + driftX).toFixed(1)} ${(520 + driftY).toFixed(1)} ${orbX.toFixed(1)} ${orbY.toFixed(1)}`}
          fill="none"
          stroke={activeAccent}
          strokeOpacity={isPaper ? 0.28 : 0.34}
          strokeWidth={2}
          strokeDasharray="6 8"
        />
        <circle
          cx={orbX}
          cy={orbY}
          r={13 * orbPulse}
          fill={activeAccent}
          fillOpacity={0.14}
        />
        <circle cx={orbX} cy={orbY} r={4.5} fill={activeAccent} />
      </svg>

      {/* Layer 5: Giant hollow chapter numeral (Z-depth parallax background anchor) */}
      <div
        style={{
          position: "absolute",
          right: 72 - driftX * 0.35,
          top: -36 + driftY * 0.25,
          fontFamily: FONT_SERIF,
          fontSize: 340,
          fontWeight: 700,
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: `2px ${numeralCol}`,
          pointerEvents: "none",
          userSelect: "none",
          letterSpacing: "-0.04em",
        }}
      >
        {ch.code}
      </div>

      {/* Subtle paper grain overlay when in paper mode */}
      {isPaper && (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.035, mixBlendMode: "multiply" }}>
          <Img src={staticFile("ai2027/img/film_grain.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      )}

      {/* Scene content sits cleanly between background studio and top persistent chrome */}
      <AbsoluteFill style={{ zIndex: 2 }}>{children}</AbsoluteFill>

      {/* Top minimal editorial studio masthead (chapter label + live timecode) */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 56,
          right: 56,
          zIndex: 40,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: activeAccent }} />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: isPaper ? "rgba(20,22,26,0.72)" : "rgba(245,242,235,0.74)",
              textTransform: "uppercase",
            }}
          >
            AI 2027 · {ch.code} {ch.label}
          </span>
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 14,
            letterSpacing: "0.14em",
            color: isPaper ? "rgba(20,22,26,0.56)" : "rgba(245,242,235,0.52)",
          }}
        >
          {String(Math.floor(sec / 60)).padStart(2, "0")}:{String(Math.floor(sec % 60)).padStart(2, "0")} / {String(Math.floor((totalFrames / fps) / 60)).padStart(2, "0")}:{String(Math.floor((totalFrames / fps) % 60)).padStart(2, "0")}
        </span>
      </div>

      {/* Persistent bottom Chapter Stepper Rail (Ref 2 retention magnet!) */}
      <V8ChapterStepper frame={frame} totalFrames={totalFrames} fps={fps} isPaper={isPaper} accent={activeAccent} />
    </AbsoluteFill>
  );
};

export const V8ChapterStepper: React.FC<{
  frame: number;
  totalFrames: number;
  fps: number;
  isPaper: boolean;
  accent: string;
}> = ({ frame, totalFrames, fps, isPaper, accent }) => {
  const sec = frame / fps;
  const totalSec = totalFrames / fps;
  const pct = clamp01(frame / Math.max(1, totalFrames));
  const cur = getChapterForSec(sec);
  const baseTrack = isPaper ? "rgba(20,22,26,0.14)" : "rgba(255,255,255,0.12)";
  const textMuted = isPaper ? "rgba(20,22,26,0.42)" : "rgba(255,255,255,0.38)";
  const textAct = isPaper ? "#14161A" : "#F5F2EB";

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: 20,
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        {V8_CHAPTERS.map((ch) => {
          const active = ch.id === cur.id;
          const past = sec >= ch.startSec;
          return (
            <div
              key={ch.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: active ? 800 : 600,
                letterSpacing: "0.14em",
                color: active ? textAct : past ? accent : textMuted,
              }}
            >
              <span
                style={{
                  width: active ? 7 : 5,
                  height: active ? 7 : 5,
                  borderRadius: 99,
                  backgroundColor: active ? accent : past ? `${accent}99` : baseTrack,
                  boxShadow: active ? `0 0 8px ${accent}` : "none",
                }}
              />
              {ch.label}
            </div>
          );
        })}
      </div>
      <div style={{ position: "relative", height: 2, backgroundColor: baseTrack, borderRadius: 2 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${(pct * 100).toFixed(3)}%`,
            backgroundColor: accent,
            borderRadius: 2,
          }}
        />
        {V8_CHAPTERS.slice(1).map((ch) => (
          <div
            key={ch.id}
            style={{
              position: "absolute",
              left: `${(ch.startSec / totalSec) * 100}%`,
              top: -2,
              width: 1,
              height: 6,
              backgroundColor: isPaper ? "rgba(20,22,26,0.22)" : "rgba(255,255,255,0.22)",
            }}
          />
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Animated Highlighter Text (Ref 1 + Ref 2 Syllable-Locked Emphasis)      */
/* -------------------------------------------------------------------------- */
export const V8HighlighterSpan: React.FC<{
  text: string;
  progress: number; // 0..1
  bgColor?: string;
  textColor?: string;
}> = ({ text, progress, bgColor = "#FACC15", textColor = "#0D1016" }) => {
  const p = easeOutExpo(clamp01(progress));
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 10px", margin: "0 4px" }}>
      <span
        style={{
          position: "absolute",
          inset: "6% 0 2% 0",
          backgroundColor: bgColor,
          borderRadius: 6,
          transformOrigin: "left center",
          transform: `scaleX(${p.toFixed(4)}) rotate(-0.6deg)`,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1, color: p > 0.35 ? textColor : "inherit", fontStyle: "italic" }}>
        {text}
      </span>
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Elevated Rounded Cinema Portal (Replaces Cheap Random Slideshow Cuts!)  */
/* -------------------------------------------------------------------------- */
export type PortalLayout =
  | "center-cinema"
  | "left-split"
  | "right-split"
  | "tilt-card"
  | "full-impact";

export const V8PortalVideo: React.FC<{
  src: string;
  localFrame: number;
  durationFrames: number;
  layout?: PortalLayout;
  startSec?: number;
  playbackRate?: number;
  vertical?: boolean;
  filter?: string;
  wash?: "none" | "dark" | "crimson" | "cool" | "warm";
  kicker?: string;
  headline?: string;
  highlight?: string;
  meta?: string;
  accent?: string;
  isSoundbite?: boolean;
  sbSpeaker?: string;
  sbSource?: string;
  bareWord?: { text: string; color?: string; size?: number; serif?: boolean };
  courtesy?: string;
  dir?: number; // +1 from right, -1 from left (continuous loop momentum!)
}> = ({
  src,
  localFrame,
  durationFrames,
  layout = "center-cinema",
  startSec = 0,
  playbackRate = 1,
  vertical = false,
  filter = "contrast(1.06) saturate(0.95)",
  wash = "none",
  kicker,
  headline,
  highlight,
  meta,
  accent = "#F59E0B",
  isSoundbite = false,
  sbSpeaker,
  sbSource,
  bareWord,
  courtesy,
  dir = 1,
}) => {
  const { fps } = useVideoConfig();
  const enter = easeOutExpo(clamp01(localFrame / 16));
  const exit = clamp01((durationFrames - localFrame) / 9);
  const tFrac = clamp01(localFrame / Math.max(1, durationFrames));

  // Ref 1 Rule #1: fast launch, smooth exponential landing + subtle entrance motion blur smear!
  const enterBlur = (1 - enter) * 6.5;
  const tx = (1 - enter) * 86 * dir + (1 - exit) * -42 * dir;
  const portalScale = (0.94 + 0.06 * enter) * (0.985 + 0.015 * exit);
  const kenBurns = 1.0 + 0.032 * tFrac;
  const subtleDriftY = Math.sin(localFrame * 0.045) * 4;
  const tilt = layout === "tilt-card" ? (dir > 0 ? -1.4 : 1.4) + Math.sin(localFrame * 0.025) * 0.5 : 0;

  const washGradient =
    wash === "crimson"
      ? "linear-gradient(135deg, rgba(127,29,29,0.28), rgba(10,12,18,0.38))"
      : wash === "cool"
        ? "linear-gradient(135deg, rgba(12,74,110,0.22), rgba(10,12,18,0.36))"
        : wash === "warm"
          ? "linear-gradient(135deg, rgba(146,64,14,0.22), rgba(10,12,18,0.34))"
          : wash === "dark"
            ? "linear-gradient(180deg, rgba(8,10,15,0.22), rgba(8,10,15,0.52))"
            : "none";

  const videoInner = (
    <>
      {vertical ? (
        <>
          <OffthreadVideo
            src={staticFile(src)}
            startFrom={Math.round(startSec * fps)}
            playbackRate={playbackRate}
            muted
            style={{
              position: "absolute",
              inset: -24,
              width: "calc(100% + 48px)",
              height: "calc(100% + 48px)",
              objectFit: "cover",
              filter: "blur(26px) brightness(0.42) saturate(0.8)",
            }}
          />
          <OffthreadVideo
            src={staticFile(src)}
            startFrom={Math.round(startSec * fps)}
            playbackRate={playbackRate}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              position: "relative",
              zIndex: 2,
            }}
          />
        </>
      ) : (
        <OffthreadVideo
          src={staticFile(src)}
          startFrom={Math.round(startSec * fps)}
          playbackRate={playbackRate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter,
            transform: `scale(${kenBurns.toFixed(4)})`,
          }}
        />
      )}
      {washGradient !== "none" && (
        <div style={{ position: "absolute", inset: 0, background: washGradient, zIndex: 3, pointerEvents: "none" }} />
      )}
      {/* Subtle scrim around bare hero words so bright shirts/rooms never swallow text! */}
      {bareWord && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse 68% 46% at 50% 50%, rgba(8,10,15,0.72) 0%, rgba(8,10,15,0.22) 60%, transparent 100%)",
            zIndex: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 60px",
          }}
        >
          <div
            style={{
              fontFamily: bareWord.serif ? FONT_SERIF : FONT_BODY,
              fontSize: bareWord.size ?? 92,
              fontWeight: 900,
              letterSpacing: bareWord.serif ? "-0.02em" : "0.04em",
              color: bareWord.color ?? "#F5F2EB",
              textAlign: "center",
              textShadow: "0 6px 28px rgba(0,0,0,0.92), 0 2px 8px rgba(0,0,0,0.95)",
              transform: `scale(${(0.92 + 0.08 * easeOutExpo(clamp01(localFrame / 14))).toFixed(4)})`,
            }}
          >
            {bareWord.text}
          </div>
        </div>
      )}
      {isSoundbite && sbSpeaker && (
        <div
          style={{
            position: "absolute",
            left: 28,
            bottom: 24,
            zIndex: 6,
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "rgba(9,12,18,0.82)",
            backdropFilter: "blur(8px)",
            border: `1px solid ${accent}88`,
            borderRadius: 12,
            padding: "10px 18px",
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: "#EF4444" }} />
          <div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: "#F5F2EB" }}>
              {sbSpeaker}
            </div>
            {sbSource && (
              <div style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: "0.14em", color: accent }}>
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
            right: 22,
            bottom: 18,
            zIndex: 5,
            fontFamily: FONT_MONO,
            fontSize: 11,
            letterSpacing: "0.12em",
            color: "rgba(245,242,235,0.72)",
            textShadow: "0 2px 6px rgba(0,0,0,0.9)",
          }}
        >
          {courtesy}
        </div>
      )}
    </>
  );

  // Full-impact theatrical beat (rare: cold-open hook, Day 29, cliffhanger!)
  if (layout === "full-impact") {
    return (
      <AbsoluteFill
        style={{
          overflow: "hidden",
          opacity: clamp01(exit * 1.4),
          filter: enterBlur > 0.4 ? `blur(${enterBlur.toFixed(1)}px)` : "none",
          transform: `scale(${(1.0 + (1 - enter) * 0.04).toFixed(4)})`,
        }}
      >
        {videoInner}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(9,12,18,0.45) 0%, transparent 18%, transparent 78%, rgba(9,12,18,0.72) 100%)",
            zIndex: 4,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  // Split studio portal (video card on one side + kinetic serif editorial column on opposite!)
  if (layout === "left-split" || layout === "right-split") {
    const vidLeft = layout === "left-split";
    return (
      <AbsoluteFill
        style={{
          padding: "88px 72px 86px 72px",
          display: "flex",
          flexDirection: vidLeft ? "row" : "row-reverse",
          alignItems: "center",
          gap: 54,
        }}
      >
        <div
          style={{
            width: 1080,
            height: 660,
            borderRadius: 28,
            overflow: "hidden",
            position: "relative",
            border: "1px solid rgba(255,255,255,0.14)",
            boxShadow: "0 38px 90px rgba(0,0,0,0.62), 0 0 0 1px rgba(255,255,255,0.04)",
            transform: `translate3d(${tx.toFixed(1)}px, ${subtleDriftY.toFixed(1)}px, 0) scale(${portalScale.toFixed(4)})`,
            opacity: Math.min(1, enter * 1.4) * Math.min(1, exit * 1.5),
            filter: enterBlur > 0.35 ? `blur(${enterBlur.toFixed(1)}px)` : "none",
            flexShrink: 0,
          }}
        >
          {videoInner}
        </div>

        {/* Floating editorial callout panel (1.25x parallax relative to canvas!) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            transform: `translate3d(${((1 - enter) * -52 * dir).toFixed(1)}px, ${(subtleDriftY * -0.8).toFixed(1)}px, 0)`,
            opacity: Math.min(1, enter * 1.25) * Math.min(1, exit * 1.5),
          }}
        >
          {kicker && (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 26, height: 3, backgroundColor: accent }} />
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: accent,
                  textTransform: "uppercase",
                }}
              >
                {kicker}
              </span>
            </div>
          )}
          {headline && (
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 58,
                lineHeight: 1.06,
                fontWeight: 700,
                color: "#F5F2EB",
                letterSpacing: "-0.02em",
              }}
            >
              {headline}
            </div>
          )}
          {highlight && (
            <div style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: "#F5F2EB", marginTop: 2 }}>
              <V8HighlighterSpan
                text={highlight}
                progress={clamp01((localFrame - 10) / 18)}
                bgColor={accent}
                textColor="#090C12"
              />
            </div>
          )}
          {meta && (
            <div
              style={{
                marginTop: 8,
                paddingTop: 14,
                borderTop: "1px solid rgba(255,255,255,0.14)",
                fontFamily: FONT_MONO,
                fontSize: 14,
                letterSpacing: "0.10em",
                color: "rgba(245,242,235,0.62)",
              }}
            >
              {meta}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  // Center-cinema or tilt-card rounded portal floating inside breathing studio canvas
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "76px 120px 80px 120px",
      }}
    >
      <div
        style={{
          width: layout === "tilt-card" ? 1420 : 1500,
          height: layout === "tilt-card" ? 780 : 815,
          borderRadius: 28,
          overflow: "hidden",
          position: "relative",
          border: `1px solid ${isSoundbite ? `${accent}88` : "rgba(255,255,255,0.15)"}`,
          boxShadow: "0 44px 110px rgba(0,0,0,0.68), 0 12px 32px rgba(0,0,0,0.45)",
          transform: `perspective(1600px) translate3d(${tx.toFixed(1)}px, ${subtleDriftY.toFixed(1)}px, 0) rotateY(${tilt.toFixed(2)}deg) scale(${portalScale.toFixed(4)})`,
          opacity: Math.min(1, enter * 1.4) * Math.min(1, exit * 1.5),
          filter: enterBlur > 0.35 ? `blur(${enterBlur.toFixed(1)}px)` : "none",
        }}
      >
        {videoInner}
        {/* Subtle floating top-left studio kicker pill inside portal */}
        {kicker && !isSoundbite && (
          <div
            style={{
              position: "absolute",
              left: 26,
              top: 22,
              zIndex: 6,
              display: "flex",
              alignItems: "center",
              gap: 9,
              backgroundColor: "rgba(9,12,18,0.72)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 99,
              padding: "7px 16px",
            }}
          >
            <div style={{ width: 7, height: 7, borderRadius: 99, backgroundColor: accent }} />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#F5F2EB",
                textTransform: "uppercase",
              }}
            >
              {kicker}
            </span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. V8 Tactile Kraft-Paper Vox Explainer (Ref 2 Round 3 Style!)             */
/* -------------------------------------------------------------------------- */
export const V8VoxPaperExplainer: React.FC<{
  eyebrow: string;
  headline: string;
  accentWord: string;
  steps: { tag: string; value: string; note: string }[];
  equation?: string;
  accent?: string;
  localFrame: number;
  durationFrames: number;
}> = ({
  eyebrow,
  headline,
  accentWord,
  steps,
  equation,
  accent = "#D97706",
  localFrame,
  durationFrames,
}) => {
  const enter = easeOutExpo(clamp01(localFrame / 16));
  const exit = clamp01((durationFrames - localFrame) / 9);
  return (
    <AbsoluteFill
      style={{
        padding: "88px 104px 86px 104px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#EFE5D5",
          borderRadius: 28,
          padding: "56px 68px",
          position: "relative",
          boxShadow: "0 40px 96px rgba(0,0,0,0.42)",
          border: "2px solid rgba(20,22,26,0.12)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateY(${((1 - enter) * 32).toFixed(1)}px) scale(${(0.96 + 0.04 * enter).toFixed(4)})`,
          opacity: Math.min(1, enter * 1.4) * Math.min(1, exit * 1.5),
        }}
      >
        <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.045, mixBlendMode: "multiply" }}>
          <Img src={staticFile("ai2027/img/film_grain.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        {/* Top corner registration marks */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, backgroundColor: "#14161A", color: "#F4EFE6", padding: "7px 16px", borderRadius: 6, fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, letterSpacing: "0.14em" }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: accent }} />
            {eyebrow}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: "#14161A", lineHeight: 1.08, marginTop: 18, letterSpacing: "-0.02em" }}>
            {headline}{" "}
            <V8HighlighterSpan
              text={accentWord}
              progress={clamp01((localFrame - 12) / 20)}
              bgColor={accent}
              textColor="#FBF8F3"
            />
          </div>
        </div>

        {/* Connected tactile step cards with animated dashed spline! */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "stretch", gap: 36, margin: "24px 0" }}>
          {steps.map((st, idx) => {
            const p = easeOutExpo(clamp01((localFrame - (8 + idx * 14)) / 18));
            const isLast = idx === steps.length - 1;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: isLast ? "#14161A" : "#FAF5EC",
                  color: isLast ? "#F4EFE6" : "#14161A",
                  borderRadius: 20,
                  padding: "32px 30px",
                  border: isLast ? `2px solid ${accent}` : "2px solid rgba(20,22,26,0.14)",
                  boxShadow: "0 14px 30px rgba(20,22,26,0.12)",
                  transform: `translateY(${((1 - p) * 28).toFixed(1)}px) scale(${(0.95 + 0.05 * p).toFixed(4)})`,
                  opacity: p,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, letterSpacing: "0.14em", color: isLast ? accent : "#6B645A" }}>
                  {st.tag}
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, lineHeight: 1.0, margin: "18px 0 12px 0", color: isLast ? "#FAF5EC" : "#14161A" }}>
                  {st.value}
                </div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 22, lineHeight: 1.32, color: isLast ? "rgba(244,239,230,0.78)" : "#4A453F" }}>
                  {st.note}
                </div>
              </div>
            );
          })}
        </div>

        {equation ? (
          <div
            style={{
              position: "relative",
              zIndex: 2,
              alignSelf: "flex-start",
              backgroundColor: "#FAF5EC",
              border: "2px solid #14161A",
              borderRadius: 10,
              padding: "12px 24px",
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              color: "#14161A",
              boxShadow: "4px 4px 0px #14161A",
            }}
          >
            {equation}
          </div>
        ) : (
          <div style={{ height: 12 }} />
        )}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Will Smith 2023 (Cropped Clean!) vs 2026 Studio Portal Comparison       */
/* -------------------------------------------------------------------------- */
export const V8WillSmithStudio: React.FC<{
  mode: "2023" | "split" | "2026";
  localFrame: number;
  durationFrames: number;
}> = ({ mode, localFrame, durationFrames }) => {
  const { fps } = useVideoConfig();
  const enter = easeOutExpo(clamp01(localFrame / 14));
  const exit = clamp01((durationFrames - localFrame) / 8);
  const src23 = staticFile("ai2027/video/v8_willsmith_2023_crop.mp4");
  const src26 = staticFile("ai2027/video/willsmith_2026.mp4");

  const cardBase: React.CSSProperties = {
    borderRadius: 26,
    overflow: "hidden",
    position: "relative",
    boxShadow: "0 36px 84px rgba(0,0,0,0.62)",
    border: "1px solid rgba(255,255,255,0.16)",
  };

  if (mode === "split") {
    return (
      <AbsoluteFill
        style={{
          padding: "92px 86px 92px 86px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 36,
          opacity: Math.min(1, exit * 1.4),
        }}
      >
        <div style={{ ...cardBase, flex: 1, height: 700, transform: `translateX(${((1 - enter) * -36).toFixed(1)}px)` }}>
          <OffthreadVideo
            src={src23}
            startFrom={Math.round(2.65 * fps)}
            playbackRate={0.45}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.06) sepia(0.14)" }}
          />
          <div style={{ position: "absolute", left: 22, top: 20, backgroundColor: "rgba(9,12,18,0.82)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 99, padding: "7px 16px", fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: "#F5F2EB" }}>
            2023 · MODELSCOPE
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 118, background: "linear-gradient(180deg, transparent, rgba(9,12,18,0.88))", display: "flex", alignItems: "flex-end", padding: "0 24px 18px 24px" }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: "rgba(245,242,235,0.72)" }}>
              ARCHIVAL T2V BENCHMARK · UNCANNY ERA
            </span>
          </div>
        </div>

        {/* Animated center badge connecting 2023 -> 2026 */}
        <div style={{ width: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ width: 68, height: 68, borderRadius: 99, backgroundColor: "#F59E0B", color: "#090C12", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 28px rgba(245,158,11,0.45)" }}>
            <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#090C12" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
              <line x1={4} y1={12} x2={20} y2={12} />
              <polyline points="13 5 20 12 13 19" />
            </svg>
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, letterSpacing: "0.14em", color: "#F59E0B", textAlign: "center" }}>
            3 YEARS
          </span>
        </div>

        <div style={{ ...cardBase, flex: 1, height: 700, border: "2px solid #F59E0B", transform: `translateX(${((1 - enter) * 36).toFixed(1)}px)` }}>
          <OffthreadVideo
            src={src26}
            startFrom={0}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div style={{ position: "absolute", left: 22, top: 20, backgroundColor: "#F59E0B", borderRadius: 99, padding: "7px 16px", fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: "#090C12" }}>
            2026 · FRONTIER VIDEO
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 118, background: "linear-gradient(180deg, transparent, rgba(9,12,18,0.86))", display: "flex", alignItems: "flex-end", padding: "0 24px 18px 24px" }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: "#F5F2EB" }}>
              INDISTINGUISHABLE MOTION & LIGHTING
            </span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const is23 = mode === "2023";
  return (
    <AbsoluteFill
      style={{
        padding: "88px 130px 88px 130px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: Math.min(1, exit * 1.4),
      }}
    >
      <div
        style={{
          ...cardBase,
          width: 1440,
          height: 785,
          border: is23 ? "1px solid rgba(255,255,255,0.20)" : "2px solid #F59E0B",
          transform: `scale(${(0.95 + 0.05 * enter).toFixed(4)})`,
        }}
      >
        <OffthreadVideo
          src={is23 ? src23 : src26}
          startFrom={is23 ? Math.round(2.65 * fps) : 0}
          playbackRate={is23 ? 0.42 : 0.9}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: is23 ? "contrast(1.06) sepia(0.14)" : "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 30,
            top: 26,
            backgroundColor: is23 ? "rgba(9,12,18,0.85)" : "#F59E0B",
            color: is23 ? "#F5F2EB" : "#090C12",
            borderRadius: 99,
            padding: "9px 20px",
            fontFamily: FONT_MONO,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: "0.12em",
          }}
        >
          {is23 ? "2023 · MODELSCOPE · MELTING FACES" : "2026 · FRONTIER VIDEO AI"}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 150,
            background: "linear-gradient(180deg, transparent, rgba(9,12,18,0.90))",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            padding: "0 36px 26px 36px",
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: "#F5F2EB" }}>
            {is23 ? "Three years ago, we laughed at this." : "Now it tricks millions on mute."}
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: "0.14em", color: "rgba(245,242,235,0.72)" }}>
            {is23 ? "PUBLIC AI BENCHMARK · 2023" : "SIDE-BY-SIDE PROGRESS · 2026"}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Studio Frame Wrapper (Elevates Charts/Press/Maps into One Looped World) */
/* -------------------------------------------------------------------------- */
export const V8FramedCard: React.FC<{
  localFrame: number;
  durationFrames: number;
  dir?: number;
  children: React.ReactNode;
}> = ({ localFrame, durationFrames, dir = 1, children }) => {
  const enter = easeOutExpo(clamp01(localFrame / 14));
  const exit = clamp01((durationFrames - localFrame) / 8);
  const tx = (1 - enter) * 60 * dir + (1 - exit) * -28 * dir;
  const sc = (0.96 + 0.04 * enter) * (0.988 + 0.012 * exit);
  const blur = (1 - enter) * 4.5;
  return (
    <AbsoluteFill
      style={{
        padding: "64px 72px 62px 72px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 26,
          overflow: "hidden",
          position: "relative",
          boxShadow: "0 38px 94px rgba(0,0,0,0.58), 0 0 0 1px rgba(255,255,255,0.12)",
          transform: `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${sc.toFixed(4)})`,
          opacity: Math.min(1, enter * 1.4) * Math.min(1, exit * 1.5),
          filter: blur > 0.35 ? `blur(${blur.toFixed(1)}px)` : "none",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. V8 Kinetic Title Slate (Continuous Studio Typography!)                  */
/* -------------------------------------------------------------------------- */
export const V8KineticTitle: React.FC<{
  main: string;
  sub?: string;
  numeral?: string;
  accent?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ main, sub, numeral, accent = "#F59E0B", localFrame, durationFrames }) => {
  const enter = easeOutExpo(clamp01(localFrame / 16));
  const exit = clamp01((durationFrames - localFrame) / 9);
  const words = main.split(" ");
  const last = words.pop() ?? "";
  const rest = words.join(" ");

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 110px",
        opacity: Math.min(1, enter * 1.4) * Math.min(1, exit * 1.5),
      }}
    >
      {numeral && (
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: "0.26em",
            color: accent,
            marginBottom: 18,
            border: `1px solid ${accent}66`,
            borderRadius: 99,
            padding: "7px 20px",
          }}
        >
          CHAPTER {numeral}
        </div>
      )}
      <div
        style={{
          fontFamily: FONT_SERIF,
          fontSize: 102,
          fontWeight: 700,
          lineHeight: 1.04,
          textAlign: "center",
          color: "#F5F2EB",
          letterSpacing: "-0.025em",
          transform: `translateY(${((1 - enter) * 32).toFixed(1)}px)`,
        }}
      >
        {rest}{" "}
        <V8HighlighterSpan
          text={last}
          progress={clamp01((localFrame - 9) / 18)}
          bgColor={accent}
          textColor="#090C12"
        />
      </div>
      {sub && (
        <div
          style={{
            marginTop: 26,
            fontFamily: FONT_MONO,
            fontSize: 21,
            letterSpacing: "0.14em",
            color: "rgba(245,242,235,0.68)",
            textTransform: "uppercase",
            textAlign: "center",
            opacity: easeOutCubic(clamp01((localFrame - 12) / 14)),
          }}
        >
          {sub}
        </div>
      )}
    </AbsoluteFill>
  );
};
