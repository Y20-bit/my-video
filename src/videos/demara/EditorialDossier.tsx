import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  DEMARA_FPS,
  FONT_MONO,
  FONT_SERIF,
  STEEL_LAMP,
  clamp01,
  cleanStaticPath,
  easeInOutCubic,
  easeOutExpo,
  lerp,
  seg,
} from "./theme";
import type { InternalStateShift } from "./FlowClipShot";

/* -------------------------------------------------------------------------- */
/* EditorialLedgerTable — Honest 1px ✓ / ✗ ledger (ZERO progress bars!)       */
/* -------------------------------------------------------------------------- */

export interface LedgerRow {
  label: string;
  value: string;
  status?: "check" | "cross" | "neutral";
  atSec?: number;
}

export interface EditorialLedgerTableProps {
  kicker?: string;
  headline: string;
  rows: LedgerRow[];
  footnote?: string;
  tone?: "paper" | "steel";
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
}

export const EditorialLedgerTable: React.FC<EditorialLedgerTableProps> = ({
  kicker = "DOCUMENTARY RECORD",
  headline,
  rows,
  footnote,
  tone = "paper",
  localFrame,
  durationFrames,
  beatStartSec,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const isPaper = tone === "paper";
  const bg = isPaper ? STEEL_LAMP.warmPaper : STEEL_LAMP.slateBase;
  const fg = isPaper ? STEEL_LAMP.paperInk : STEEL_LAMP.lightInk;
  const muted = isPaper ? STEEL_LAMP.paperMuted : STEEL_LAMP.mutedLightInk;
  const rule = isPaper ? STEEL_LAMP.paperRule : STEEL_LAMP.steelRule;
  const crossColor = STEEL_LAMP.surgicalCrimson;
  const checkColor = isPaper ? STEEL_LAMP.brassDeep : STEEL_LAMP.brassBright;

  const drift = lerp(1.0, 1.028, easeInOutCubic(clamp01(localFrame / safeDur)));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: fg,
        padding: "76px 118px 54px 118px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div style={{ transform: `scale(${drift.toFixed(4)})`, transformOrigin: "50% 45%" }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 15,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: muted,
            marginBottom: 14,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 52,
            fontWeight: 700,
            letterSpacing: "-0.012em",
            lineHeight: 1.08,
            borderBottom: `1.5px solid ${fg}`,
            paddingBottom: 18,
            marginBottom: 16,
          }}
        >
          {headline}
        </div>

        <div>
          {rows.map((row, idx) => {
            const startF =
              row.atSec !== undefined
                ? (row.atSec - beatStartSec) * DEMARA_FPS
                : 3 + idx * Math.max(5, Math.round((safeDur * 0.36) / Math.max(1, rows.length)));
            const u = easeOutExpo(seg(localFrame, startF, startF + 8));
            return (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "340px 1fr 64px",
                  alignItems: "baseline",
                  gap: 28,
                  padding: "22px 0",
                  borderBottom: `1px solid ${rule}`,
                  opacity: lerp(0.68, 1.0, u),
                  transform: `translateY(${lerp(5, 0, u).toFixed(1)}px)`,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: muted,
                  }}
                >
                  {row.label}
                </span>
                <span
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 29,
                    color: fg,
                    lineHeight: 1.25,
                  }}
                >
                  {row.value}
                </span>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 26,
                    fontWeight: 700,
                    textAlign: "right",
                    color:
                      row.status === "cross"
                        ? crossColor
                        : row.status === "check"
                          ? checkColor
                          : muted,
                  }}
                >
                  {row.status === "check" ? "✓" : row.status === "cross" ? "✗" : "—"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {footnote && (
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 13,
            letterSpacing: "0.08em",
            color: muted,
            borderTop: `1px solid ${rule}`,
            paddingTop: 12,
          }}
        >
          {footnote}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* AnatomyPlateCard — Archival medical/dental engraving on warm paper         */
/* -------------------------------------------------------------------------- */

export interface AnatomyPlateCardProps {
  src: string;
  plateTitle: string;
  plateSub?: string;
  /** Optional crimson surgical targeting ring (normalized 0..1 on image box) */
  callout?: { cx: number; cy: number; r: number; label: string };
  footnote?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}

export const AnatomyPlateCard: React.FC<AnatomyPlateCardProps> = ({
  src,
  plateTitle,
  plateSub,
  callout,
  footnote = "Source: Public domain medical anatomy illustration",
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const baseScale = lerp(1.0, 1.05, easeInOutCubic(t));

  let shiftZoom = 0;
  if (internalStateShifts && internalStateShifts.length > 0) {
    internalStateShifts.forEach((sh) => {
      const shLocal = (sh.atSec - beatStartSec) * DEMARA_FPS;
      if (localFrame >= shLocal) {
        shiftZoom += 0.1 * easeOutExpo(clamp01((localFrame - shLocal) / 10));
      }
    });
  }

  const ringU = callout ? easeOutExpo(seg(localFrame, 10, 26)) : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.warmPaper,
        color: STEEL_LAMP.paperInk,
        padding: "56px 88px 42px 88px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Paper grain texture */}
      <Img
        src={staticFile("ai2027/img/film_grain.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.04,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          borderBottom: `1.5px solid ${STEEL_LAMP.paperInk}`,
          paddingBottom: 12,
        }}
      >
        <span
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: "0.02em",
          }}
        >
          {plateTitle}
        </span>
        {plateSub && (
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              letterSpacing: "0.14em",
              color: STEEL_LAMP.paperMuted,
              textTransform: "uppercase",
            }}
          >
            {plateSub}
          </span>
        )}
      </div>

      {/* Centered archival engraving — seamless multiply blend & zero clipped labels! */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "20px 0",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "relative",
            height: "100%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${(baseScale + shiftZoom).toFixed(4)})`,
          }}
        >
          <Img
            src={staticFile(cleanStaticPath(src))}
            style={{
              maxHeight: 680,
              maxWidth: 1120,
              height: "auto",
              width: "auto",
              objectFit: "contain",
              mixBlendMode: "multiply",
              filter: "contrast(1.18) brightness(1.14) grayscale(0.22)",
            }}
          />
          {callout && ringU > 0.01 && (
            <>
              {/* Surgical targeting circle overlay */}
              <div
                style={{
                  position: "absolute",
                  left: `${(callout.cx - callout.r) * 100}%`,
                  top: `${(callout.cy - callout.r) * 100}%`,
                  width: `${callout.r * 200}%`,
                  aspectRatio: "1 / 1",
                  borderRadius: "50%",
                  backgroundColor: "rgba(184, 46, 46, 0.09)",
                  border: `2.5px solid ${STEEL_LAMP.surgicalCrimson}`,
                  opacity: ringU,
                  transform: `translateY(-50%) scale(${lerp(1.18, 1.0, ringU).toFixed(3)})`,
                  marginTop: `${callout.r * 50}%`,
                  pointerEvents: "none",
                }}
              />
              {/* Unclipped external callout tag in generous right margin */}
              <div
                style={{
                  position: "absolute",
                  left: "calc(100% + 28px)",
                  top: `${(callout.cy * 100).toFixed(1)}%`,
                  transform: "translateY(-50%)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  opacity: ringU,
                  pointerEvents: "none",
                  whiteSpace: "nowrap",
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 1.5,
                    backgroundColor: STEEL_LAMP.surgicalCrimson,
                  }}
                />
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: STEEL_LAMP.surgicalCrimson,
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                  }}
                >
                  {callout.label}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          borderTop: `1px solid ${STEEL_LAMP.paperRule}`,
          paddingTop: 10,
          fontFamily: FONT_MONO,
          fontSize: 13,
          letterSpacing: "0.08em",
          color: STEEL_LAMP.paperMuted,
        }}
      >
        {footnote}
      </div>
    </AbsoluteFill>
  );
};
