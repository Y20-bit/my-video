import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FONT_MONO,
  FONT_SANS,
  PALETTE,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  seg,
} from "../worldBible";

export interface DiegeticSocialFeedProps {
  clip: "scooter" | "dinner";
  localFrame: number;
  durationFrames: number;
}

const COMMENTS = [
  { frameOffset: 54, handle: "@mark.r", text: "Wait, when did you meet her?!" },
  { frameOffset: 67, handle: "@nina.v", text: "Congrats bro — she looks thrilled!" },
  { frameOffset: 80, handle: "@dev.k", text: "Finally! Dinner looks unreal" },
  { frameOffset: 94, handle: "@chris.p", text: "Bring her Saturday!" },
];

/**
 * Engine D: Dark-mode moody smartphone evidence mockup seated inside the
 * obsidian Cold Case Silicon palette.
 *
 * Embeds the REAL verified Flow 9:16 proof clips:
 * - "scooter": `ai2027/video/flow_a1_07_scooter.mp4` (graded moody night)
 * - "dinner": `ai2027/video/flow_a1_08_phone_dinner.mp4` (comment notifications
 *   frame-locked to `ui_pop.wav` cues at 53.90 / 54.12 / 54.34 / 54.56 s)
 *
 * NOTE: Visually inspected clips carry a tiny bottom-right "Veo" label —
 * covered 100% cleanly by the authentic dark-mode player footer UI bar.
 */
export const DiegeticSocialFeed: React.FC<DiegeticSocialFeedProps> = ({
  clip,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const isDinner = clip === "dinner";
  const videoSrc = isDinner
    ? "ai2027/video/flow_a1_08_phone_dinner.mp4"
    : "ai2027/video/flow_a1_07_scooter.mp4";

  // Subtle moody grading integrates bright yellow daylight scooter clip smoothly into obsidian dusk
  const videoGrade = isDinner
    ? "brightness(0.84) contrast(1.09) saturate(0.82)"
    : "brightness(0.68) contrast(1.13) saturate(0.66) hue-rotate(-8deg)";

  // Gentle push-in camera inside dark tabletop void
  const phoneScale = isDinner
    ? 0.99 + easeInOutCubic(t) * 0.03
    : 0.96 + easeInOutCubic(t) * 0.045;
  const phoneX = 0;

  // Next-clip tease at 56.70s (frame 222 of b019, narrator says "Next clip,")
  const nextClipProg = isDinner ? easeOutCubic(seg(localFrame, 216, 236)) : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Unified blurred dark ambient glow derived from the SAME clip (zero bright daylight clash!) */}
      <AbsoluteFill style={{ opacity: 0.24 }}>
        <OffthreadVideo
          src={staticFile(videoSrc)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(46px) brightness(0.45) saturate(0.65)",
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(11,14,20,0.28) 0%, rgba(11,14,20,0.88) 78%, rgba(7,9,13,0.96) 100%)",
        }}
      />

      {/* Minimal Evidence Header Stamp (top-left) */}
      <div
        style={{
          position: "absolute",
          top: 72,
          left: 88,
          display: "flex",
          alignItems: "center",
          gap: 12,
          zIndex: 5,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: PALETTE.amber }} />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 17,
            letterSpacing: "0.18em",
            color: PALETTE.paperInk,
          }}
        >
          EVIDENCE 01 &nbsp;·&nbsp; {isDinner ? "SOCIAL POST & COMMENTS" : "VIRAL CLIP UPLOAD"}
        </span>
      </div>

      {/* Main Composition: Sleek Dark Matte Smartphone + Staggered Comment Popups */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          position: "relative",
          zIndex: 3,
          transform: `translateX(${phoneX}px) scale(${phoneScale.toFixed(4)})`,
        }}
      >
        {/* Matte Anodized Smartphone Frame (84% height, 9:19 bezel) */}
        <div
          style={{
            height: 890,
            aspectRatio: "9 / 19",
            borderRadius: 46,
            border: "10px solid #141923",
            boxShadow:
              "0 36px 100px rgba(0,0,0,0.86), -1px 0 0 rgba(91,143,168,0.45), 1px 0 0 rgba(217,138,30,0.35)",
            overflow: "hidden",
            backgroundColor: "#080A0E",
            position: "relative",
            flexShrink: 0,
          }}
        >
          <OffthreadVideo
            src={staticFile(videoSrc)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 28%",
              filter: videoGrade,
              transform: "scale(1.04)",
            }}
          />

          {/* Subtle cool evening glass reflection over screen */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(125deg, rgba(185,212,236,0.06) 0%, transparent 40%, rgba(11,14,20,0.22) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Top dynamic island notch */}
          <div
            style={{
              position: "absolute",
              top: 14,
              left: "50%",
              transform: "translateX(-50%)",
              width: 96,
              height: 24,
              borderRadius: 14,
              backgroundColor: "#07090D",
            }}
          />

          {/* Authentic Dark-Mode Social Player Footer (masks bottom-right Veo WM cleanly!) */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "46px 22px 24px 22px",
              background:
                "linear-gradient(180deg, rgba(9,12,18,0) 0%, rgba(9,12,18,0.92) 48%, rgba(7,9,13,0.99) 100%)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 18,
                    fontWeight: 700,
                    color: PALETTE.paperInk,
                  }}
                >
                  @maya.s
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 14,
                    color: PALETTE.mutedInk,
                    marginTop: 2,
                  }}
                >
                  {isDinner ? "Best dinner tonight." : "Late ride home."}
                </div>
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  letterSpacing: "0.08em",
                  color: PALETTE.amberSoft,
                }}
              >
                {isDinner ? "148 COMMENTS" : "0:08 · REEL"}
              </div>
            </div>
            {/* Home indicator bar */}
            <div
              style={{
                width: 120,
                height: 4,
                borderRadius: 4,
                backgroundColor: "rgba(232,227,217,0.45)",
                margin: "6px auto 0 auto",
              }}
            />
          </div>
        </div>

        {/* Clean Dark-Mode Comment Notifications (dinner beat only, synced to ui_pop.wav) */}
        {isDinner && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 520 }}>
            {COMMENTS.map((c) => {
              const pop = easeOutCubic(seg(localFrame, c.frameOffset, c.frameOffset + 10));
              return (
                <div
                  key={c.handle}
                  style={{
                    backgroundColor: "rgba(20, 25, 35, 0.92)",
                    border: "1px solid rgba(91, 143, 168, 0.25)",
                    borderLeft: `3px solid ${PALETTE.amber}`,
                    borderRadius: 10,
                    padding: "18px 24px",
                    boxShadow: "0 20px 44px rgba(0,0,0,0.58)",
                    opacity: pop,
                    transform: `translateX(${((1 - pop) * 28).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontFamily: FONT_MONO,
                      fontSize: 13,
                      color: PALETTE.amberSoft,
                      letterSpacing: "0.08em",
                      marginBottom: 6,
                    }}
                  >
                    <span>{c.handle}</span>
                    <span style={{ color: PALETTE.dimInk }}>JUST NOW</span>
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 23,
                      fontWeight: 600,
                      color: PALETTE.paperInk,
                    }}
                  >
                    {c.text}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle next-clip teaser appearing right on "Next clip," (56.70s) */}
      {isDinner && nextClipProg > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 88,
            bottom: 72,
            opacity: nextClipProg,
            transform: `translateY(${((1 - nextClipProg) * 18).toFixed(1)}px)`,
            fontFamily: FONT_MONO,
            fontSize: 20,
            letterSpacing: "0.2em",
            color: PALETTE.amberSoft,
            borderBottom: `2px solid ${PALETTE.amber}`,
            paddingBottom: 6,
          }}
        >
          NEXT CLIP &rarr;
        </div>
      )}
    </AbsoluteFill>
  );
};
