import React from "react";
import {
  AbsoluteFill,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useVideoConfig,
} from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  clamp01,
  continuousDrift,
  easeOutCubic,
  seg,
  springSnap,
} from "../../../lib/nitish-doc";
import { getClipLoopFrames } from "../timeline";

export interface LoopingVideoClipProps {
  src: string;
  startLocal?: number;
  durationFrames: number;
  playbackRate?: number;
  style?: React.CSSProperties;
}

/**
 * Beat-local <Sequence> + <Loop> wrapper around <OffthreadVideo>.
 * Ensures <OffthreadVideo> always receives frame indices within [0, clipFrames - 1]
 * regardless of global composition frame (0..59303).
 */
export const LoopingVideoClip: React.FC<LoopingVideoClipProps> = ({
  src,
  startLocal = 0,
  durationFrames,
  playbackRate = 1,
  style,
}) => {
  const safeFrom = Math.max(0, Math.round(startLocal));
  const safeDur = Math.max(1, Math.round(durationFrames));
  const loopFrames = getClipLoopFrames(src, playbackRate);

  return (
    <Sequence from={safeFrom} durationInFrames={safeDur} layout="none">
      <Loop durationInFrames={loopFrames} layout="none">
        <OffthreadVideo
          src={staticFile(src)}
          muted
          playbackRate={playbackRate}
          pauseWhenBuffering
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...style,
          }}
        />
      </Loop>
    </Sequence>
  );
};

export interface SoundbiteVideoClipProps {
  src: string;
  durationFrames: number;
  style?: React.CSSProperties;
}

/**
 * Beat-local non-looped <Sequence> wrapper around <OffthreadVideo> for lip-synced
 * real-world soundbite clips synced 1:1 to mix.wav.
 */
export const SoundbiteVideoClip: React.FC<SoundbiteVideoClipProps> = ({
  src,
  durationFrames,
  style,
}) => {
  const safeDur = Math.max(1, Math.round(durationFrames));
  return (
    <Sequence durationInFrames={safeDur} layout="none">
      <OffthreadVideo
        src={staticFile(src)}
        muted
        pauseWhenBuffering
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          ...style,
        }}
      />
    </Sequence>
  );
};

export interface MotionPhotoLayerProps {
  src: string;
  localFrame: number;
  durationFrames: number;
  scaleFrom?: number;
  scaleTo?: number;
  xFrom?: number;
  xTo?: number;
  yFrom?: number;
  yTo?: number;
  rotateFromDeg?: number;
  rotateToDeg?: number;
  filter?: string;
  opacity?: number;
}

export const MotionPhotoLayer: React.FC<MotionPhotoLayerProps> = ({
  src,
  localFrame,
  durationFrames,
  scaleFrom = 1.04,
  scaleTo = 1.15,
  xFrom = -18,
  xTo = 18,
  yFrom = 8,
  yTo = -10,
  rotateFromDeg = -0.8,
  rotateToDeg = 0.6,
  filter = "contrast(1.08) saturate(1.06)",
  opacity = 1,
}) => {
  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom,
    scaleTo,
    xFrom,
    xTo,
    yFrom,
    yTo,
    rotateFromDeg,
    rotateToDeg,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <div
        style={{
          position: "absolute",
          inset: -60,
          transform: `translate3d(${drift.x.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0px) rotate(${drift.rotateDeg.toFixed(2)}deg) scale(${drift.scale.toFixed(4)})`,
          transformOrigin: "center center",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export interface EditorialHeadlinePlateProps {
  kicker?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  localFrame: number;
  accentColor?: string;
  align?: "left" | "center" | "right";
  position?: "top-left" | "bottom-left" | "center" | "bottom-center";
  maxWidth?: number;
  variant?: "minimal-type" | "editorial-bar" | "hidden";
}

export const EditorialHeadlinePlate: React.FC<EditorialHeadlinePlateProps> = ({
  kicker,
  title,
  subtitle,
  localFrame,
  accentColor = COLORS.crimsonInk,
  align = "left",
  position = "bottom-left",
  maxWidth = 1240,
  variant = "editorial-bar",
}) => {
  const { fps } = useVideoConfig();
  if (variant === "hidden") return null;

  const snap = springSnap(localFrame, 0, fps, { damping: 16, stiffness: 260 });
  const tx = interpolate(snap, [0, 1], [align === "right" ? 40 : -40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = clamp01(0.76 + snap * 0.24);

  const posStyle: React.CSSProperties =
    position === "top-left"
      ? { left: 68, top: 108 }
      : position === "center"
        ? { left: "50%", top: "50%", transform: `translate(-50%, -50%) translateX(${tx.toFixed(1)}px)` }
        : position === "bottom-center"
          ? { left: "50%", bottom: 72, transform: `translateX(-50%) translateY(${((1 - snap) * 26).toFixed(1)}px)` }
          : { left: 68, bottom: 76 };

  if (variant === "minimal-type") {
    const isBottom = position === "bottom-left" || position === "bottom-center";
    return (
      <>
        {isBottom && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 310,
              background:
                "linear-gradient(180deg, rgba(8, 10, 14, 0) 0%, rgba(8, 10, 14, 0.42) 60%, rgba(8, 10, 14, 0.68) 100%)",
              pointerEvents: "none",
              zIndex: 28,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            ...posStyle,
            maxWidth,
            zIndex: 30,
            opacity: op,
            transform:
              position === "center" || position === "bottom-center"
                ? posStyle.transform
                : `translateX(${tx.toFixed(1)}px)`,
            pointerEvents: "none",
          }}
        >
          <div style={{ textAlign: align }}>
            {kicker && (
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: COLORS.tungstenBright,
                  textShadow: "0 2px 10px rgba(0, 0, 0, 0.92)",
                  marginBottom: 8,
                }}
              >
                {kicker}
              </div>
            )}
            <div
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
                color: "#FFFFFF",
                textShadow:
                  "0 4px 18px rgba(0, 0, 0, 0.92), 0 1px 4px rgba(0, 0, 0, 0.88)",
              }}
            >
              {title}
            </div>
            {subtitle && (
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 27,
                  fontWeight: 600,
                  lineHeight: 1.35,
                  color: "rgba(244, 247, 252, 0.94)",
                  textShadow: "0 2px 12px rgba(0, 0, 0, 0.92)",
                  marginTop: 10,
                }}
              >
                {subtitle}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        ...posStyle,
        maxWidth,
        zIndex: 30,
        opacity: op,
        transform:
          position === "center" || position === "bottom-center"
            ? posStyle.transform
            : `translateX(${tx.toFixed(1)}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "24px 32px",
          borderRadius: 12,
          backgroundColor: "rgba(10, 12, 18, 0.84)",
          borderLeft: align === "left" ? `6px solid ${accentColor}` : undefined,
          borderRight: align === "right" ? `6px solid ${accentColor}` : undefined,
          borderTop: "1px solid rgba(255, 255, 255, 0.14)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          boxShadow: "0 20px 54px rgba(0, 0, 0, 0.78)",
          textAlign: align,
        }}
      >
        {kicker && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: accentColor === COLORS.crimsonInk ? COLORS.tungstenBright : accentColor,
              marginBottom: 8,
            }}
          >
            {kicker}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: "-0.01em",
            color: "#FFFFFF",
            textShadow: "0 4px 16px rgba(0, 0, 0, 0.75)",
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 27,
              fontWeight: 600,
              lineHeight: 1.35,
              color: "rgba(235, 240, 248, 0.9)",
              marginTop: 10,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

export interface StampSlamProps {
  text: string;
  localFrame: number;
  appearAt?: number;
  variant?: "crimson" | "emerald" | "amber";
  rotateDeg?: number;
  position?: React.CSSProperties;
}

export const StampSlam: React.FC<StampSlamProps> = ({
  text,
  localFrame,
  appearAt = 0,
  variant = "crimson",
  rotateDeg = -6,
  position = { right: 86, top: 92 },
}) => {
  const { fps } = useVideoConfig();
  if (localFrame < appearAt) return null;

  const snap = springSnap(localFrame, appearAt, fps, { damping: 14, stiffness: 280 });
  const scale = interpolate(snap, [0, 1], [1.65, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = clamp01(seg(localFrame, appearAt, appearAt + 10));

  const borderColor =
    variant === "emerald"
      ? "#22C55E"
      : variant === "amber"
        ? COLORS.tungstenBright
        : COLORS.crimsonInk;
  const bgColor =
    variant === "emerald"
      ? "rgba(8, 42, 24, 0.92)"
      : variant === "amber"
        ? "rgba(44, 30, 8, 0.92)"
        : "rgba(56, 8, 12, 0.92)";

  return (
    <div
      style={{
        position: "absolute",
        ...position,
        zIndex: 42,
        opacity: op,
        transform: `rotate(${rotateDeg}deg) scale(${scale.toFixed(4)})`,
        padding: "12px 28px",
        borderRadius: 8,
        backgroundColor: bgColor,
        border: `4px solid ${borderColor}`,
        boxShadow: `0 18px 44px rgba(0, 0, 0, 0.8), 0 0 28px ${borderColor}55`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT_CONDENSED,
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#FFFFFF",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export interface KineticStatPillProps {
  label: string;
  value: string;
  localFrame: number;
  appearAt?: number;
  accentColor?: string;
  style?: React.CSSProperties;
}

export const KineticStatPill: React.FC<KineticStatPillProps> = ({
  label,
  value,
  localFrame,
  appearAt = 0,
  accentColor = COLORS.tungstenBright,
  style,
}) => {
  const { fps } = useVideoConfig();
  if (localFrame < appearAt) return null;
  const snap = springSnap(localFrame, appearAt, fps, { damping: 18, stiffness: 240 });
  const ty = interpolate(snap, [0, 1], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        padding: "12px 22px",
        borderRadius: 10,
        backgroundColor: "rgba(12, 15, 22, 0.9)",
        border: `2px solid ${accentColor}`,
        boxShadow: "0 14px 36px rgba(0, 0, 0, 0.72)",
        opacity: clamp01(snap * 1.4),
        transform: `translateY(${ty.toFixed(1)}px)`,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "rgba(224, 232, 242, 0.86)",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: FONT_CONDENSED,
          fontSize: 36,
          fontWeight: 900,
          color: accentColor,
          letterSpacing: "0.02em",
        }}
      >
        {value}
      </span>
    </div>
  );
};

export interface CutawayPipCardProps {
  imageSrc?: string;
  videoSrc?: string;
  caption: string;
  localFrame: number;
  startLocal: number;
  durationFrames: number;
  accentColor?: string;
  side?: "right" | "left";
  top?: number;
  width?: number;
  height?: number;
  edgeOffset?: number;
}

/**
 * Animated 2D picture-in-picture cutaway frame that slides in during a sub-beat
 * so no beat holds a single visual layout > 3 seconds.
 */
export const CutawayPipCard: React.FC<CutawayPipCardProps> = ({
  imageSrc,
  videoSrc,
  caption,
  localFrame,
  startLocal,
  durationFrames,
  accentColor = COLORS.tungstenBright,
  side = "right",
  top = 112,
  width = 520,
  height = 332,
  edgeOffset = 64,
}) => {
  const { fps } = useVideoConfig();
  if (localFrame < startLocal) return null;

  const snap = springSnap(localFrame, startLocal, fps, { damping: 18, stiffness: 220 });
  const tx = interpolate(snap, [0, 1], [side === "right" ? 80 : -80, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const drift = continuousDrift(Math.max(0, localFrame - startLocal), Math.max(1, durationFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.06,
    rotateFromDeg: side === "right" ? 1.4 : -1.4,
    rotateToDeg: side === "right" ? -0.6 : 0.6,
  });

  const mediaHeight = Math.max(120, height - 58);

  return (
    <div
      style={{
        position: "absolute",
        [side]: edgeOffset,
        top,
        width,
        height,
        zIndex: 32,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#0D1017",
        border: `2.5px solid ${accentColor}`,
        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.85)",
        opacity: clamp01(snap * 1.4),
        transform: `translateX(${tx.toFixed(1)}px) rotate(${drift.rotateDeg.toFixed(2)}deg)`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: mediaHeight,
          overflow: "hidden",
        }}
      >
        {videoSrc ? (
          <LoopingVideoClip
            src={videoSrc}
            startLocal={startLocal}
            durationFrames={durationFrames}
          />
        ) : imageSrc ? (
          <Img
            src={staticFile(imageSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${drift.scale.toFixed(4)})`,
            }}
          />
        ) : null}
      </div>
      <div
        style={{
          height: 58,
          padding: "0 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "rgba(12, 14, 20, 0.96)",
          borderTop: `1.5px solid ${accentColor}66`,
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#F3F6FA",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {caption}
        </span>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: accentColor,
            flexShrink: 0,
          }}
        />
      </div>
    </div>
  );
};

export interface MultiStepProgressBarProps {
  steps: string[];
  activeStep: number;
  accentColor?: string;
}

export const MultiStepProgressBar: React.FC<MultiStepProgressBarProps> = ({
  steps,
  activeStep,
  accentColor = COLORS.tungstenBright,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 68,
        right: 68,
        top: 64,
        zIndex: 36,
        display: "flex",
        gap: 12,
        pointerEvents: "none",
      }}
    >
      {steps.map((label, i) => {
        const active = i <= activeStep;
        const current = i === activeStep;
        return (
          <div
            key={i}
            style={{
              flex: 1,
              padding: "8px 14px",
              borderRadius: 8,
              backgroundColor: current
                ? "rgba(18, 22, 32, 0.94)"
                : active
                  ? "rgba(14, 18, 26, 0.85)"
                  : "rgba(10, 12, 18, 0.65)",
              border: `1.5px solid ${current ? accentColor : active ? `${accentColor}77` : "rgba(255,255,255,0.14)"}`,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                backgroundColor: active ? accentColor : "rgba(255,255,255,0.15)",
                color: active ? "#0D1017" : "#DCE4F0",
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 900,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {i + 1}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: current ? "#FFFFFF" : "rgba(220, 228, 240, 0.78)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const easeReveal = (f: number, start: number, dur: number = 22): number =>
  easeOutCubic(seg(f, start, start + dur));
