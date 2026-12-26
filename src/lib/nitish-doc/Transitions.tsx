import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, clamp01, easeInOutCubic, easeOutCubic } from "./tokens";
import type { TransitionKind } from "./types";

export const BeatDurationContext = React.createContext<number | null>(null);

export const useBeatDuration = (): number => {
  const beatDuration = React.useContext(BeatDurationContext);
  const { durationInFrames } = useVideoConfig();
  return beatDuration ?? durationInFrames;
};

export interface TransitionSceneItem {
  id: string;
  startFrame: number;
  endFrame: number;
  transitionIn?: TransitionKind;
  transitionFrames?: number;
  render: (localFrame: number, durationFrames: number) => React.ReactNode;
}

export interface TransitionDeckProps {
  scenes: TransitionSceneItem[];
  /** Default transition duration in frames at 60 fps (12-18f = 0.20-0.30s; default 14) */
  defaultTransitionFrames?: number;
}

interface ActiveTransitionState {
  outgoing: TransitionSceneItem;
  incoming: TransitionSceneItem;
  kind: TransitionKind;
  progress: number;
}

/**
 * Multi-scene 60fps transition compositor.
 * - Supports "cut", "crimson-wipe", "paper-tear", "whip-slide", "zoom-punch", and "flash-cut".
 * - Prevents text-on-text collisions by clearing outgoing scenes cleanly before/as incoming hero reveals.
 * - Guarantees zero flat solid-color walls and caps flash-cut overlay <= 0.42.
 */
export const TransitionDeck: React.FC<TransitionDeckProps> = ({
  scenes,
  defaultTransitionFrames = 14,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, "");

  if (scenes.length === 0) {
    return null;
  }

  // Clamp transition frames to <= 21f (0.35s @ 60fps) per spec rule
  const clampTransFrames = (raw?: number): number => {
    const val = raw ?? defaultTransitionFrames;
    return Math.max(4, Math.min(21, Math.round(val)));
  };

  // Find active transition boundary if current frame falls inside an overlapping transition window
  let activeTransition: ActiveTransitionState | null = null;
  for (let i = 1; i < scenes.length; i++) {
    const incoming = scenes[i];
    const outgoing = scenes[i - 1];
    const kind: TransitionKind = incoming.transitionIn ?? "cut";
    if (kind === "cut") continue;

    const totalT = clampTransFrames(incoming.transitionFrames);
    const pre = Math.floor(totalT * 0.36);
    const post = totalT - pre;
    const winStart = incoming.startFrame - pre;
    const winEnd = incoming.startFrame + post;

    if (frame >= winStart && frame < winEnd) {
      const progress = clamp01((frame - winStart) / Math.max(1, totalT));
      activeTransition = { outgoing, incoming, kind, progress };
      break;
    }
  }

  if (activeTransition) {
    const { outgoing, incoming, kind, progress } = activeTransition;
    const outDuration = Math.max(1, outgoing.endFrame - outgoing.startFrame);
    const inDuration = Math.max(1, incoming.endFrame - incoming.startFrame);
    const outLocal = Math.max(0, frame - outgoing.startFrame);
    const inLocal = Math.max(0, frame - incoming.startFrame);

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: COLORS.obsidian }}>
        {renderTransitionPair({
          uid,
          kind,
          progress,
          outgoingNode: (
            <BeatDurationContext.Provider value={outDuration}>
              {outgoing.render(outLocal, outDuration)}
            </BeatDurationContext.Provider>
          ),
          incomingNode: (
            <BeatDurationContext.Provider value={inDuration}>
              {incoming.render(inLocal, inDuration)}
            </BeatDurationContext.Provider>
          ),
        })}
      </AbsoluteFill>
    );
  }

  // No active transition: find the single active scene for this frame
  let activeScene = scenes[scenes.length - 1];
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (frame >= s.startFrame && frame < s.endFrame) {
      activeScene = s;
      break;
    }
    if (frame < s.startFrame) {
      activeScene = s;
      break;
    }
  }

  const durationFrames = Math.max(1, activeScene.endFrame - activeScene.startFrame);
  const localFrame = Math.max(0, Math.min(durationFrames, frame - activeScene.startFrame));

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: COLORS.obsidian }}>
      <BeatDurationContext.Provider value={durationFrames}>
        {activeScene.render(localFrame, durationFrames)}
      </BeatDurationContext.Provider>
    </AbsoluteFill>
  );
};

interface TransitionPairArgs {
  uid: string;
  kind: TransitionKind;
  progress: number;
  outgoingNode: React.ReactNode;
  incomingNode: React.ReactNode;
}

const renderTransitionPair = ({
  uid,
  kind,
  progress,
  outgoingNode,
  incomingNode,
}: TransitionPairArgs): React.ReactNode => {
  const p = clamp01(progress);

  if (kind === "crimson-wipe") {
    // Textured crimson editorial ribbon sweeps across cleanly (leaves scenes visible above/below)
    const e = easeInOutCubic(p);
    // 54%-tall ribbon sweeps from +104% (off bottom) to -60% (off top)
    const panelTopPct = 104 - e * 164;
    const outOpacity = 1 - easeOutCubic(clamp01((p - 0.25) / 0.4));
    const inOpacity = easeOutCubic(clamp01((p - 0.28) / 0.42));
    const inScale = 1.03 - 0.03 * easeOutCubic(clamp01((p - 0.28) / 0.72));

    return (
      <>
        {outOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              opacity: outOpacity,
              transform: `translateY(${(-e * 34).toFixed(1)}px) scale(${(1 - e * 0.025).toFixed(4)})`,
            }}
          >
            {outgoingNode}
          </AbsoluteFill>
        )}
        {inOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              opacity: inOpacity,
              transform: `scale(${inScale.toFixed(4)})`,
            }}
          >
            {incomingNode}
          </AbsoluteFill>
        )}

        {/* Textured crimson archival wipe ribbon with bright halftone rules, paper grain, & 6px gold borders */}
        <div
          style={{
            position: "absolute",
            left: "-6%",
            right: "-6%",
            top: `${panelTopPct}%`,
            height: "54%",
            transform: "skewY(-2.4deg)",
            background: [
              "radial-gradient(ellipse 85% 65% at 50% 48%, rgba(196, 34, 42, 0.96) 0%, rgba(116, 18, 26, 0.97) 58%, rgba(68, 10, 16, 0.98) 100%)",
              "repeating-linear-gradient(125deg, rgba(255,244,214,0.08) 0px, rgba(255,244,214,0.08) 2px, rgba(20,4,6,0.14) 2px, rgba(20,4,6,0.14) 6px)",
            ].join(", "),
            borderTop: "6px solid #F0C060",
            borderBottom: "6px solid #F0C060",
            boxShadow:
              "0 -22px 48px rgba(0, 0, 0, 0.72), 0 22px 48px rgba(0, 0, 0, 0.72), inset 0 0 70px rgba(255, 220, 160, 0.14)",
            pointerEvents: "none",
            overflow: "hidden",
          }}
        >
          {/* Procedural paper grain texture inside ribbon */}
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 1920 1080"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, opacity: 0.34, mixBlendMode: "overlay" }}
          >
            <defs>
              <filter id={`wipe-tex-${uid}`}>
                <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves={3} seed={11} />
                <feColorMatrix type="saturate" values="0" />
              </filter>
            </defs>
            <rect width="1920" height="1080" filter={`url(#wipe-tex-${uid})`} />
          </svg>
          {/* Bright double cream/gold horizontal rule across center */}
          <div
            style={{
              position: "absolute",
              left: "6%",
              right: "6%",
              top: "47%",
              height: 12,
              borderTop: "3px solid rgba(255, 246, 224, 0.92)",
              borderBottom: "3px solid rgba(240, 192, 96, 0.92)",
              boxShadow: "0 0 18px rgba(240, 192, 96, 0.45)",
            }}
          />
        </div>
      </>
    );
  }

  if (kind === "paper-tear") {
    // Multi-layer ragged torn paper edge split (never evenodd single polygon hole)
    const e = easeInOutCubic(p);
    const splitPct = e * 62;
    // Outgoing scene fades out cleanly across first 65% inside the departing paper halves
    const outOpacity = clamp01(1 - e / 0.65);
    const inOpacity = easeOutCubic(clamp01((p - 0.12) / 0.55));
    const inScale = 0.965 + 0.035 * easeOutCubic(p);

    // Jagged horizontal tear line across middle (y around 50%)
    const topHalfClip =
      "polygon(0% 0%, 100% 0%, 100% 51%, 93% 47%, 85% 53%, 77% 46%, 69% 52%, 61% 48%, 52% 54%, 44% 47%, 35% 53%, 27% 46%, 18% 52%, 9% 48%, 0% 52%)";
    const bottomHalfClip =
      "polygon(0% 51%, 9% 47%, 18% 51%, 27% 45%, 35% 52%, 44% 46%, 52% 53%, 61% 47%, 69% 51%, 77% 45%, 85% 52%, 93% 46%, 100% 50%, 100% 100%, 0% 100%)";

    return (
      <>
        {/* Incoming scene revealed cleanly underneath */}
        <AbsoluteFill
          style={{
            opacity: inOpacity,
            transform: `scale(${inScale.toFixed(4)})`,
          }}
        >
          {incomingNode}
        </AbsoluteFill>

        {/* Top departing torn paper layer with aged fiber lip + deep drop shadow */}
        {outOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              transform: `translateY(${(-splitPct).toFixed(2)}%) rotate(${(-e * 2.2).toFixed(2)}deg)`,
              filter: "drop-shadow(0 18px 26px rgba(0, 0, 0, 0.82))",
              pointerEvents: "none",
            }}
          >
            {/* Paper fiber backing lip slightly offset below */}
            <AbsoluteFill
              style={{
                backgroundColor: COLORS.newsprintAged,
                clipPath: topHalfClip,
                transform: "translateY(8px)",
                opacity: clamp01(1 - e * 0.9),
              }}
            />
            {/* Outgoing scene surface */}
            <AbsoluteFill
              style={{
                clipPath: topHalfClip,
                opacity: outOpacity,
              }}
            >
              {outgoingNode}
            </AbsoluteFill>
          </AbsoluteFill>
        )}

        {/* Bottom departing torn paper layer with aged fiber lip + deep drop shadow */}
        {outOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              transform: `translateY(${splitPct.toFixed(2)}%) rotate(${(e * 2.2).toFixed(2)}deg)`,
              filter: "drop-shadow(0 -18px 26px rgba(0, 0, 0, 0.82))",
              pointerEvents: "none",
            }}
          >
            {/* Paper fiber backing lip slightly offset above */}
            <AbsoluteFill
              style={{
                backgroundColor: COLORS.newsprint,
                clipPath: bottomHalfClip,
                transform: "translateY(-8px)",
                opacity: clamp01(1 - e * 0.9),
              }}
            />
            <AbsoluteFill
              style={{
                clipPath: bottomHalfClip,
                opacity: outOpacity,
              }}
            >
              {outgoingNode}
            </AbsoluteFill>
          </AbsoluteFill>
        )}
      </>
    );
  }

  if (kind === "whip-slide") {
    const e = easeInOutCubic(p);
    const outX = -e * 102;
    const inX = (1 - e) * 102;
    const outScale = 1 - e * 0.04;
    const inScale = 1.04 - e * 0.04;

    return (
      <>
        <AbsoluteFill
          style={{
            transform: `translateX(${outX.toFixed(2)}%) scale(${outScale.toFixed(4)})`,
            opacity: clamp01(1 - e * 0.35),
          }}
        >
          {outgoingNode}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateX(${inX.toFixed(2)}%) scale(${inScale.toFixed(4)})`,
            boxShadow: "-24px 0 48px rgba(0, 0, 0, 0.85)",
          }}
        >
          {incomingNode}
        </AbsoluteFill>
        {/* Crisp crimson-gold motion edge streak tracking the seam */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${(inX - 0.6).toFixed(2)}%`,
            width: 14,
            background: `linear-gradient(180deg, ${COLORS.crimsonStroke} 0%, ${COLORS.tungsten} 50%, ${COLORS.crimsonStroke} 100%)`,
            opacity: 0.75 * Math.sin(p * Math.PI),
            boxShadow: "0 0 28px rgba(217, 164, 65, 0.55)",
            pointerEvents: "none",
          }}
        />
      </>
    );
  }

  if (kind === "zoom-punch") {
    // Signature zoom-out + brief blur settle with zero dark midpoint dip
    const outOpacity = 1 - easeInOutCubic(clamp01((p - 0.10) / 0.62));
    const inOpacity = easeOutCubic(clamp01(p / 0.58));
    const outScale = 1 + 0.14 * easeOutCubic(clamp01(p / 0.72));
    const inScale = 1.12 - 0.12 * easeOutCubic(p);
    const inBlur = (1 - easeOutCubic(clamp01(p / 0.75))) * 5.5;
    const outBlur = easeOutCubic(clamp01(p / 0.70)) * 3.5;

    return (
      <>
        {outOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              opacity: outOpacity,
              transform: `scale(${outScale.toFixed(4)})`,
              filter: outBlur > 0.2 ? `blur(${outBlur.toFixed(1)}px)` : undefined,
            }}
          >
            {outgoingNode}
          </AbsoluteFill>
        )}
        {inOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              opacity: inOpacity,
              transform: `scale(${inScale.toFixed(4)})`,
              filter: inBlur > 0.2 ? `blur(${inBlur.toFixed(1)}px)` : undefined,
            }}
          >
            {incomingNode}
          </AbsoluteFill>
        )}
      </>
    );
  }

  if (kind === "flash-cut") {
    // Warm golden-yellow Film Burn sweep aligned peak-on-cut (overlay strictly <= 0.42)
    const showIncoming = p >= 0.48;
    const bell = Math.exp(-Math.pow((p - 0.48) / 0.20, 2));
    const overlayOpacity = Math.min(0.42, 0.42 * bell);
    const sweepX = -15 + p * 130;
    const inScale = showIncoming ? 1.07 - 0.07 * easeOutCubic(clamp01((p - 0.48) / 0.52)) : 1.0;

    return (
      <>
        <AbsoluteFill
          style={{
            transform: `scale(${inScale.toFixed(4)})`,
          }}
        >
          {showIncoming ? incomingNode : outgoingNode}
        </AbsoluteFill>
        {overlayOpacity > 0.01 && (
          <AbsoluteFill
            style={{
              background: [
                `radial-gradient(ellipse 68% 92% at ${sweepX.toFixed(1)}% 48%, rgba(255, 250, 214, 0.98) 0%, rgba(252, 206, 82, 0.85) 32%, rgba(232, 118, 28, 0.55) 64%, rgba(152, 26, 18, 0.0) 100%)`,
                "linear-gradient(112deg, rgba(255, 232, 146, 0.30) 0%, rgba(255, 198, 66, 0.52) 48%, rgba(212, 62, 20, 0.24) 100%)",
              ].join(", "),
              opacity: overlayOpacity,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        )}
      </>
    );
  }

  // Fallback cut
  return <AbsoluteFill>{p >= 0.5 ? incomingNode : outgoingNode}</AbsoluteFill>;
};
