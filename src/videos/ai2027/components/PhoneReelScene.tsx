import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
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
import type { Ai2027Beat } from "../timeline";
import { getSubBeatSplits } from "../timeline";
import {
  EditorialHeadlinePlate,
  LoopingVideoClip,
  StampSlam,
} from "./KineticOverlay";

export interface PhoneMockupConfig {
  label: string;
  handle: string;
  videoSrc: string;
  cutVideoSrc?: string;
  caption: string;
  likesText: string;
  dmNotifications?: Array<{ sender: string; text: string; appearFrac: number }>;
}

export interface PhoneReelSceneProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  mode: "single-left" | "dual" | "twist-reveal";
  phones: PhoneMockupConfig[];
  kicker: string;
  headline: string;
  subtitle?: string;
  stamp?: { text: string; appearFrac?: number };
  backdropVideoSrc?: string;
}

const PhoneDeviceFrame: React.FC<{
  phone: PhoneMockupConfig;
  localFrame: number;
  durationFrames: number;
  splits: number[];
  xOffset: number;
  yOffset: number;
  tiltDeg: number;
  scale: number;
}> = ({ phone, localFrame, durationFrames, splits, xOffset, yOffset, tiltDeg, scale }) => {
  const { fps } = useVideoConfig();
  const midSwitch = splits[1] ?? Math.round(durationFrames * 0.45);
  const useSecondClip = Boolean(phone.cutVideoSrc) && localFrame >= midSwitch;
  const activeVideo = useSecondClip && phone.cutVideoSrc ? phone.cutVideoSrc : phone.videoSrc;
  const clipStart = useSecondClip ? midSwitch : 0;
  const clipDur = useSecondClip ? Math.max(30, durationFrames - midSwitch) : Math.max(30, phone.cutVideoSrc ? midSwitch : durationFrames);

  return (
    <div
      style={{
        position: "relative",
        width: 410,
        height: 820,
        transform: `translate3d(${xOffset.toFixed(1)}px, ${yOffset.toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
        transformOrigin: "center center",
        flexShrink: 0,
      }}
    >
      {/* Phone inner screen */}
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          top: 28,
          bottom: 28,
          borderRadius: 42,
          overflow: "hidden",
          backgroundColor: "#0E1218",
          boxShadow: "0 34px 80px rgba(0, 0, 0, 0.88)",
        }}
      >
        <LoopingVideoClip
          key={`${phone.handle}-${useSecondClip ? "b" : "a"}`}
          src={activeVideo}
          startLocal={clipStart}
          durationFrames={clipDur}
        />

        {/* Top story progress bar + handle */}
        <div
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            top: 24,
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((bar) => {
              const segP = clamp01((localFrame / Math.max(1, durationFrames)) * 3 - bar);
              return (
                <div
                  key={bar}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 3,
                    backgroundColor: "rgba(255,255,255,0.28)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(segP * 100).toFixed(1)}%`,
                      height: "100%",
                      backgroundColor: "#FFFFFF",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "6px 10px",
              borderRadius: 8,
              backgroundColor: "rgba(10, 12, 18, 0.72)",
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 800,
                color: "#FFFFFF",
              }}
            >
              {phone.handle}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 700,
                color: COLORS.tungstenBright,
              }}
            >
              {phone.label}
            </span>
          </div>
        </div>

        {/* Bottom reel caption & engagement */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "46px 20px 26px",
            background: "linear-gradient(180deg, rgba(8,10,16,0) 0%, rgba(8,10,16,0.92) 70%)",
            zIndex: 10,
          }}
        >
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 20,
              fontWeight: 700,
              color: "#FFFFFF",
              lineHeight: 1.3,
              marginBottom: 8,
            }}
          >
            {phone.caption}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 800,
              color: COLORS.cyanTrace,
            }}
          >
            <span>{phone.likesText}</span>
            <span>REEL · 00:14</span>
          </div>
        </div>
      </div>

      {/* Physical PNG bezel frame */}
      <Img
        src={staticFile("ai2027/img/phone_frame.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "fill",
          pointerEvents: "none",
          zIndex: 15,
        }}
      />

      {/* DM Notifications popping outside bezel */}
      {phone.dmNotifications?.map((dm, idx) => {
        const appear = Math.round(durationFrames * dm.appearFrac);
        if (localFrame < appear) return null;
        const pop = springSnap(localFrame, appear, fps, { damping: 14, stiffness: 260 });
        const slideY = interpolate(pop, [0, 1], [24, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              right: -76,
              top: 150 + idx * 102,
              width: 310,
              padding: "12px 16px",
              borderRadius: 12,
              backgroundColor: "rgba(18, 22, 32, 0.96)",
              border: `2px solid ${COLORS.tungstenBright}`,
              boxShadow: "0 16px 38px rgba(0, 0, 0, 0.84)",
              opacity: clamp01(pop * 1.4),
              transform: `translateY(${slideY.toFixed(1)}px) scale(${(0.88 + 0.12 * pop).toFixed(4)})`,
              zIndex: 25,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 900,
                color: COLORS.tungstenBright,
                marginBottom: 4,
                textTransform: "uppercase",
              }}
            >
              DM · {dm.sender}
            </div>
            <div
              style={{
                fontFamily: FONT_BODY,
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
                lineHeight: 1.25,
              }}
            >
              {dm.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const PhoneReelScene: React.FC<PhoneReelSceneProps> = ({
  beat,
  localFrame,
  durationFrames,
  mode,
  phones,
  kicker,
  headline,
  subtitle,
  stamp,
  backdropVideoSrc = "ai2027/video/night_aerial_city.mp4",
}) => {
  const splits = getSubBeatSplits(beat, durationFrames, 3);
  const drift = continuousDrift(localFrame, Math.max(1, durationFrames), {
    scaleFrom: 1.0,
    scaleTo: 1.07,
    xFrom: -14,
    xTo: 14,
    yFrom: 8,
    yTo: -8,
  });

  const revealPhase = easeOutCubic(seg(localFrame, splits[1] ?? 120, (splits[1] ?? 120) + 34));

  return (
    <AbsoluteFill style={{ backgroundColor: "#10131B", overflow: "hidden" }}>
      {/* Dimmed city B-roll + blueprint grid backdrop */}
      <AbsoluteFill style={{ opacity: 0.34 }}>
        <LoopingVideoClip src={backdropVideoSrc} startLocal={0} durationFrames={durationFrames} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.52 }}>
        <Img
          src={staticFile("ai2027/img/dark_grid_bg.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            mixBlendMode: "multiply",
            transform: `scale(${drift.scale.toFixed(4)})`,
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 85% 80% at 62% 48%, rgba(28, 36, 56, 0.35) 0%, rgba(10, 12, 18, 0.88) 100%)",
        }}
      />

      {/* Phones Stage */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: mode === "single-left" ? "flex-end" : "center",
          paddingRight: mode === "single-left" ? 190 : 0,
          paddingTop: mode === "twist-reveal" ? 34 : 0,
          paddingBottom: mode === "twist-reveal" ? 96 : 0,
          gap: mode === "dual" ? 96 : 64,
        }}
      >
        {phones.slice(0, 2).map((phone, idx) => {
          const baseTilt = idx === 0 ? -4.2 : 3.6;
          const tilt = baseTilt + (idx === 0 ? 2.4 : -2.2) * revealPhase;
          const yShift = (idx === 0 ? -12 : 12) + (idx === 0 ? 14 : -14) * (localFrame / Math.max(1, durationFrames));
          const xShift = drift.x * (idx === 0 ? 0.6 : -0.6);
          const phoneScale =
            mode === "twist-reveal"
              ? 0.74 + 0.04 * revealPhase
              : mode === "dual"
                ? 0.84
                : 0.96;

          return (
            <PhoneDeviceFrame
              key={idx}
              phone={phone}
              localFrame={localFrame}
              durationFrames={durationFrames}
              splits={splits}
              xOffset={xShift}
              yOffset={yShift}
              tiltDeg={tilt}
              scale={phoneScale}
            />
          );
        })}
      </AbsoluteFill>

      {/* Optional Twist Synthetic Diagnostics Ribbon at top-left */}
      {mode === "twist-reveal" && (
        <div
          style={{
            position: "absolute",
            left: 68,
            top: 88,
            maxWidth: 660,
            zIndex: 35,
            padding: "11px 20px",
            borderRadius: 10,
            backgroundColor: "rgba(38, 10, 14, 0.92)",
            border: `2px solid ${COLORS.crimsonInk}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: COLORS.crimsonInk,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: FONT_CONDENSED,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: "0.06em",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            SYNTHETIC PERSONA CHECK · 0 REAL HUMANS
          </span>
        </div>
      )}

      {stamp && (
        <StampSlam
          text={stamp.text}
          localFrame={localFrame}
          appearAt={Math.round(durationFrames * (stamp.appearFrac ?? 0.38))}
          variant="crimson"
          rotateDeg={-6}
          position={{ right: 72, top: 88 }}
        />
      )}

      <EditorialHeadlinePlate
        kicker={kicker}
        title={headline}
        subtitle={subtitle}
        localFrame={localFrame}
        accentColor={COLORS.crimsonInk}
        position="bottom-left"
        maxWidth={mode === "single-left" ? 840 : 960}
      />
    </AbsoluteFill>
  );
};
