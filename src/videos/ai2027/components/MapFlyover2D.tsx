import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import {
  COLORS,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_MONO,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  seg,
  springSnap,
} from "../../../lib/nitish-doc";
import { getMediaEntry } from "../timeline";
import type { Ai2027Beat } from "../timeline";
import { EditorialHeadlinePlate } from "./KineticOverlay";

export interface MapHubStop {
  id: string;
  label: string;
  sublabel: string;
  lat: number;
  lon: number;
  zoom?: number;
  color?: string;
  photoSrc?: string;
  labelOffset?: { dx?: number; dy?: number };
}

export interface MapFlyover2DProps {
  beat: Ai2027Beat;
  localFrame: number;
  durationFrames: number;
  mapSrc: string;
  stops: MapHubStop[];
  kicker: string;
  headline: string;
  subtitle?: string;
  accentColor?: string;
  statBadge?: { label: string; value: string };
}

const projectLonLat = (
  lon: number,
  lat: number,
  mapSrc: string,
): { x: number; y: number } => {
  const entry = getMediaEntry(mapSrc);
  const bounds = entry.mapBounds;

  if (!bounds) {
    // Equirectangular fallback (-180..180, -90..90)
    const x = ((lon + 180) / 360) * 1920;
    const y = ((90 - lat) / 180) * 1080;
    return { x, y };
  }

  if (bounds.lonEastMin !== undefined && bounds.lonEastMax !== undefined) {
    const lonEast = lon < 0 ? lon + 360 : lon;
    const u = (lonEast - bounds.lonEastMin) / (bounds.lonEastMax - bounds.lonEastMin);
    const v = (bounds.latMax - lat) / (bounds.latMax - bounds.latMin);
    return {
      x: clamp01(u) * 1920,
      y: clamp01(v) * 1080,
    };
  }

  const lonMin = bounds.lonMin ?? -180;
  const lonMax = bounds.lonMax ?? 180;
  const u = (lon - lonMin) / (lonMax - lonMin);
  const v = (bounds.latMax - lat) / (bounds.latMax - bounds.latMin);
  return {
    x: clamp01(u) * 1920,
    y: clamp01(v) * 1080,
  };
};

export const MapFlyover2D: React.FC<MapFlyover2DProps> = ({
  beat,
  localFrame,
  durationFrames,
  mapSrc,
  stops,
  kicker,
  headline,
  subtitle,
  accentColor = COLORS.tungstenBright,
  statBadge,
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const safeStops = stops.length > 0 ? stops : [{ id: "hub", label: "GLOBAL", sublabel: "", lat: 20, lon: 0, zoom: 1.1 }];

  const projected = safeStops.map((s) => ({
    ...s,
    ...projectLonLat(s.lon, s.lat, mapSrc),
    zoom: s.zoom ?? 1.45,
  }));

  // Compute camera keyframe progress across stops
  const nStops = projected.length;
  const tNorm = clamp01(localFrame / safeDur);

  let focusX = projected[0].x;
  let focusY = projected[0].y;
  let camZoom = projected[0].zoom;
  let activeStopIdx = 0;

  if (nStops === 1) {
    focusX = projected[0].x + interpolate(tNorm, [0, 1], [-45, 35]);
    focusY = projected[0].y + interpolate(tNorm, [0, 1], [20, -25]);
    camZoom = interpolate(tNorm, [0, 1], [projected[0].zoom * 0.88, projected[0].zoom * 1.16]);
  } else {
    const segCount = nStops - 1;
    const scaled = tNorm * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const localU = easeInOutCubic(scaled - idx);
    const a = projected[idx];
    const b = projected[idx + 1];
    focusX = interpolate(localU, [0, 1], [a.x, b.x]);
    focusY = interpolate(localU, [0, 1], [a.y, b.y]);
    camZoom = interpolate(localU, [0, 1], [a.zoom, b.zoom]) + Math.sin(localU * Math.PI) * -0.14;
    activeStopIdx = localU > 0.55 ? idx + 1 : idx;
  }

  // Convert focus point (focusX, focusY) in 1920x1080 map coords to viewport center (960, 500)
  // Clamp pan slightly so map edges never expose bare voids
  const rawTx = 960 - focusX * camZoom;
  const rawTy = 490 - focusY * camZoom;
  const maxOverscanX = Math.max(40, (1920 * camZoom - 1920) * 0.5);
  const maxOverscanY = Math.max(30, (1080 * camZoom - 1080) * 0.5);
  const camTx = Math.max(-1920 * camZoom + 1920 - maxOverscanX * 0.1, Math.min(maxOverscanX * 0.1, rawTx));
  const camTy = Math.max(-1080 * camZoom + 1080 - maxOverscanY * 0.1, Math.min(maxOverscanY * 0.1, rawTy));

  // Build SVG route segments
  const routeSegments = [];
  for (let i = 0; i < projected.length - 1; i++) {
    const a = projected[i];
    const b = projected[i + 1];
    const mx = (a.x + b.x) / 2;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const my = (a.y + b.y) / 2 - Math.min(220, dist * 0.24);
    const segStartFrac = i / Math.max(1, projected.length - 1);
    const segEndFrac = (i + 1) / Math.max(1, projected.length - 1);
    const segReveal = easeOutCubic(clamp01((tNorm - segStartFrac * 0.85) / Math.max(0.18, segEndFrac - segStartFrac)));
    routeSegments.push({
      d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      length: Math.max(120, Math.round(dist * 1.25)),
      reveal: segReveal,
      color: b.color ?? accentColor,
    });
  }

  const activeStop = projected[activeStopIdx];
  const photoAppear = springSnap(localFrame, 0, fps, { damping: 16, stiffness: 240 });
  const pulsePhase = (localFrame / Math.max(1, fps)) * 2.2;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B111A", overflow: "hidden" }} data-beat-id={beat.id}>
      {/* 2D Map Camera Rig */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `translate3d(${camTx.toFixed(1)}px, ${camTy.toFixed(1)}px, 0px) scale(${camZoom.toFixed(4)})`,
        }}
      >
        <Img
          src={staticFile(mapSrc)}
          style={{
            width: 1920,
            height: 1080,
            objectFit: "cover",
            filter: "contrast(1.14) saturate(1.12) brightness(0.95)",
          }}
        />

        {/* Subtle topographic vignette & contrast tint */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 90% 85% at 50% 50%, rgba(12, 24, 38, 0.14) 0%, rgba(8, 12, 20, 0.56) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Animated SVG Routes & Hub Markers */}
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
        >
          {/* Lat/Lon tactical grid */}
          {[220, 440, 660, 880].map((y) => (
            <line
              key={`h-${y}`}
              x1={0}
              y1={y}
              x2={1920}
              y2={y}
              stroke="rgba(160, 210, 245, 0.12)"
              strokeWidth={1.2}
              strokeDasharray="8 10"
            />
          ))}
          {[320, 640, 960, 1280, 1600].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={1080}
              stroke="rgba(160, 210, 245, 0.12)"
              strokeWidth={1.2}
              strokeDasharray="8 10"
            />
          ))}

          {/* Route arcs */}
          {routeSegments.map((segItem, idx) => (
            <g key={idx}>
              <path
                d={segItem.d}
                fill="none"
                stroke={segItem.color}
                strokeWidth={8}
                strokeOpacity={0.22}
                strokeDasharray={segItem.length}
                strokeDashoffset={(1 - segItem.reveal) * segItem.length}
                strokeLinecap="round"
              />
              <path
                d={segItem.d}
                fill="none"
                stroke={segItem.color}
                strokeWidth={3.6}
                strokeDasharray="12 10"
                strokeOpacity={segItem.reveal > 0.02 ? 0.95 : 0}
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Hub Markers */}
          {projected.map((hub, idx) => {
            const appearFrac = nStops <= 1 ? 0.05 : (idx / Math.max(1, nStops - 1)) * 0.72;
            const rawReveal = easeOutCubic(seg(tNorm, appearFrac, appearFrac + 0.14));
            const hubReveal = 0.35 + 0.65 * rawReveal;
            const ringR = 14 + ((pulsePhase + idx * 0.4) % 1) * 28;
            const ringOp = 1 - ((pulsePhase + idx * 0.4) % 1);
            const hubColor = hub.color ?? accentColor;

            return (
              <g key={hub.id} opacity={hubReveal}>
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={ringR / camZoom}
                  fill="none"
                  stroke={hubColor}
                  strokeWidth={2.5 / camZoom}
                  opacity={ringOp * 0.75}
                />
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={10 / camZoom}
                  fill={hubColor}
                  stroke="#0C1018"
                  strokeWidth={3 / camZoom}
                />
              </g>
            );
          })}
        </svg>

        {/* Crisp HTML Hub Labels (counter-scaled so typography stays constant size on screen) */}
        {projected.map((hub, idx) => {
          const appearFrac = nStops <= 1 ? 0.05 : (idx / Math.max(1, nStops - 1)) * 0.72;
          const rawReveal = easeOutCubic(seg(tNorm, appearFrac, appearFrac + 0.14));
          const hubReveal = 0.35 + 0.65 * rawReveal;
          const hubColor = hub.color ?? accentColor;
          const dx = hub.labelOffset?.dx ?? (idx % 2 === 0 ? 18 : -230);
          const dy = hub.labelOffset?.dy ?? (idx % 2 === 0 ? -58 : 22);

          return (
            <div
              key={`lbl-${hub.id}`}
              style={{
                position: "absolute",
                left: hub.x,
                top: hub.y,
                transform: `scale(${(1 / camZoom).toFixed(4)}) translate(${dx}px, ${dy}px)`,
                transformOrigin: "0 0",
                opacity: hubReveal,
                padding: "8px 14px",
                borderRadius: 8,
                backgroundColor: "rgba(10, 14, 22, 0.92)",
                border: `2px solid ${hubColor}`,
                boxShadow: "0 12px 28px rgba(0, 0, 0, 0.78)",
                whiteSpace: "nowrap",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  fontFamily: FONT_CONDENSED,
                  fontSize: 23,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  letterSpacing: "0.04em",
                }}
              >
                {hub.label}
              </div>
              {hub.sublabel && (
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 13,
                    fontWeight: 700,
                    color: hubColor,
                    marginTop: 2,
                  }}
                >
                  {hub.sublabel}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Top-Right Active Hub Location Cutaway Photo Card */}
      {activeStop.photoSrc && (
        <div
          style={{
            position: "absolute",
            right: 58,
            top: 50,
            width: 450,
            height: 298,
            borderRadius: 12,
            overflow: "hidden",
            backgroundColor: "#0D1118",
            border: `2.5px solid ${activeStop.color ?? accentColor}`,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.85)",
            opacity: clamp01(0.55 + photoAppear * 0.45),
            zIndex: 35,
          }}
        >
          <Img
            src={staticFile(activeStop.photoSrc)}
            style={{
              width: "100%",
              height: 242,
              objectFit: "cover",
            }}
          />
          <div
            style={{
              height: 56,
              padding: "0 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "rgba(10, 14, 20, 0.96)",
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 800,
                color: "#F3F6FA",
                letterSpacing: "0.08em",
              }}
            >
              {activeStop.label}
            </span>
            <span
              style={{
                fontFamily: FONT_BODY,
                fontSize: 14,
                fontWeight: 700,
                color: activeStop.color ?? accentColor,
              }}
            >
              {activeStop.sublabel}
            </span>
          </div>
        </div>
      )}

      {/* Optional Stat Badge on Top-Left */}
      {statBadge && (
        <div
          style={{
            position: "absolute",
            left: 68,
            top: 50,
            zIndex: 35,
            padding: "12px 24px",
            borderRadius: 10,
            backgroundColor: "rgba(12, 16, 24, 0.92)",
            border: `2px solid ${accentColor}`,
            boxShadow: "0 14px 34px rgba(0, 0, 0, 0.78)",
            opacity: clamp01(0.35 + 0.65 * photoAppear),
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 800,
              color: "rgba(220, 230, 242, 0.8)",
              letterSpacing: "0.1em",
            }}
          >
            {statBadge.label}
          </div>
          <div
            style={{
              fontFamily: FONT_CONDENSED,
              fontSize: 40,
              fontWeight: 900,
              color: accentColor,
              lineHeight: 1.05,
            }}
          >
            {statBadge.value}
          </div>
        </div>
      )}

      <EditorialHeadlinePlate
        kicker={kicker}
        title={headline}
        subtitle={subtitle}
        localFrame={localFrame}
        accentColor={accentColor}
        position="bottom-left"
        maxWidth={1020}
      />
    </AbsoluteFill>
  );
};
