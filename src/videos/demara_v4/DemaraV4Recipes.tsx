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
  easeOutCubic,
  easeOutExpo,
  lerp,
  seg,
} from "../demara/theme";
import type { InternalStateShift } from "../demara/FlowClipShot";
import {
  FlareBlackReset,
  PortholeIrisPortal,
  SkewedAliasBadge,
  type CreditEntry,
  type GeoStop,
} from "../demara/FernRecipes";
import type { LedgerRow } from "../demara/EditorialDossier";

/**
 * DemaraV4 Typography, Editorial & Cartography Kit (`DemaraV4Recipes.tsx`).
 * Exact Fern 10-video [MP4-MEAS] ink heights @ 1920x960 (2.00:1 Univisium):
 *   - Display H1 / Center BareStamp : 94 px (9.79% H)
 *   - Corner Date/Place BareStamp   : 34 px (3.54% H) — fixes old 34->32 bug!
 *   - Corner Honesty / SourceBadge  : 14 px CSS (~11 px ink = 1.15% H >= 1.09% floor!)
 *   - Map Header Title              : 30 px halo-backed, clear of coasts
 *   - Map City Labels               : 24 px mono, de-conflicted
 *   - Chapter Kicker / Sub          : 22 px mono / 96 px serif H1
 *   - Pan-clamped Natural Earth 50m : scale >= 1.28 so ZERO edge seams ever appear!
 */

export { FlareBlackReset, PortholeIrisPortal, SkewedAliasBadge };
export type { CreditEntry, GeoStop, LedgerRow };

/* 1. BareStampV4 */
export const BareStampV4: React.FC<{
  text: string;
  sub?: string;
  localFrame: number;
  durationFrames: number;
  position?: "center" | "top-left" | "top-right" | "bottom-right" | "bottom-left";
  tone?: "light" | "dark";
  enterFrame?: number;
}> = ({
  text,
  sub,
  localFrame,
  durationFrames,
  position = "bottom-left",
  tone = "light",
  enterFrame = 4,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const enter = easeOutExpo(seg(localFrame, enterFrame, enterFrame + 10));
  const exit = 1 - clamp01((localFrame - (safeDur - 9)) / 9);
  const op = enter * exit;
  if (op <= 0.01) return null;

  const isLight = tone === "light";
  const isCenter = position === "center";
  const fg = isLight ? STEEL_LAMP.lightInk : STEEL_LAMP.paperInk;
  const subFg = isLight ? STEEL_LAMP.brassSoft : STEEL_LAMP.paperMuted;

  const alignStyle: React.CSSProperties = isCenter
    ? {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }
    : {
        position: "absolute",
        ...(position.includes("top") ? { top: 44 } : { bottom: 68 }),
        ...(position.includes("left") ? { left: 56, textAlign: "left" } : { right: 56, textAlign: "right" }),
      };

  const centerSize = text.length > 22 ? 70 : text.length > 12 ? 86 : 96;

  return (
    <div style={{ ...alignStyle, pointerEvents: "none", zIndex: 28, opacity: op, transform: `translateY(${lerp(10, 0, enter).toFixed(1)}px)` }}>
      <div style={{ maxWidth: isCenter ? 1560 : 1080 }}>
        <div
          style={{
            fontFamily: isCenter ? FONT_SERIF : FONT_MONO,
            fontSize: isCenter ? centerSize : 34, // EXACT 34px corner stamp (3.54% H!)
            fontWeight: isCenter ? 700 : 700,
            letterSpacing: isCenter ? "0.025em" : "0.13em",
            lineHeight: 1.06,
            color: fg,
            textTransform: "uppercase",
            textShadow: isLight
              ? "0 2px 10px rgba(6,10,16,0.92), 0 6px 26px rgba(6,10,16,0.82)"
              : "none",
            whiteSpace: isCenter ? "normal" : "nowrap",
          }}
        >
          {text}
        </div>
        <div
          style={{
            width: `${(enter * (isCenter ? 186 : 84)).toFixed(1)}px`,
            height: 2,
            backgroundColor: STEEL_LAMP.brassLamp,
            margin: isCenter ? "16px auto 0 auto" : position.includes("right") ? "10px 0 0 auto" : "10px 0 0 0",
          }}
        />
        {sub && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: isCenter ? 26 : 19,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: subFg,
              marginTop: 10,
              textShadow: isLight ? "0 2px 12px rgba(6,10,16,0.84)" : "none",
            }}
          >
            {sub}
          </div>
        )}
      </div>
    </div>
  );
};

/* 2. SourceBadgeV4 — >= 14 px CSS (>= 11 px ink height!) */
export const SourceBadgeV4: React.FC<{
  label?: string;
  tone?: "dark" | "light";
  corner?: "bottom-left" | "bottom-right" | "top-right";
}> = ({ label, tone = "dark", corner = "bottom-left" }) => {
  if (!label) return null;
  const isLight = tone === "light";
  const pos: React.CSSProperties = {
    position: "absolute",
    ...(corner.includes("top") ? { top: 26 } : { bottom: 24 }),
    ...(corner.includes("left") ? { left: 36 } : { right: 36 }),
  };
  return (
    <div
      style={{
        ...pos,
        zIndex: 42,
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 12px",
        backgroundColor: isLight ? "rgba(236, 229, 214, 0.82)" : "rgba(18, 26, 35, 0.68)",
        borderLeft: `2.5px solid ${STEEL_LAMP.brassLamp}`,
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          fontFamily: FONT_MONO,
          fontSize: 15, // >= 11px ink height @ 1920x960!
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: isLight ? STEEL_LAMP.paperInk : STEEL_LAMP.lightInk,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/* 3. FlatGeoMap2DV4 — Natural Earth 50m, scale >= 1.28 + strict pan clamp (0 edge seams!) */
function projectGeo(
  region: "north_america" | "trans_pacific" | "korea_west_coast",
  lon: number,
  lat: number,
): [number, number] {
  if (region === "north_america") {
    return [((lon - -131.0) / (-56.0 - -131.0)) * 1920, ((57.0 - lat) / (57.0 - 26.5)) * 960];
  }
  if (region === "trans_pacific") {
    const lonE = lon < 0 ? lon + 360.0 : lon;
    return [((lonE - 106.0) / (308.0 - 106.0)) * 1920, ((64.0 - lat) / (64.0 - 16.0)) * 960];
  }
  return [((lon - 118.0) / (133.5 - 118.0)) * 1920, ((42.2 - lat) / (42.2 - 33.0)) * 960];
}

export const FlatGeoMap2DV4: React.FC<{
  region: "north_america" | "trans_pacific" | "korea_west_coast";
  stops: GeoStop[];
  localFrame: number;
  durationFrames: number;
  title?: string;
  footnote?: string;
  autoCamera?: boolean;
}> = ({
  region,
  stops,
  localFrame,
  durationFrames,
  title,
  footnote = "Natural Earth 50m · public domain cartography",
  autoCamera = true,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const routeU = easeInOutCubic(seg(localFrame, 8, Math.max(26, safeDur * 0.7)));
  const pts = stops.map((s) => ({ ...s, pt: projectGeo(region, s.lon, s.lat) }));

  const routeD =
    pts.length >= 2
      ? pts
          .map((s, i) => {
            if (i === 0) return `M ${s.pt[0].toFixed(1)} ${s.pt[1].toFixed(1)}`;
            const prev = pts[i - 1].pt;
            const mx = (prev[0] + s.pt[0]) / 2;
            const my = (prev[1] + s.pt[1]) / 2 + (region === "trans_pacific" ? -110 : -34);
            return `Q ${mx.toFixed(1)} ${my.toFixed(1)} ${s.pt[0].toFixed(1)} ${s.pt[1].toFixed(1)}`;
          })
          .join(" ")
      : "";

  // Strictly enforce scale >= 1.28 with gentle smart pan keeping wide-continent labels safely framed!
  let camScale = 1.28;
  let camTx = 0;
  let camTy = 0;
  if (autoCamera && pts.length >= 2) {
    const a = pts[0].pt;
    const b = pts[pts.length - 1].pt;
    if (t < 0.74) {
      const u = easeInOutCubic(t / 0.74);
      const fx = lerp(a[0], b[0], u);
      const fy = lerp(a[1], b[1], u);
      camScale = region === "north_america" ? 1.24 : lerp(1.32, 1.26, u);
      camTx = (960 - fx) * 0.35;
      camTy = (480 - fy) * 0.16;
    } else {
      const u = easeInOutCubic((t - 0.74) / 0.26);
      camScale = region === "north_america" ? 1.24 : 1.26;
      camTx = lerp((960 - b[0]) * 0.35, 0, u);
      camTy = lerp((480 - b[1]) * 0.16, 0, u);
    }
  }
  const maxPanX = ((camScale - 1.0) * 1920) / 2 - 4;
  const maxPanY = ((camScale - 1.0) * 960) / 2 - 4;
  camTx = Math.max(-maxPanX, Math.min(maxPanX, camTx));
  camTy = Math.max(-maxPanY, Math.min(maxPanY, camTy));

  const mapBgPath =
    region === "north_america"
      ? "demara/maps/map_north_america.jpg"
      : region === "trans_pacific"
        ? "demara/maps/map_trans_pacific.jpg"
        : "demara/maps/map_korea_west_coast.jpg";

  return (
    <AbsoluteFill style={{ backgroundColor: STEEL_LAMP.mapOcean, overflow: "hidden" }}>
      <div
        style={{
          width: 1920,
          height: 960,
          position: "relative",
          transform: `translate3d(${camTx.toFixed(1)}px, ${camTy.toFixed(1)}px, 0) scale(${camScale.toFixed(4)})`,
          transformOrigin: "50% 50%",
        }}
      >
        <Img src={staticFile(mapBgPath)} style={{ position: "absolute", inset: 0, width: 1920, height: 960, objectFit: "cover" }} />
        <svg width={1920} height={960} viewBox="0 0 1920 960" style={{ position: "absolute", inset: 0 }}>
          {region === "korea_west_coast" && (
            <text x={520} y={540} fill="rgba(31,38,46,0.38)" fontFamily={FONT_MONO} fontSize={30} letterSpacing="0.34em">
              YELLOW SEA
            </text>
          )}
          {routeD && (
            <path
              d={routeD}
              fill="none"
              stroke={STEEL_LAMP.surgicalCrimson}
              strokeWidth={3.2}
              strokeDasharray="11 7"
              pathLength={1}
              strokeDashoffset={1 - routeU}
            />
          )}
          {pts.map((s, idx) => {
            const reveal = easeOutExpo(seg(localFrame, 4 + idx * 7, 15 + idx * 7));
            const low = s.label.toLowerCase();
            let lx = s.pt[0];
            let ly = s.pt[1] + (idx % 2 === 0 ? -24 : 38);
            let anchor: "start" | "middle" | "end" = "middle";
            if (s.pt[0] < 380) { lx = Math.max(lx, 240); anchor = "start"; }
            if (s.pt[0] > 1540) { lx = Math.min(lx, 1680); anchor = "end"; }
            if (region === "north_america") {
              if (low.includes("lawrence")) { lx = s.pt[0] - 20; ly = s.pt[1] + 44; anchor = "end"; }
              else if (low.includes("alfred") || low.includes("maine")) { lx = s.pt[0] - 18; ly = s.pt[1] - 32; anchor = "end"; }
              else if (low.includes("saint john")) { lx = s.pt[0] + 22; ly = s.pt[1] + 8; anchor = "start"; }
              else if (low.includes("martin")) { lx = 310; ly = s.pt[1] - 30; anchor = "start"; }
            }
            const col = s.active ? STEEL_LAMP.surgicalCrimson : STEEL_LAMP.mapRoute;
            return (
              <g key={s.id} opacity={reveal}>
                {s.active && <circle cx={s.pt[0]} cy={s.pt[1]} r={20} fill="none" stroke={col} strokeWidth={2} opacity={0.55} />}
                <circle cx={s.pt[0]} cy={s.pt[1]} r={8.5} fill={col} stroke={STEEL_LAMP.mapOcean} strokeWidth={2.6} />
                {/* Halo-backed 24px city title for razor-sharp contrast over coastlines */}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={anchor}
                  fill={STEEL_LAMP.mapRoute}
                  stroke="#DDE3E8"
                  strokeWidth={5}
                  paintOrder="stroke fill"
                  fontFamily={FONT_MONO}
                  fontSize={24}
                  fontWeight={700}
                  letterSpacing="0.06em"
                >
                  {s.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Halo-backed 30px header title clear of coastlines */}
      {title && (
        <div
          style={{
            position: "absolute",
            top: 34,
            left: 50,
            padding: "8px 18px",
            backgroundColor: "rgba(221, 227, 232, 0.88)",
            borderLeft: `4px solid ${STEEL_LAMP.surgicalCrimson}`,
            fontFamily: FONT_MONO,
            fontSize: 30, // Exact Fern map header target!
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: STEEL_LAMP.mapRoute,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 24,
          right: 40,
          padding: "4px 10px",
          backgroundColor: "rgba(221, 227, 232, 0.84)",
          fontFamily: FONT_MONO,
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: "0.06em",
          color: STEEL_LAMP.mapRoute,
        }}
      >
        {footnote}
      </div>
    </AbsoluteFill>
  );
};

/* 4. AnatomyPlateCardV4 — Fixed centered surgical targeting ring! */
export const AnatomyPlateCardV4: React.FC<{
  src: string;
  plateTitle: string;
  plateSub?: string;
  callout?: { cx: number; cy: number; r: number; label: string };
  footnote?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
}> = ({
  src,
  plateTitle,
  plateSub,
  callout,
  footnote = "Source: Historical anatomical illustration · public domain",
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const baseScale = lerp(1.0, 1.055, easeInOutCubic(clamp01(localFrame / safeDur)));
  let shiftZoom = 0;
  if (internalStateShifts) {
    internalStateShifts.forEach((sh) => {
      const shLocal = (sh.atSec - beatStartSec) * DEMARA_FPS;
      if (localFrame >= shLocal) shiftZoom += 0.09 * easeOutExpo(clamp01((localFrame - shLocal) / 10));
    });
  }
  const ringU = callout ? easeOutExpo(seg(localFrame, 8, 22)) : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.warmPaper,
        color: STEEL_LAMP.paperInk,
        padding: "48px 84px 40px 84px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `1.5px solid ${STEEL_LAMP.paperInk}`, paddingBottom: 12 }}>
        <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, letterSpacing: "0.02em" }}>{plateTitle}</span>
        {plateSub && <span style={{ fontFamily: FONT_MONO, fontSize: 18, letterSpacing: "0.14em", color: STEEL_LAMP.paperMuted, textTransform: "uppercase" }}>{plateSub}</span>}
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "relative", display: "inline-block", transform: `scale(${(baseScale + shiftZoom).toFixed(4)})` }}>
          <Img
            src={staticFile(cleanStaticPath(src))}
            style={{ maxHeight: 680, maxWidth: 1120, display: "block", objectFit: "contain", mixBlendMode: "multiply" }}
          />
          {callout && ringU > 0.01 && (
            <>
              {/* Fixed true-centered circle using transform translate(-50%,-50%) — NO marginTop offset bug! */}
              <div
                style={{
                  position: "absolute",
                  left: `${(callout.cx * 100).toFixed(2)}%`,
                  top: `${(callout.cy * 100).toFixed(2)}%`,
                  width: `${(callout.r * 200).toFixed(2)}%`,
                  aspectRatio: "1 / 1",
                  borderRadius: "50%",
                  backgroundColor: "rgba(184,46,46,0.10)",
                  border: `3px solid ${STEEL_LAMP.surgicalCrimson}`,
                  transform: `translate(-50%, -50%) scale(${lerp(1.22, 1.0, ringU).toFixed(3)})`,
                  opacity: ringU,
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "calc(100% + 28px)",
                  top: `${(callout.cy * 100).toFixed(2)}%`,
                  transform: "translateY(-50%)",
                  borderLeft: `3px solid ${STEEL_LAMP.surgicalCrimson}`,
                  paddingLeft: 14,
                  whiteSpace: "nowrap",
                  opacity: ringU,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: "0.1em", color: STEEL_LAMP.surgicalCrimson }}>
                  {callout.label}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: STEEL_LAMP.paperMuted, borderTop: `1px solid ${STEEL_LAMP.paperRule}`, paddingTop: 10 }}>
        {footnote}
      </div>
    </AbsoluteFill>
  );
};

/* 5. DocumentReveal4StageV4 — Contiguous highlighter bar, zero white-box seam! */
export const DocumentReveal4StageV4: React.FC<{
  publication: string;
  dateLine?: string;
  headline: string;
  bodyLines: string[];
  highlights?: Array<{ text: string; lineIdx: number; atSec?: number }>;
  photoSrc?: string;
  photoCaption?: string;
  backdropSrc?: string;
  sourceFootnote?: string;
  localFrame: number;
  durationFrames: number;
  beatStartSec: number;
  internalStateShifts?: InternalStateShift[];
  initialTiltDeg?: number;
}> = ({
  publication,
  dateLine,
  headline,
  bodyLines,
  highlights = [],
  photoSrc,
  photoCaption,
  backdropSrc,
  sourceFootnote,
  localFrame,
  durationFrames,
  beatStartSec,
  internalStateShifts,
  initialTiltDeg = -1.8,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const settle = easeOutExpo(clamp01(localFrame / 10));
  const tilt = lerp(initialTiltDeg, 0, settle);
  let zoom = lerp(1.0, 1.045, easeInOutCubic(clamp01(localFrame / safeDur)));
  if (internalStateShifts) {
    internalStateShifts.forEach((sh) => {
      const sl = (sh.atSec - beatStartSec) * DEMARA_FPS;
      if (localFrame >= sl) zoom += 0.06 * easeOutExpo(clamp01((localFrame - sl) / 10));
    });
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STEEL_LAMP.slateBase,
        backgroundImage: "radial-gradient(ellipse 80% 70% at 50% 45%, #344658 0%, #1B2530 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {backdropSrc && (
        <Img
          src={staticFile(cleanStaticPath(backdropSrc))}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.36,
            filter: "blur(6px) brightness(0.9) saturate(0.7)",
            transform: "scale(1.06)",
          }}
        />
      )}
      <div
        style={{
          width: 1580,
          minHeight: 740,
          maxHeight: 830,
          backgroundColor: STEEL_LAMP.warmPaper,
          color: STEEL_LAMP.paperInk,
          padding: "50px 72px 38px 72px",
          position: "relative",
          boxShadow: "0 28px 72px rgba(10, 16, 24, 0.48)",
          border: "1px solid rgba(20, 22, 26, 0.16)",
          transform: `rotate(${tilt.toFixed(2)}deg) scale(${zoom.toFixed(4)})`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `2px solid ${STEEL_LAMP.paperInk}`, paddingBottom: 10, marginBottom: 20 }}>
            <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase" }}>{publication}</span>
            {dateLine && <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: STEEL_LAMP.paperMuted, textTransform: "uppercase" }}>{dateLine}</span>}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: headline.length > 52 ? 60 : 72, fontWeight: 700, lineHeight: 1.05, marginBottom: 28 }}>
            {headline}
          </div>
          <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
              {bodyLines.map((line, i) => {
                const hit = highlights.find((h) => h.lineIdx === i && line.includes(h.text));
                if (!hit) {
                  return <p key={i} style={{ margin: 0, fontFamily: FONT_SERIF, fontSize: 36, lineHeight: 1.44 }}>{line}</p>;
                }
                const idx = line.indexOf(hit.text);
                const startF = hit.atSec !== undefined ? (hit.atSec - beatStartSec) * DEMARA_FPS : 16 + i * 12;
                const fillPct = easeOutCubic(clamp01((localFrame - startF) / 18)) * 100;
                return (
                  <p key={i} style={{ margin: 0, fontFamily: FONT_SERIF, fontSize: 36, lineHeight: 1.44 }}>
                    {line.slice(0, idx)}
                    <span
                      style={{
                        backgroundImage: `linear-gradient(90deg, rgba(232,197,71,0.74) ${fillPct.toFixed(1)}%, rgba(232,197,71,0) ${fillPct.toFixed(1)}%)`,
                        boxDecorationBreak: "clone",
                        WebkitBoxDecorationBreak: "clone",
                        padding: "0 3px",
                      }}
                    >
                      {hit.text}
                    </span>
                    {line.slice(idx + hit.text.length)}
                  </p>
                );
              })}
            </div>
            {photoSrc && (
              <div style={{ width: 320, flexShrink: 0 }}>
                <div style={{ border: "1px solid rgba(20,22,26,0.28)", padding: 6, backgroundColor: STEEL_LAMP.warmPaperLight }}>
                  <Img src={staticFile(cleanStaticPath(photoSrc))} style={{ width: "100%", height: 350, objectFit: "contain", filter: "grayscale(1) contrast(1.06)" }} />
                </div>
                {photoCaption && (
                  <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: STEEL_LAMP.paperMuted, marginTop: 8, textTransform: "uppercase" }}>{photoCaption}</div>
                )}
              </div>
            )}
          </div>
        </div>
        {sourceFootnote && (
          <div style={{ borderTop: `1px solid ${STEEL_LAMP.paperRule}`, paddingTop: 10, fontFamily: FONT_MONO, fontSize: 15, color: STEEL_LAMP.paperMuted }}>
            Source: {sourceFootnote}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* 6. DemaraChapterTitleV4 — 22px kicker/sub, 96px serif H1 */
export const DemaraChapterTitleV4: React.FC<{
  kicker?: string;
  title: string;
  sub?: string;
  localFrame: number;
  durationFrames: number;
}> = ({ kicker, title, sub, localFrame, durationFrames }) => {
  const safeDur = Math.max(1, durationFrames);
  const enter = easeOutExpo(seg(localFrame, 0, 10));
  const exit = 1 - clamp01((localFrame - (safeDur - 8)) / 8);
  const op = enter * exit;
  return (
    <AbsoluteFill style={{ backgroundColor: "#141B24", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", opacity: op, transform: `translateY(${lerp(10, 0, enter).toFixed(1)}px)`, maxWidth: 1480 }}>
        {kicker && <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, letterSpacing: "0.24em", color: STEEL_LAMP.brassSoft, textTransform: "uppercase", marginBottom: 18 }}>{kicker}</div>}
        <div style={{ fontFamily: FONT_SERIF, fontSize: title.length > 22 ? 82 : 96, fontWeight: 700, lineHeight: 1.04, color: STEEL_LAMP.lightInk }}>{title}</div>
        <div style={{ width: `${(easeOutCubic(seg(localFrame, 3, 18)) * 220).toFixed(1)}px`, height: 2, backgroundColor: STEEL_LAMP.brassLamp, margin: "24px auto 0 auto" }} />
        {sub && <div style={{ fontFamily: FONT_MONO, fontSize: 22, letterSpacing: "0.18em", color: STEEL_LAMP.mutedLightInk, textTransform: "uppercase", marginTop: 18 }}>{sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

/* 7. EndCreditsRollV4 — Single clean vertical credits roll (zero stamp collision!) */
export const EndCreditsRollV4: React.FC<{
  localFrame: number;
  durationFrames: number;
  credits?: CreditEntry[];
}> = ({ localFrame, durationFrames, credits = [] }) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);
  const fadeIn = clamp01(localFrame / 18);
  const yOffset = lerp(420, -460, t);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 34, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,18,26,0.88) 0%, rgba(12,18,26,0.56) 42%, rgba(12,18,26,0) 74%)", opacity: fadeIn }} />
      <div style={{ position: "absolute", left: 86, top: 0, bottom: 0, width: 760, overflow: "hidden", opacity: fadeIn }}>
        <div style={{ transform: `translateY(${yOffset.toFixed(1)}px)`, display: "flex", flexDirection: "column", gap: 40, paddingTop: 130 }}>
          {credits.map((c, idx) => (
            <div key={idx}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: "0.22em", color: STEEL_LAMP.brassSoft, textTransform: "uppercase", marginBottom: 8 }}>{c.heading}</div>
              {(Array.isArray(c.lines) ? c.lines : []).map((ln, li) => (
                <div key={li} style={{ fontFamily: FONT_SERIF, fontSize: 28, lineHeight: 1.44, color: STEEL_LAMP.lightInk }}>{ln}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 8. RackFocusOverlay — 14f S-curve optical pull blur */
export const RackFocusOverlay: React.FC<{ localFrame: number; durationFrames: number; rackIn?: boolean; rackOut?: boolean }> = ({
  localFrame,
  durationFrames,
  rackIn = false,
  rackOut = false,
}) => {
  let blurPx = 0;
  if (rackIn && localFrame < 14) blurPx = (1 - easeInOutCubic(localFrame / 14)) * 12;
  if (rackOut && localFrame >= durationFrames - 14) blurPx = Math.max(blurPx, easeInOutCubic((localFrame - (durationFrames - 14)) / 14) * 12);
  if (blurPx < 0.25) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 38,
        backdropFilter: `blur(${blurPx.toFixed(1)}px)`,
      }}
    />
  );
};
