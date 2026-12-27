import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  FONT_SERIF,
  HighlightMark,
  clamp01,
  continuousDrift,
  easeOutCubic,
  seg,
  springSnap,
} from "../../../../lib/nitish-doc";
import { LoopingVideoClip, SoundbiteVideoClip } from "../KineticOverlay";

const SHADOW_CLEAN =
  "0 2px 6px rgba(0,0,0,0.92), 0 8px 22px rgba(0,0,0,0.82), 0 18px 46px rgba(0,0,0,0.62)";

/* -------------------------------------------------------------------------- */
/* 1. 100% Full-Bleed Moving Video Shot (Dhruv Default: ZERO Text!)           */
/* -------------------------------------------------------------------------- */

export interface BareWordOverlay {
  text: string;
  position?: "top-left" | "top-center" | "center" | "bottom-center" | "bottom-right";
  font?: "serif" | "sans" | "mono";
  size?: number;
  color?: string;
  appearLocal?: number;
}

export interface FullBleedVideoShotProps {
  src: string;
  localFrame: number;
  durationFrames: number;
  /** Offset into source video in seconds (handled via startLocal playback or trim before bundling) */
  startLocal?: number;
  playbackRate?: number;
  /** Signature zoom-out + brief blur entry on cut */
  punchEntry?: boolean;
  scaleFrom?: number;
  scaleTo?: number;
  filter?: string;
  /** Optional subtle corner credit for third-party / news clips */
  courtesy?: string;
  /** Optional bare 1-3 word overlay (NO rectangular dark box!) */
  bareWord?: BareWordOverlay;
  /** True for 9:16 vertical clips shown in 16:9 without cropping faces (blurred fill + crisp centered portrait) */
  verticalFrame?: boolean;
  /** Optional lip-synced soundbite mode (non-looped) */
  isSoundbite?: boolean;
  soundbiteSpeaker?: string;
  soundbiteRole?: string;
}

export const FullBleedVideoShot: React.FC<FullBleedVideoShotProps> = ({
  src,
  localFrame,
  durationFrames,
  startLocal = 0,
  playbackRate = 1,
  punchEntry = true,
  scaleFrom = 1.0,
  scaleTo = 1.05,
  filter = "contrast(1.04) saturate(1.05)",
  courtesy,
  bareWord,
  verticalFrame = false,
  isSoundbite = false,
  soundbiteSpeaker,
  soundbiteRole,
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const drift = continuousDrift(localFrame, safeDur, { scaleFrom, scaleTo });
  const entryT = punchEntry && !isSoundbite ? easeOutCubic(seg(localFrame, 0, 12)) : 1;
  const entryScale = punchEntry && !isSoundbite ? (1 - entryT) * 0.08 : 0;
  const entryBlur = punchEntry && !isSoundbite ? (1 - entryT) * 4.5 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }}>
      {verticalFrame ? (
        <>
          <AbsoluteFill style={{ opacity: 0.55 }}>
            <LoopingVideoClip
              src={src}
              startLocal={startLocal}
              durationFrames={safeDur}
              playbackRate={playbackRate}
              style={{ filter: "blur(28px) brightness(0.62) saturate(1.15)", transform: "scale(1.14)" }}
            />
          </AbsoluteFill>
          <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                height: "100%",
                aspectRatio: "9 / 16",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 0 80px rgba(0,0,0,0.88)",
                transform: `scale(${(drift.scale * 0.96).toFixed(4)})`,
              }}
            >
              <LoopingVideoClip
                src={src}
                startLocal={startLocal}
                durationFrames={safeDur}
                playbackRate={playbackRate}
                style={{ filter }}
              />
            </div>
          </AbsoluteFill>
        </>
      ) : (
        <div
          style={{
            position: "absolute",
            inset: isSoundbite ? 0 : -16,
            transform: `scale(${(drift.scale + entryScale).toFixed(4)})`,
            transformOrigin: "center center",
            filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(1)}px)` : undefined,
          }}
        >
          {isSoundbite ? (
            <SoundbiteVideoClip src={src} durationFrames={safeDur} style={{ filter }} />
          ) : (
            <LoopingVideoClip
              src={src}
              startLocal={startLocal}
              durationFrames={safeDur}
              playbackRate={playbackRate}
              style={{ filter }}
            />
          )}
        </div>
      )}

      {/* Bare 1-3 word floating text — NO box, NO subtitle bar */}
      {bareWord && localFrame >= (bareWord.appearLocal ?? 0) && (() => {
        const bwLocal = localFrame - (bareWord.appearLocal ?? 0);
        const bwSnap = springSnap(bwLocal, 0, fps, { damping: 16, stiffness: 260 });
        const pos = bareWord.position ?? "center";
        const posStyle: React.CSSProperties =
          pos === "top-left"
            ? { left: 68, top: 56, textAlign: "left" }
            : pos === "top-center"
              ? { left: "50%", top: 62, transform: `translateX(-50%) scale(${(1.12 - 0.12 * bwSnap).toFixed(4)})`, textAlign: "center" }
              : pos === "bottom-center"
                ? { left: "50%", bottom: 72, transform: `translateX(-50%) scale(${(1.10 - 0.10 * bwSnap).toFixed(4)})`, textAlign: "center" }
                : pos === "bottom-right"
                  ? { right: 82, bottom: 74, textAlign: "right" }
                  : { left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${(1.14 - 0.14 * bwSnap).toFixed(4)})`, textAlign: "center" };
        const ff =
          bareWord.font === "serif"
            ? FONT_SERIF
            : bareWord.font === "mono"
              ? FONT_MONO
              : FONT_CONDENSED;

        return (
          <div
            style={{
              position: "absolute",
              ...posStyle,
              fontFamily: ff,
              fontSize: bareWord.size ?? (pos === "center" ? 132 : 76),
              fontWeight: 900,
              letterSpacing: bareWord.font === "serif" ? "0.02em" : "0.04em",
              color: bareWord.color ?? "#FFFFFF",
              textShadow: SHADOW_CLEAN,
              opacity: clamp01(0.2 + bwSnap * 0.8),
              pointerEvents: "none",
              zIndex: 30,
              whiteSpace: "nowrap",
            }}
          >
            {bareWord.text}
          </div>
        );
      })()}

      {/* Minimal speaker ID only during real soundbite clips */}
      {isSoundbite && soundbiteSpeaker && (
        <div
          style={{
            position: "absolute",
            left: 56,
            bottom: 48,
            padding: "8px 18px",
            borderLeft: `4px solid ${COLORS.tungstenBright}`,
            backgroundColor: "rgba(10, 12, 18, 0.72)",
            backdropFilter: "blur(4px)",
            opacity: easeOutCubic(seg(localFrame, 2, 16)),
            zIndex: 34,
          }}
        >
          <div style={{ fontFamily: FONT_CONDENSED, fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>
            {soundbiteSpeaker}
          </div>
          {soundbiteRole && (
            <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 700, color: COLORS.tungstenBright }}>
              {soundbiteRole}
            </div>
          )}
        </div>
      )}

      {courtesy && (
        <div
          style={{
            position: "absolute",
            right: 28,
            bottom: 22,
            fontFamily: FONT_MONO,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.72)",
            textShadow: "0 1px 6px rgba(0,0,0,0.9)",
            zIndex: 32,
          }}
        >
          {courtesy}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Authentic Press Article Card (White / Dark Editorial + Yellow Sweep)    */
/* -------------------------------------------------------------------------- */

export interface AuthenticPressCardProps {
  backdropVideoSrc: string;
  localFrame: number;
  durationFrames: number;
  theme?: "light" | "dark";
  outlet: string;
  dateTag: string;
  headline: string;
  bodyBefore: string;
  highlightPhrase: string;
  bodyAfter?: string;
  highlightStartFrac?: number;
  portraitSrc?: string;
  accentColor?: string;
}

export const AuthenticPressCard: React.FC<AuthenticPressCardProps> = ({
  backdropVideoSrc,
  localFrame,
  durationFrames,
  theme = "light",
  outlet,
  dateTag,
  headline,
  bodyBefore,
  highlightPhrase,
  bodyAfter,
  highlightStartFrac = 0.24,
  portraitSrc,
  accentColor = COLORS.crimsonInk,
}) => {
  const { fps } = useVideoConfig();
  const snap = springSnap(localFrame, 0, fps, { damping: 18, stiffness: 210 });
  const hlStart = Math.round(durationFrames * highlightStartFrac);
  const hlProg = easeOutCubic(seg(localFrame, hlStart, hlStart + 36));
  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom: 0.99,
    scaleTo: 1.035,
  });

  const isDark = theme === "dark";
  const cardBg = isDark ? "rgba(18, 20, 26, 0.94)" : "#FAF8F3";
  const textMain = isDark ? "#F5F7FA" : "#14161A";
  const textMuted = isDark ? "rgba(218, 224, 236, 0.80)" : "#4B525C";

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D12", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: isDark ? 0.55 : 0.42 }}>
        <LoopingVideoClip
          src={backdropVideoSrc}
          startLocal={0}
          durationFrames={durationFrames}
          style={{ filter: "blur(6px) brightness(0.7)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "56px 96px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1460,
            backgroundColor: cardBg,
            borderRadius: 12,
            border: isDark ? "1px solid rgba(255,255,255,0.16)" : "1px solid rgba(20,22,26,0.16)",
            boxShadow: "0 38px 96px rgba(0, 0, 0, 0.72)",
            padding: "54px 72px",
            position: "relative",
            overflow: "hidden",
            transform: `translateY(${((1 - snap) * 28).toFixed(1)}px) scale(${drift.scale.toFixed(4)})`,
            opacity: clamp01(0.2 + snap * 0.8),
            display: "grid",
            gridTemplateColumns: portraitSrc ? "1.38fr 0.62fr" : "1fr",
            gap: 44,
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 28,
                  fontWeight: 900,
                  color: accentColor,
                  letterSpacing: "0.02em",
                }}
              >
                {outlet}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  color: textMuted,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                · {dateTag}
              </span>
            </div>

            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 58,
                fontWeight: 700,
                lineHeight: 1.08,
                color: textMain,
                marginBottom: 24,
              }}
            >
              {headline}
            </div>

            <div
              style={{
                fontFamily: FONT_BODY,
                fontSize: 32,
                lineHeight: 1.48,
                color: textMuted,
                fontWeight: 500,
              }}
            >
              {bodyBefore}{" "}
              <HighlightMark progress={hlProg} color={COLORS.highlightYellow}>
                <span
                  style={{
                    color: hlProg >= 0.35 ? "#111418" : textMain,
                    fontWeight: 800,
                    padding: "0 4px",
                  }}
                >
                  {highlightPhrase}
                </span>
              </HighlightMark>
              {bodyAfter ? <> {bodyAfter}</> : null}
            </div>
          </div>

          {portraitSrc && (
            <div
              style={{
                justifySelf: "end",
                width: 340,
                height: 410,
                borderRadius: 10,
                overflow: "hidden",
                border: `3px solid ${isDark ? "rgba(255,255,255,0.22)" : "#1E2228"}`,
                boxShadow: "0 20px 50px rgba(0,0,0,0.42)",
              }}
            >
              <Img
                src={staticFile(portraitSrc)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center top",
                  filter: "grayscale(100%) contrast(1.14)",
                }}
              />
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. True Vertical 9:16 Phone Reel (Moving MP4 ONLY — Never 16:9 JPG!)       */
/* -------------------------------------------------------------------------- */

export interface VerticalPhoneReelV4Props {
  videoSrc: string;
  backdropVideoSrc?: string;
  localFrame: number;
  durationFrames: number;
  handle: string;
  caption: string;
  dmPopups?: Array<{ sender: string; text: string; appearFrac: number }>;
  sidePost?: {
    author: string;
    handle: string;
    text: string;
    appearFrac: number;
  };
}

export const VerticalPhoneReelV4: React.FC<VerticalPhoneReelV4Props> = ({
  videoSrc,
  backdropVideoSrc,
  localFrame,
  durationFrames,
  handle,
  caption,
  dmPopups = [],
  sidePost,
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const drift = continuousDrift(localFrame, safeDur, { scaleFrom: 0.99, scaleTo: 1.03 });
  const showSidePost = sidePost && localFrame >= Math.round(safeDur * sidePost.appearFrac);
  const postSnap = sidePost
    ? springSnap(localFrame, Math.round(safeDur * sidePost.appearFrac), fps, {
        damping: 16,
        stiffness: 240,
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A0F", overflow: "hidden" }}>
      {/* Soft blurred full-bleed ambient echo behind vertical phone (identical to Dhruv's aesthetic!) */}
      <AbsoluteFill style={{ opacity: 0.42 }}>
        <LoopingVideoClip
          src={backdropVideoSrc ?? videoSrc}
          startLocal={0}
          durationFrames={safeDur}
          style={{ filter: "blur(32px) brightness(0.65) saturate(1.15)" }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          transform: `scale(${drift.scale.toFixed(4)})`,
        }}
      >
        {/* Crisp Floating Vertical 9:16 Phone */}
        <div
          style={{
            position: "relative",
            width: 500,
            height: 890,
            borderRadius: 46,
            padding: 14,
            backgroundColor: "#14161A",
            border: "2px solid rgba(255,255,255,0.24)",
            boxShadow: "0 42px 110px rgba(0,0,0,0.88)",
            transform: `rotate(${showSidePost ? -2.0 : -0.8}deg)`,
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: 34,
              overflow: "hidden",
              backgroundColor: "#000000",
            }}
          >
            <LoopingVideoClip src={videoSrc} startLocal={0} durationFrames={safeDur} />

            {/* Minimal top story progress bar */}
            <div style={{ position: "absolute", left: 18, right: 18, top: 18, display: "flex", gap: 6, zIndex: 10 }}>
              <div style={{ flex: 1, height: 3.5, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.3)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${(clamp01(localFrame / safeDur) * 100).toFixed(1)}%`,
                    height: "100%",
                    backgroundColor: "#FFFFFF",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                left: 20,
                top: 32,
                fontFamily: FONT_BODY,
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
                textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                zIndex: 10,
              }}
            >
              {handle}
            </div>

            {caption && (
              <div
                style={{
                  position: "absolute",
                  left: 20,
                  right: 20,
                  bottom: 24,
                  fontFamily: FONT_BODY,
                  fontSize: 21,
                  fontWeight: 600,
                  color: "#FFFFFF",
                  textShadow: "0 2px 12px rgba(0,0,0,0.92)",
                  zIndex: 10,
                }}
              >
                {caption}
              </div>
            )}
          </div>

          {/* Popping DM notifications along side bezel (left when sidePost occupies the right!) */}
          {dmPopups.map((dm, idx) => {
            const appear = Math.round(safeDur * dm.appearFrac);
            if (localFrame < appear) return null;
            const pop = springSnap(localFrame, appear, fps, { damping: 14, stiffness: 280 });
            const sideStyle: React.CSSProperties = sidePost
              ? { left: -290 }
              : { right: -210 };
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  ...sideStyle,
                  top: 150 + idx * 124,
                  width: 340,
                  padding: "14px 18px",
                  borderRadius: 14,
                  backgroundColor: "rgba(22, 26, 34, 0.96)",
                  border: "1.5px solid rgba(255,255,255,0.22)",
                  boxShadow: "0 18px 46px rgba(0,0,0,0.78)",
                  transform: `translateY(${((1 - pop) * 20).toFixed(1)}px) scale(${(0.88 + 0.12 * pop).toFixed(4)})`,
                  opacity: clamp01(pop * 1.4),
                  zIndex: 25,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800, color: COLORS.tungstenBright }}>
                  {dm.sender} · NOW
                </div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: "#FFFFFF", marginTop: 3 }}>
                  {dm.text}
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional authentic social post card next to phone */}
        {showSidePost && sidePost && (
          <div
            style={{
              width: 560,
              padding: "32px 36px",
              borderRadius: 18,
              backgroundColor: "rgba(18, 22, 28, 0.95)",
              border: "1.5px solid rgba(255,255,255,0.18)",
              boxShadow: "0 30px 76px rgba(0,0,0,0.8)",
              transform: `translateX(${((1 - postSnap) * 40).toFixed(1)}px)`,
              opacity: clamp01(postSnap * 1.3),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: "#2563EB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_CONDENSED,
                  fontSize: 24,
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                {sidePost.author.slice(0, 1)}
              </div>
              <div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                  {sidePost.author}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#94A3B8" }}>
                  {sidePost.handle}
                </div>
              </div>
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 26, lineHeight: 1.42, color: "#F1F5F9" }}>
              {sidePost.text}
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Authentic YouTube Comments Stack Over Will Smith 2023                   */
/* -------------------------------------------------------------------------- */

export interface CommentBubble {
  author: string;
  timeAgo: string;
  text: string;
  likes: string;
  appearFrac: number;
}

export const YouTubeCommentsOverlay: React.FC<{
  videoSrc: string;
  localFrame: number;
  durationFrames: number;
  comments: CommentBubble[];
}> = ({ videoSrc, localFrame, durationFrames, comments }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0C10", overflow: "hidden" }}>
      <FullBleedVideoShot
        src={videoSrc}
        localFrame={localFrame}
        durationFrames={durationFrames}
        punchEntry={false}
        scaleFrom={1.03}
        scaleTo={1.08}
        filter="brightness(0.84) contrast(1.06)"
      />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-end",
          paddingRight: 92,
          gap: 20,
          pointerEvents: "none",
        }}
      >
        {comments.map((cm, idx) => {
          const appear = Math.round(durationFrames * cm.appearFrac);
          if (localFrame < appear) return null;
          const pop = springSnap(localFrame, appear, fps, { damping: 14, stiffness: 250 });
          const tx = interpolate(pop, [0, 1], [60, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={idx}
              style={{
                width: 660,
                padding: "22px 26px",
                borderRadius: 16,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 24px 60px rgba(0,0,0,0.62)",
                transform: `translateX(${tx.toFixed(1)}px) rotate(${idx % 2 === 0 ? -1.2 : 1.0}deg)`,
                opacity: clamp01(pop * 1.4),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: idx === 0 ? "#2563EB" : idx === 1 ? "#E11D48" : "#059669",
                    color: "#FFFFFF",
                    fontFamily: FONT_CONDENSED,
                    fontSize: 18,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {cm.author.slice(1, 2).toUpperCase()}
                </div>
                <span style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 700, color: "#111827" }}>
                  {cm.author}
                </span>
                <span style={{ fontFamily: FONT_BODY, fontSize: 15, color: "#6B7280" }}>
                  {cm.timeAgo}
                </span>
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 27, fontWeight: 600, color: "#111827", lineHeight: 1.3 }}>
                {cm.text}
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, color: "#4B5563", marginTop: 8 }}>
                👍 {cm.likes}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Split Reveal + Circular Red "AI GENERATED" Stamp Slam                   */
/* -------------------------------------------------------------------------- */

export const DualAiStampReveal: React.FC<{
  leftVideoSrc: string;
  rightVideoSrc: string;
  localFrame: number;
  durationFrames: number;
  stampText?: string;
  stampAtFrac?: number;
}> = ({
  leftVideoSrc,
  rightVideoSrc,
  localFrame,
  durationFrames,
  stampText = "AI\nGENERATED",
  stampAtFrac = 0.25,
}) => {
  const { fps } = useVideoConfig();
  const stampAt = Math.round(durationFrames * stampAtFrac);
  const stampSnap = localFrame >= stampAt ? springSnap(localFrame, stampAt, fps, { damping: 12, stiffness: 280 }) : 0;
  const stampScale = interpolate(stampSnap, [0, 1], [1.9, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const renderStamp = (rot: number) =>
    localFrame >= stampAt ? (
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${stampScale.toFixed(4)})`,
          width: 260,
          height: 260,
          borderRadius: "50%",
          border: "8px solid #E10E0E",
          boxShadow: "0 0 0 6px rgba(0,0,0,0.35), inset 0 0 0 8px rgba(225,14,14,0.6), 0 18px 44px rgba(0,0,0,0.7)",
          backgroundColor: "rgba(180, 12, 16, 0.26)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          whiteSpace: "pre-line",
          fontFamily: FONT_CONDENSED,
          fontSize: 34,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: "0.08em",
          color: "#FFFFFF",
          textShadow: "0 2px 10px rgba(0,0,0,0.92)",
          opacity: clamp01(stampSnap * 1.4),
        }}
      >
        {stampText}
      </div>
    ) : null;

  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "row", backgroundColor: "#000000" }}>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <LoopingVideoClip src={leftVideoSrc} startLocal={0} durationFrames={durationFrames} />
        {renderStamp(-12)}
      </div>
      <div style={{ width: 6, backgroundColor: "#FFFFFF", zIndex: 10 }} />
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <LoopingVideoClip src={rightVideoSrc} startLocal={0} durationFrames={durationFrames} />
        {renderStamp(10)}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Live AI Prompt-Typing Box Reveal                                        */
/* -------------------------------------------------------------------------- */

export const AiPromptBoxV4: React.FC<{
  backdropVideoSrc: string;
  promptText: string;
  localFrame: number;
  durationFrames: number;
}> = ({ backdropVideoSrc, promptText, localFrame, durationFrames }) => {
  const chars = Math.min(promptText.length, Math.floor(clamp01(localFrame / Math.max(1, durationFrames * 0.72)) * promptText.length));
  const typed = promptText.slice(0, chars);
  const cursorVisible = Math.floor(localFrame / 15) % 2 === 0;
  const generated = localFrame >= Math.round(durationFrames * 0.78);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090D", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: generated ? 0.85 : 0.34 }}>
        <LoopingVideoClip
          src={backdropVideoSrc}
          startLocal={0}
          durationFrames={durationFrames}
          style={{ filter: generated ? "none" : "blur(10px) brightness(0.6)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0 140px" }}>
        <div
          style={{
            width: "100%",
            maxWidth: 1220,
            padding: "28px 34px",
            borderRadius: 24,
            backgroundColor: "rgba(18, 22, 30, 0.92)",
            backdropFilter: "blur(12px)",
            border: `2px solid ${generated ? "#22C55E" : "rgba(255,255,255,0.22)"}`,
            boxShadow: "0 30px 90px rgba(0,0,0,0.82)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 28,
            opacity: generated ? 0.15 : 1,
          }}
        >
          <div style={{ fontFamily: FONT_BODY, fontSize: 32, color: "#FFFFFF", fontWeight: 500, flex: 1 }}>
            {typed}
            <span style={{ color: COLORS.tungstenBright, opacity: cursorVisible ? 1 : 0 }}>|</span>
          </div>
          <div
            style={{
              padding: "14px 30px",
              borderRadius: 999,
              backgroundColor: generated ? "#22C55E" : "#FFFFFF",
              color: "#0A0C10",
              fontFamily: FONT_CONDENSED,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: "0.08em",
              flexShrink: 0,
            }}
          >
            {generated ? "DONE" : "GENERATE"}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Hard Black Reset / Boom Impact                                          */
/* -------------------------------------------------------------------------- */

export const HardBlackReset: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }} />
);
