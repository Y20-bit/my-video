import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  EXPO_OUT_SETTLE,
  HEAVY_CINEMA_DRIFT,
  WHIP_IN_OUT,
} from "../fern_pilot_v2/motionCurves";
import { FONT_MONO, FONT_SERIF, clamp01, lerp, seg } from "../fern_pilot_v2/worldBible";
import { EDITORIAL, projectMapLonLat } from "./fullBeats";

export interface EditorialMapProps {
  variant: "stanford" | "yale" | "pacific";
  stage?: string;
  fromLabel: string;
  toLabel: string;
  edition?: string;
  note?: string;
  source?: string;
  localFrame: number;
  durationFrames: number;
}

interface StopCoord {
  lon: number;
  lat: number;
  label: string;
  sub?: string;
  dx: number;
  dy: number;
  anchor: "start" | "end" | "middle";
}

function clampPan(fx: number, fy: number, zoom: number): { tx: number; ty: number } {
  const rawTx = 960 - fx * zoom;
  const rawTy = 530 - fy * zoom;
  const minTx = 1920 - 1920 * zoom;
  const minTy = 1080 - 1080 * zoom;
  return {
    tx: Math.max(minTx, Math.min(0, rawTx)),
    ty: Math.max(minTy, Math.min(0, rawTy)),
  };
}

/**
 * Cold Case Silicon / Vox matte relief map flyovers using exact verified
 * `media_manifest.json` bounds. Smooth Point A -> curved arc -> Point B -> overview!
 */
export const EditorialMap: React.FC<EditorialMapProps> = ({
  variant,
  stage,
  fromLabel,
  toLabel,
  edition,
  note,
  source,
  localFrame,
  durationFrames,
}) => {
  const safeDur = Math.max(1, durationFrames);
  const t = clamp01(localFrame / safeDur);

  const mapSrc =
    variant === "stanford"
      ? "ai2027/img/us_map_relief.jpg"
      : variant === "yale"
        ? "ai2027/img/us_northeast_map.jpg"
        : "ai2027/img/pacific_asia_map.jpg";

  const isRivalry = variant === "pacific" && stage === "rivalry_distraction";

  const stopA: StopCoord =
    variant === "stanford"
      ? { lon: -122.17, lat: 37.43, label: fromLabel, sub: "ECONOMICS LAB", dx: 24, dy: -26, anchor: "start" }
      : variant === "yale"
        ? { lon: -74.01, lat: 40.71, label: fromLabel, sub: "CONTROL CHECK", dx: -26, dy: 44, anchor: "end" }
        : { lon: -122.42, lat: 37.77, label: fromLabel, sub: "U.S. CLUSTER", dx: 0, dy: -36, anchor: "middle" };

  const stopB: StopCoord =
    variant === "stanford"
      ? { lon: -74.31, lat: 40.81, label: toLabel, sub: edition ?? "PAYROLL DATA", dx: -24, dy: -26, anchor: "end" }
      : variant === "yale"
        ? { lon: -72.92, lat: 41.31, label: toLabel, sub: note ?? "REPLICATION", dx: 26, dy: -26, anchor: "start" }
        : { lon: 116.41, lat: 39.9, label: toLabel, sub: "CHINA CLUSTER", dx: 0, dy: -36, anchor: "middle" };

  const pA = projectMapLonLat(stopA.lon, stopA.lat, mapSrc);
  const pB = projectMapLonLat(stopB.lon, stopB.lat, mapSrc);

  // Curved great-circle style arc control point
  const midX = (pA.x + pB.x) * 0.5;
  const dist = Math.hypot(pB.x - pA.x, pB.y - pA.y);
  const midY = (pA.y + pB.y) * 0.5 - Math.min(220, Math.max(75, dist * 0.24));

  const arcPath = `M ${pA.x.toFixed(1)} ${pA.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${pB.x.toFixed(1)} ${pB.y.toFixed(1)}`;
  const arcLenEst = Math.max(120, dist * 1.18);
  const routeDraw = WHIP_IN_OUT(clamp01((t - 0.14) / 0.5));

  // Point A zoom -> track arc -> Point B settle -> wide overview
  let fx = pA.x;
  let fy = pA.y;
  let zoom = 1.45;
  if (variant === "pacific") {
    const settle = HEAVY_CINEMA_DRIFT(clamp01(t / 0.72));
    fx = lerp(pA.x, midX, settle);
    fy = lerp(pA.y, midY + 80, settle);
    zoom = lerp(1.55, 1.08, settle) + t * 0.04;
  } else if (t < 0.24) {
    const u = EXPO_OUT_SETTLE(t / 0.24);
    fx = pA.x;
    fy = pA.y;
    zoom = lerp(1.9, 2.05, u);
  } else if (t < 0.68) {
    const u = WHIP_IN_OUT((t - 0.24) / 0.44);
    const omt = 1 - u;
    fx = omt * omt * pA.x + 2 * omt * u * midX + u * u * pB.x;
    fy = omt * omt * pA.y + 2 * omt * u * midY + u * u * pB.y;
    zoom = variant === "yale" ? lerp(2.05, 1.85, Math.sin(u * Math.PI) * 0.4) : lerp(2.05, 1.38, Math.sin(u * Math.PI));
  } else {
    const u = HEAVY_CINEMA_DRIFT((t - 0.68) / 0.32);
    fx = lerp(pB.x, midX, u);
    fy = lerp(pB.y, (pA.y + pB.y) * 0.5, u);
    zoom = variant === "yale" ? lerp(1.95, 1.36, u) : lerp(1.95, 1.18, u);
  }

  const { tx, ty } = clampPan(fx, fy, zoom);
  const accent = isRivalry ? EDITORIAL.crimsonBright : EDITORIAL.amber;
  const headOp = EXPO_OUT_SETTLE(seg(localFrame, 2, 18));

  // Leading dot riding exact quadratic Bezier along arc
  const dotT = routeDraw;
  const omtD = 1 - dotT;
  const dotX = omtD * omtD * pA.x + 2 * omtD * dotT * midX + dotT * dotT * pB.x;
  const dotY = omtD * omtD * pA.y + 2 * omtD * dotT * midY + dotT * dotT * pB.y;

  const badgeScale = Math.max(0.55, Math.min(1.0, 1.15 / zoom));
  const eyebrow =
    variant === "stanford"
      ? "EMPIRICAL PAYROLL LINK · AUG 2026"
      : variant === "yale"
        ? "INDEPENDENT REPLICATION CHECK"
        : isRivalry
          ? "THE SURFACE RIVALRY"
          : "AI 2027 · TWO-LAB RACE";
  const headline =
    variant === "stanford"
      ? "Stanford linked real ADP paychecks across millions of U.S. workers"
      : variant === "yale"
        ? "Yale controlled for remote work — and checked the gap"
        : isRivalry
          ? "Everyone stares at California vs. Beijing — missing the real bottleneck"
          : "Two frontier labs racing across the Pacific";

  const showDistractionBanner = isRivalry && t > 0.56;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C1219", overflow: "hidden" }}>
      {/* Zooming / Tracking Relief Map Canvas */}
      <div
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`,
        }}
      >
        <Img
          src={staticFile(mapSrc)}
          style={{
            width: 1920,
            height: 1080,
            objectFit: "cover",
            filter: isRivalry
              ? `brightness(${lerp(0.68, 0.42, clamp01((t - 0.5) * 2)).toFixed(2)}) contrast(1.14) saturate(0.45)`
              : "brightness(0.66) contrast(1.14) saturate(0.52) hue-rotate(-6deg)",
          }}
        />
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          {/* Soft ambient halo path */}
          <path
            d={arcPath}
            fill="none"
            stroke={accent}
            strokeWidth={10 * badgeScale}
            opacity={0.18 * (routeDraw > 0.01 ? 1 : 0)}
            strokeLinecap="round"
          />
          {/* Crisp animated route arc */}
          <path
            d={arcPath}
            fill="none"
            stroke={accent}
            strokeWidth={4.5 * badgeScale}
            strokeDasharray={`${(arcLenEst * routeDraw).toFixed(1)} ${(arcLenEst * 2).toFixed(1)}`}
            strokeLinecap="round"
          />

          {/* Point A Marker */}
          <g transform={`translate(${pA.x.toFixed(1)}, ${pA.y.toFixed(1)}) scale(${badgeScale.toFixed(3)})`}>
            <circle r={26} fill={accent} opacity={0.2 + 0.12 * Math.sin(localFrame * 0.16)} />
            <circle r={11} fill={accent} stroke="#EAE5DC" strokeWidth={3} />
            <text
              x={stopA.dx}
              y={stopA.dy}
              textAnchor={stopA.anchor}
              fontFamily={FONT_MONO}
              fontSize={24}
              fontWeight={700}
              fill="#F5F2EB"
              stroke="rgba(7,9,13,0.9)"
              strokeWidth={6}
              paintOrder="stroke"
            >
              {stopA.label}
            </text>
            {stopA.sub && (
              <text
                x={stopA.dx}
                y={stopA.dy + 30}
                textAnchor={stopA.anchor}
                fontFamily={FONT_MONO}
                fontSize={16}
                fill={EDITORIAL.amberSoft}
                stroke="rgba(7,9,13,0.9)"
                strokeWidth={5}
                paintOrder="stroke"
              >
                {stopA.sub}
              </text>
            )}
          </g>

          {/* Moving Pulse Bead */}
          {routeDraw > 0.02 && routeDraw < 0.98 && (
            <circle cx={dotX} cy={dotY} r={10 * badgeScale} fill="#FFE2A8" />
          )}

          {/* Point B Marker */}
          <g
            transform={`translate(${pB.x.toFixed(1)}, ${pB.y.toFixed(1)}) scale(${badgeScale.toFixed(3)})`}
            opacity={clamp01((routeDraw - 0.65) * 3 + (variant === "pacific" ? 0.85 : 0))}
          >
            <circle r={28} fill={accent} opacity={0.24 + 0.14 * Math.sin(localFrame * 0.18 + 1)} />
            <circle r={12} fill={accent} stroke="#EAE5DC" strokeWidth={3} />
            <text
              x={stopB.dx}
              y={stopB.dy}
              textAnchor={stopB.anchor}
              fontFamily={FONT_MONO}
              fontSize={24}
              fontWeight={700}
              fill="#F5F2EB"
              stroke="rgba(7,9,13,0.9)"
              strokeWidth={6}
              paintOrder="stroke"
            >
              {stopB.label}
            </text>
            {stopB.sub && (
              <text
                x={stopB.dx}
                y={stopB.dy + 30}
                textAnchor={stopB.anchor}
                fontFamily={FONT_MONO}
                fontSize={16}
                fill={EDITORIAL.amberSoft}
                stroke="rgba(7,9,13,0.9)"
                strokeWidth={5}
                paintOrder="stroke"
              >
                {stopB.sub}
              </text>
            )}
          </g>
        </svg>
      </div>

      {/* Soft cinematic scrim behind header & footer */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(8,12,18,0.82) 0%, rgba(8,12,18,0.22) 26%, rgba(8,12,18,0.0) 50%, rgba(8,12,18,0.72) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Editorial Map Header */}
      <div
        style={{
          position: "absolute",
          top: 68,
          left: 88,
          right: 88,
          opacity: headOp,
          transform: `translateY(${((1 - headOp) * 14).toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
          <div style={{ width: 28, height: 3, backgroundColor: accent }} />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: isRivalry ? "#FF9CA0" : EDITORIAL.amberSoft,
            }}
          >
            {eyebrow}
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 48,
            fontWeight: 700,
            color: EDITORIAL.charcoalInk,
            maxWidth: 1320,
            lineHeight: 1.08,
            textShadow: "0 4px 18px rgba(0,0,0,0.82)",
          }}
        >
          {headline}
        </div>
      </div>

      {showDistractionBanner && (
        <div
          style={{
            position: "absolute",
            right: 84,
            bottom: 106,
            padding: "16px 26px",
            backgroundColor: "rgba(11,14,20,0.84)",
            borderLeft: `4px solid ${EDITORIAL.amber}`,
            opacity: EXPO_OUT_SETTLE(clamp01((t - 0.56) * 5)),
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, letterSpacing: "0.16em", color: EDITORIAL.amberSoft }}>
            REAL BOTTLENECK · 1 TOWN
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: EDITORIAL.charcoalInk, marginTop: 4 }}>
            Veldhoven, Netherlands →
          </div>
        </div>
      )}

      {source && (
        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            bottom: 42,
            borderTop: "1px solid rgba(234,229,220,0.22)",
            paddingTop: 10,
            fontFamily: FONT_MONO,
            fontSize: 16,
            letterSpacing: "0.06em",
            color: "rgba(234,229,220,0.72)",
          }}
        >
          {source}
        </div>
      )}
    </AbsoluteFill>
  );
};
