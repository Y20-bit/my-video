import React from "react";
import { COLORS, clamp01, easeOutCubic } from "./tokens";

export interface HighlightMarkProps {
  children: React.ReactNode;
  /** Sweep progress 0..1 */
  progress: number;
  /** Highlighter ink color (default #E5F41D) */
  color?: string;
  /** Marker tip skew angle in degrees (default -8) */
  skewDeg?: number;
}

/**
 * DOM-locked inline highlighter marker sweep (#E5F41D).
 * Wraps exact inline span children so highlighting never drifts from typography layout.
 */
export const HighlightMark: React.FC<HighlightMarkProps> = ({
  children,
  progress,
  color = COLORS.highlightYellow,
  skewDeg = -8,
}) => {
  const p = easeOutCubic(progress);
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        padding: "0 0.14em",
        verticalAlign: "baseline",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: "-0.08em",
          right: "-0.08em",
          top: "7%",
          bottom: "5%",
          backgroundColor: color,
          transformOrigin: "left center",
          transform: `scaleX(${p}) skewX(${skewDeg}deg)`,
          zIndex: 0,
          opacity: 0.92,
          borderRadius: "2px 6px 3px 5px",
          pointerEvents: "none",
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

export interface InkCircleProps {
  children: React.ReactNode;
  /** Draw progress 0..1 */
  progress: number;
  /** Ink stroke color (default #E10E0E) */
  color?: string;
  /** SVG vector-effect stroke width in px (default 4.5) */
  strokeWidth?: number;
  /** Optional second sketchy loop pass (default false) */
  doubleRing?: boolean;
}

/**
 * DOM-locked hand-drawn ink circle wrapping exact inline target text.
 * Uses viewBox="0 0 100 100" preserveAspectRatio="none" inside a tight inline-block box,
 * eliminating hardcoded parent coordinate drift across font sizes and camera zooms.
 */
export const InkCircle: React.FC<InkCircleProps> = ({
  children,
  progress,
  color = COLORS.crimsonInk,
  strokeWidth = 4.5,
  doubleRing = false,
}) => {
  const p = easeOutCubic(clamp01(progress));
  // Path length in 0..100 viewBox space (~288 units)
  const pathLen = 290;
  const primaryPath =
    "M 6 46 C 8 10, 44 4, 88 18 C 99 24, 98 76, 82 88 C 54 98, 12 94, 4 60 C 2 38, 16 14, 48 9";
  const secondaryPath =
    "M 11 54 C 14 14, 52 8, 91 23 C 97 34, 93 79, 76 90 C 46 97, 15 88, 8 56";

  const secondP = easeOutCubic(clamp01((progress - 0.18) / 0.82));

  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        padding: "0 0.08em",
        verticalAlign: "baseline",
      }}
    >
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
      {p > 0.005 && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: "-18% -10%",
            width: "120%",
            height: "136%",
            overflow: "visible",
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          <path
            d={primaryPath}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            strokeDasharray={pathLen}
            strokeDashoffset={(1 - p) * pathLen}
            opacity={0.94}
          />
          {doubleRing && secondP > 0.005 && (
            <path
              d={secondaryPath}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth * 0.62}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              strokeDasharray={pathLen}
              strokeDashoffset={(1 - secondP) * pathLen}
              opacity={0.72}
            />
          )}
        </svg>
      )}
    </span>
  );
};

export interface InkUnderlineProps {
  children: React.ReactNode;
  /** Draw progress 0..1 */
  progress: number;
  /** Ink stroke color (default #E10E0E) */
  color?: string;
  /** SVG vector-effect stroke width in px (default 5) */
  strokeWidth?: number;
}

/**
 * DOM-locked hand-drawn ink underline positioned directly beneath inline target text.
 */
export const InkUnderline: React.FC<InkUnderlineProps> = ({
  children,
  progress,
  color = COLORS.crimsonInk,
  strokeWidth = 5,
}) => {
  const p = easeOutCubic(clamp01(progress));
  const pathLen = 112;

  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        verticalAlign: "baseline",
      }}
    >
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
      {p > 0.005 && (
        <svg
          viewBox="0 0 100 20"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            left: "-2%",
            width: "104%",
            bottom: "-10%",
            height: "0.26em",
            minHeight: 8,
            overflow: "visible",
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          <path
            d="M 1 13 Q 48 4 99 11"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            strokeDasharray={pathLen}
            strokeDashoffset={(1 - p) * pathLen}
            opacity={0.95}
          />
        </svg>
      )}
    </span>
  );
};
