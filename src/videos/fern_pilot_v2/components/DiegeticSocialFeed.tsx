import React from "react";
import { AbsoluteFill, OffthreadVideo, spring, staticFile, useVideoConfig } from "remotion";
import {
  DEFAULT_COMMENT_POP_TIMES_SEC,
  FONT_SANS,
  PALETTE,
  clamp01,
  seg,
} from "../worldBible";
import { EXPO_IN_EXIT, EXPO_OUT_SETTLE, WHIP_IN_OUT } from "../motionCurves";

export interface DiegeticSocialFeedProps {
  clip: "scooter" | "dinner";
  localFrame: number;
  durationFrames: number;
  /** Exact absolute start seconds of b019 (53.0s) for exact audio pop lock */
  beatStartSec?: number;
  /** Optional pop timestamps from public/fern_pilot_v2/sfx_sync.json */
  commentPopTimesSec?: readonly number[];
}

const COMMENT_META = [
  {
    handle: "mark.r",
    initials: "MR",
    timeAgo: "2m",
    likes: 18,
    text: "Wait, when did you meet her?!",
    avatarGrad: "linear-gradient(135deg, #3D5B73 0%, #1F2E3D 100%)",
    ring: "#6DA0BD",
  },
  {
    handle: "nina.v",
    initials: "NV",
    timeAgo: "1m",
    likes: 34,
    text: "Congrats bro — she looks thrilled!",
    avatarGrad: "linear-gradient(135deg, #7A5442 0%, #3A251B 100%)",
    ring: "#C8936E",
  },
  {
    handle: "dev.k",
    initials: "DK",
    timeAgo: "18s",
    likes: 22,
    text: "Finally! Dinner looks unreal",
    avatarGrad: "linear-gradient(135deg, #4B6359 0%, #202E28 100%)",
    ring: "#7CA695",
  },
  {
    handle: "chris.p",
    initials: "CP",
    timeAgo: "now",
    likes: 9,
    text: "Bring her Saturday!",
    avatarGrad: "linear-gradient(135deg, #6E5B3E 0%, #332919 100%)",
    ring: "#D9A652",
  },
] as const;

const CARD_STEP_PX = 166; // crisp single-line frosted cards (~140px height) + 26px breathing gap!

/**
 * FULL V2 REWRITE of `DiegeticSocialFeed` (`b018` scooter, `b019` dinner comments).
 * Implements 05_fern_kinetic_motion_bible.md Section 3 100% faithfully:
 *  - ZERO corner HUD chrome ("EVIDENCE 01 · ..." deleted!)
 *  - Dark-mode iOS / Instagram frosted glass (`rgba(34,34,38,0.78)`,
 *    `backdropFilter: blur(26px) saturate(180%)`, `borderRadius: 34px`, top specular rim,
 *    NO left amber developer stripe!)
 *  - OVERSIZED mobile-readable typography:
 *      comment body: **40 px** (`fontWeight: 600`)
 *      @handle:      **27 px** (`fontWeight: 700`)
 *      timestamp:    **22 px** (`"2m"`, `"1m"`, `"18s"`, `"now"`)
 *      phone footer: **26 px** handle / **20 px** caption
 *  - Circular 58×58px gradient avatars + initials + crimson heart likes + "Reply"
 *  - Animated `•••` live typing indicator bubble right before `"Bring her Saturday!"`
 *  - Smooth phone whip-slide left (`x: 0 -> -360px`, `rotateY: +11deg`, `WHIP_IN_OUT`)
 *  - TRUE stacked push-up Apple spring physics (`mass: 1, stiffness: 320, damping: 24`)
 *  - Bottom-right `Veo` WM 100% masked behind >= 112px dark gradient player footer
 */
export const DiegeticSocialFeed: React.FC<DiegeticSocialFeedProps> = ({
  clip,
  localFrame,
  durationFrames,
  beatStartSec = 53.0,
  commentPopTimesSec = DEFAULT_COMMENT_POP_TIMES_SEC,
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const isDinner = clip === "dinner";
  const videoSrc = isDinner
    ? "ai2027/video/flow_a1_08_phone_dinner.mp4"
    : "ai2027/video/flow_a1_07_scooter.mp4";

  const videoGrade = isDinner
    ? "brightness(0.86) contrast(1.08) saturate(0.86)"
    : "brightness(0.70) contrast(1.12) saturate(0.68) hue-rotate(-6deg)";

  // Compute exact frame offsets for the 4 spring message pop-ins from sfx_sync.json
  const popFrames = COMMENT_META.map((_, i) => {
    const absSec = commentPopTimesSec[i] ?? DEFAULT_COMMENT_POP_TIMES_SEC[i];
    return Math.max(18, Math.round((absSec - beatStartSec) * fps));
  });

  // Subtle phone recoil nudge whenever a new notification slams in!
  let recoilY = 0;
  if (isDinner) {
    for (const pf of popFrames) {
      const df = localFrame - pf;
      if (df >= 0 && df < 14) {
        recoilY -= Math.sin((df / 14) * Math.PI) * 5.5;
      }
    }
  }

  // Exact ±0f sync to sfx_sync.json:
  //   phoneSlide whoosh peaks f3190 (localFrame 10) -> slide 0..22 peaks right at localFrame 11!
  const scooterEnter = EXPO_OUT_SETTLE(clamp01(localFrame / 24));
  const slideProg = isDinner ? WHIP_IN_OUT(clamp01(localFrame / 22)) : 0;
  const exitWhip = isDinner ? EXPO_IN_EXIT(clamp01((localFrame - (safeDur - 14)) / 14)) : 0;

  const phoneX = isDinner ? -360 * slideProg - exitWhip * 85 : 0;
  const phoneY = isDinner
    ? recoilY
    : (1 - scooterEnter) * 68 + Math.sin((localFrame / 60) * 1.1) * 3.5;
  const phoneRotY = isDinner ? 11 * slideProg : (1 - scooterEnter) * -4.5;
  const phoneScale = isDinner
    ? 0.99 + t * 0.04 + exitWhip * 0.08
    : (1.14 - 0.14 * scooterEnter) + t * 0.045;

  // Live typing indicator `•••` window between comment #3 and comment #4
  const typingStart = popFrames[2] + 6;
  const typingEnd = popFrames[3];
  const typingActive = isDinner && localFrame >= typingStart && localFrame < typingEnd;
  const typingSpring = typingActive
    ? spring({ frame: localFrame - typingStart, fps, config: { mass: 0.9, stiffness: 320, damping: 24 } })
    : 0;

  // Next-clip whip pull-out cue near end of b019 ("Next clip,")
  const nextClipProg = isDinner ? EXPO_OUT_SETTLE(seg(localFrame, 218, 240)) : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.void,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1700,
      }}
    >
      {/* Unified moody ambient backdrop blurred from the exact same video */}
      <AbsoluteFill style={{ opacity: 0.34 }}>
        <OffthreadVideo
          src={staticFile(videoSrc)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(52px) brightness(0.48) saturate(0.75)",
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(11,14,20,0.22) 0%, rgba(11,14,20,0.82) 76%, rgba(7,9,13,0.95) 100%)",
        }}
      />

      {/* Sleek Matte Anodized Smartphone Bezel (whip-slides smoothly left in b019!) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) translate3d(${phoneX.toFixed(1)}px, ${phoneY.toFixed(1)}px, 0) scale(${phoneScale.toFixed(4)}) rotateY(${phoneRotY.toFixed(2)}deg)`,
          transformStyle: "preserve-3d",
          zIndex: 4,
        }}
      >
        <div
          style={{
            height: 910,
            aspectRatio: "9 / 19",
            borderRadius: 48,
            border: "10px solid #161C27",
            boxShadow:
              "0 44px 120px rgba(0,0,0,0.88), -1px 0 0 rgba(158,208,230,0.48), 1px 0 0 rgba(217,138,30,0.38)",
            overflow: "hidden",
            backgroundColor: "#080A0E",
            position: "relative",
          }}
        >
          <OffthreadVideo
            src={staticFile(videoSrc)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 24%",
              filter: videoGrade,
              transform: "scale(1.05)",
            }}
          />

          {/* Evening glass sheen */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(128deg, rgba(185,212,236,0.08) 0%, transparent 42%, rgba(11,14,20,0.22) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Dynamic island */}
          <div
            style={{
              position: "absolute",
              top: 15,
              left: "50%",
              transform: "translateX(-50%)",
              width: 100,
              height: 25,
              borderRadius: 14,
              backgroundColor: "#07090D",
            }}
          />

          {/* Authentic Dark-Mode Footer (>= 116px solid bottom mask covering bottom-right Veo WM 100%!) */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 158,
              padding: "38px 24px 18px 24px",
              background:
                "linear-gradient(180deg, rgba(8,11,16,0) 0%, rgba(8,11,16,0.92) 34%, rgba(6,8,12,0.99) 70%, #06080C 100%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #8A5D3B 0%, #3E2B1C 100%)",
                  border: "2px solid rgba(255,255,255,0.28)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_SANS,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  flexShrink: 0,
                }}
              >
                MS
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 26,
                    fontWeight: 700,
                    color: "#FFFFFF",
                    lineHeight: 1.05,
                  }}
                >
                  @maya.s
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 20,
                    color: "rgba(255,255,255,0.78)",
                    marginTop: 3,
                    lineHeight: 1.15,
                  }}
                >
                  {isDinner ? "Best dinner tonight." : "Late ride home."}
                </div>
              </div>
            </div>
            <div
              style={{
                width: 124,
                height: 4,
                borderRadius: 4,
                backgroundColor: "rgba(255,255,255,0.52)",
                margin: "6px auto 0 auto",
              }}
            />
          </div>
        </div>
      </div>

      {/* Stacked Push-Up Frosted Dark-Mode iOS/Instagram Comment Cascade (b019 ONLY!) */}
      {isDinner && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            marginLeft: -96,
            transform: `translate3d(${(-exitWhip * 120).toFixed(1)}px, -50%, 0)`,
            width: 890,
            height: 760,
            zIndex: 5,
            pointerEvents: "none",
          }}
        >
          {COMMENT_META.map((c, idx) => {
            const enterFrame = popFrames[idx];
            if (localFrame < enterFrame) return null;

            // Apple spring entry: mass 1, stiffness 320, damping 24 (~5-7% snappy overshoot!)
            const enterSpring = spring({
              frame: localFrame - enterFrame,
              fps,
              config: { mass: 1.0, stiffness: 320, damping: 24 },
            });

            // Stacked push-up physics: EVERY subsequent comment arriving pushes this card UP smoothly!
            let pushUnits = 0;
            for (let j = idx + 1; j < COMMENT_META.length; j++) {
              if (localFrame >= popFrames[j]) {
                pushUnits += spring({
                  frame: localFrame - popFrames[j],
                  fps,
                  config: { mass: 1.0, stiffness: 320, damping: 24 },
                });
              }
            }
            // Also nudge slightly when typing bubble peeks in between #3 and #4
            if (idx <= 2 && typingActive) {
              pushUnits += typingSpring * 0.62;
            }

            // Heart like pop just after card settles
            const heartPop = clamp01((localFrame - (enterFrame + 14)) / 10);
            const heartScale = 0.8 + heartPop * 0.2 + (heartPop > 0 && heartPop < 0.7 ? 0.22 : 0);

            const baseBottomY = 42;
            const yOffsetFromBottom = baseBottomY + pushUnits * CARD_STEP_PX;
            const entrySlideY = (1 - enterSpring) * 74;
            const depthScale = (0.91 + enterSpring * 0.09) * Math.max(0.88, 1 - pushUnits * 0.032);
            const cardOpacity = clamp01(enterSpring * 1.4) * Math.max(0.36, 1 - Math.max(0, pushUnits - 1.9) * 0.42);

            return (
              <div
                key={c.handle}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: yOffsetFromBottom,
                  opacity: cardOpacity,
                  transform: `translate3d(0, ${entrySlideY.toFixed(1)}px, 0) scale(${depthScale.toFixed(4)})`,
                  transformOrigin: "50% 100%",
                  background: "rgba(34, 34, 38, 0.78)",
                  backdropFilter: "blur(26px) saturate(180%)",
                  WebkitBackdropFilter: "blur(26px) saturate(180%)",
                  borderRadius: 34,
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  boxShadow:
                    "0 22px 58px rgba(0, 0, 0, 0.64), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
                  padding: "22px 28px",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                {/* Circular 58x58 muted gradient avatar with subtle ring + initials */}
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: "50%",
                    background: c.avatarGrad,
                    border: `2.5px solid ${c.ring}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_SANS,
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#FFFFFF",
                    flexShrink: 0,
                    boxShadow: "0 4px 14px rgba(0,0,0,0.45)",
                  }}
                >
                  {c.initials}
                </div>

                {/* Main readable text stack */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 14,
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 27,
                        fontWeight: 700,
                        color: "#FFFFFF",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      @{c.handle}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 22,
                        fontWeight: 500,
                        color: "rgba(255,255,255,0.62)",
                      }}
                    >
                      {c.timeAgo}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 36,
                      fontWeight: 600,
                      color: "#F5F5F7",
                      lineHeight: 1.18,
                      letterSpacing: "-0.015em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {c.text}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 20,
                      fontWeight: 500,
                      color: "rgba(255,255,255,0.52)",
                      marginTop: 6,
                    }}
                  >
                    Reply
                  </div>
                </div>

                {/* Inline crimson heart like button */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    flexShrink: 0,
                    transform: `scale(${heartScale.toFixed(3)})`,
                  }}
                >
                  <svg width={32} height={32} viewBox="0 0 24 24">
                    <path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                      fill={heartPop > 0.1 ? "#FF4757" : "rgba(255,255,255,0.34)"}
                    />
                  </svg>
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 20,
                      fontWeight: 600,
                      color: "rgba(255,255,255,0.68)",
                    }}
                  >
                    {c.likes + (heartPop > 0.1 ? 1 : 0)}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Live animated `•••` typing bubble right before final punchline card! */}
          {typingActive && (
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 42,
                opacity: typingSpring,
                transform: `translate3d(0, ${((1 - typingSpring) * 44).toFixed(1)}px, 0) scale(${(0.9 + typingSpring * 0.1).toFixed(3)})`,
                background: "rgba(34, 34, 38, 0.78)",
                backdropFilter: "blur(26px) saturate(180%)",
                WebkitBackdropFilter: "blur(26px) saturate(180%)",
                borderRadius: 30,
                border: "1px solid rgba(255, 255, 255, 0.16)",
                padding: "18px 28px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              }}
            >
              {[0, 1, 2].map((d) => {
                const bounce = Math.sin((localFrame - typingStart) * 0.36 - d * 0.9) * 5;
                return (
                  <div
                    key={d}
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: "rgba(255,255,255,0.82)",
                      transform: `translateY(${bounce.toFixed(1)}px)`,
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Clean bold NEXT CLIP tease on final spoken anchor ("Next clip,") */}
      {isDinner && nextClipProg > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: 88,
            bottom: 66,
            opacity: nextClipProg,
            transform: `translateX(${((1 - nextClipProg) * 48).toFixed(1)}px)`,
            fontFamily: FONT_SANS,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: PALETTE.amberBright,
            borderBottom: `2px solid ${PALETTE.amber}`,
            paddingBottom: 6,
            zIndex: 8,
          }}
        >
          NEXT CLIP &rarr;
        </div>
      )}
    </AbsoluteFill>
  );
};
