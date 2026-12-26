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

export interface ProjectedMapStop extends MapHubStop {
  x: number;
  y: number;
  zoom: number;
}

export interface MapCameraState {
  focusX: number;
  focusY: number;
  camZoom: number;
  camTx: number;
  camTy: number;
  routeReveal: number;
  activeStopIdx: number;
  stage: 1 | 2 | 3 | 4;
  pointBPulseActive: boolean;
  overviewAllVisible: boolean;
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
  showCornerPhoto?: boolean;
  showStatBadge?: boolean;
}

export const projectLonLat = (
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

const clampCameraPan = (
  focusX: number,
  focusY: number,
  camZoom: number,
): { camTx: number; camTy: number } => {
  const rawTx = 960 - focusX * camZoom;
  const rawTy = 510 - focusY * camZoom;
  const minTx = 1920 - 1920 * camZoom;
  const minTy = 1080 - 1080 * camZoom;
  return {
    camTx: Math.max(minTx, Math.min(0, rawTx)),
    camTy: Math.max(minTy, Math.min(0, rawTy)),
  };
};

/**
 * Pure deterministic 4-stage Point-A-to-Point-B map camera state machine:
 *   Stage 1 [0.00, 0.22]: Full zoom-in on Point A (zoomA >= 2.60)
 *   Stage 2 (0.22, 0.58]: Piecewise quadratic Bezier tracking along route A -> B
 *   Stage 3 (0.58, 0.78]: Zoom-in landing cleanly on Point B (zoomB >= 2.55)
 *   Stage 4 (0.78, 1.00]: Bounding-box overview of complete route (overviewZoom in [1.04, 1.75])
 */
export const computeMapCameraState = (
  projectedStops: ProjectedMapStop[],
  tNorm: number,
): MapCameraState => {
  const t = clamp01(tNorm);
  const k = projectedStops.length;

  if (k === 0) {
    return {
      focusX: 960,
      focusY: 540,
      camZoom: 1.0,
      camTx: 0,
      camTy: 0,
      routeReveal: 0,
      activeStopIdx: 0,
      stage: 1,
      pointBPulseActive: false,
      overviewAllVisible: true,
    };
  }

  if (k === 1) {
    const p0 = projectedStops[0];
    const zoomA = Math.max(2.60, p0.zoom);
    const overviewZoom = 1.28;
    if (t <= 0.78) {
      const u = easeInOutCubic(t / 0.78);
      const camZoom = interpolate(u, [0, 1], [zoomA, zoomA * 1.06]);
      const { camTx, camTy } = clampCameraPan(p0.x, p0.y, camZoom);
      return {
        focusX: p0.x,
        focusY: p0.y,
        camZoom,
        camTx,
        camTy,
        routeReveal: 1,
        activeStopIdx: 0,
        stage: t <= 0.22 ? 1 : 3,
        pointBPulseActive: t > 0.58,
        overviewAllVisible: false,
      };
    }
    const u = easeInOutCubic(clamp01((t - 0.78) / 0.16));
    const camZoom = interpolate(u, [0, 1], [zoomA * 1.06, overviewZoom]);
    const focusX = interpolate(u, [0, 1], [p0.x, 960]);
    const focusY = interpolate(u, [0, 1], [p0.y, 540]);
    const { camTx, camTy } = clampCameraPan(focusX, focusY, camZoom);
    return {
      focusX,
      focusY,
      camZoom,
      camTx,
      camTy,
      routeReveal: 1,
      activeStopIdx: 0,
      stage: 4,
      pointBPulseActive: true,
      overviewAllVisible: true,
    };
  }

  const stopA = projectedStops[0];
  const stopB = projectedStops[k - 1];
  const zoomA = Math.max(2.60, stopA.zoom);
  const zoomB = Math.max(2.55, stopB.zoom);

  const routeReveal =
    t <= 0.20 ? 0 : t >= 0.62 ? 1.0 : clamp01((t - 0.20) / 0.42);

  // Stage 1: Full zoom-in on Point A [0.00, 0.22]
  if (t <= 0.22) {
    const u = easeInOutCubic(t / 0.22);
    const focusX = stopA.x;
    const focusY = stopA.y;
    const camZoom = interpolate(u, [0, 1], [zoomA, zoomA * 1.06]);
    const { camTx, camTy } = clampCameraPan(focusX, focusY, camZoom);
    return {
      focusX,
      focusY,
      camZoom,
      camTx,
      camTy,
      routeReveal,
      activeStopIdx: 0,
      stage: 1,
      pointBPulseActive: false,
      overviewAllVisible: false,
    };
  }

  // Stage 2: Smooth piecewise quadratic Bezier tracking along route (0.22, 0.58]
  if (t <= 0.58) {
    const u = easeInOutCubic((t - 0.22) / 0.36);
    const segCount = k - 1;
    const scaled = u * segCount;
    const segIdx = Math.min(segCount - 1, Math.floor(scaled));
    const localT = scaled - segIdx;
    const pI = projectedStops[segIdx];
    const pJ = projectedStops[segIdx + 1];

    const cx = (pI.x + pJ.x) / 2;
    const dist = Math.hypot(pJ.x - pI.x, pJ.y - pI.y);
    const cy = (pI.y + pJ.y) / 2 - Math.min(220, dist * 0.24);

    const omt = 1 - localT;
    const focusX = omt * omt * pI.x + 2 * omt * localT * cx + localT * localT * pJ.x;
    const focusY = omt * omt * pI.y + 2 * omt * localT * cy + localT * localT * pJ.y;

    const zStart = segIdx === 0 ? zoomA * 1.06 : Math.max(2.55, pI.zoom);
    const zEnd = segIdx === segCount - 1 ? zoomB : Math.max(2.55, pJ.zoom);
    const camZoom = Math.max(
      1.60,
      interpolate(localT, [0, 1], [zStart, zEnd]) - 0.65 * Math.sin(localT * Math.PI),
    );
    const { camTx, camTy } = clampCameraPan(focusX, focusY, camZoom);
    return {
      focusX,
      focusY,
      camZoom,
      camTx,
      camTy,
      routeReveal,
      activeStopIdx: localT > 0.6 ? segIdx + 1 : segIdx,
      stage: 2,
      pointBPulseActive: false,
      overviewAllVisible: false,
    };
  }

  // Stage 3: Zoom-in landing cleanly on Point B (0.58, 0.78]
  if (t <= 0.78) {
    const u = easeInOutCubic((t - 0.58) / 0.20);
    const focusX = stopB.x;
    const focusY = stopB.y;
    const camZoom = interpolate(u, [0, 1], [zoomB, zoomB * 1.04]);
    const { camTx, camTy } = clampCameraPan(focusX, focusY, camZoom);
    return {
      focusX,
      focusY,
      camZoom,
      camTx,
      camTy,
      routeReveal,
      activeStopIdx: k - 1,
      stage: 3,
      pointBPulseActive: true,
      overviewAllVisible: false,
    };
  }

  // Stage 4: Complete route bounding-box overview (0.78, 1.00]
  const u = easeInOutCubic(clamp01((t - 0.78) / 0.16));
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < k; i++) {
    const p = projectedStops[i];
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);

    if (i < k - 1) {
      const pNext = projectedStops[i + 1];
      const cx = (p.x + pNext.x) / 2;
      const dist = Math.hypot(pNext.x - p.x, pNext.y - p.y);
      const cy = (p.y + pNext.y) / 2 - Math.min(220, dist * 0.24);
      // Quadratic Bezier apex at t = 0.5
      const apexX = 0.25 * p.x + 0.5 * cx + 0.25 * pNext.x;
      const apexY = 0.25 * p.y + 0.5 * cy + 0.25 * pNext.y;
      minX = Math.min(minX, apexX);
      maxX = Math.max(maxX, apexX);
      minY = Math.min(minY, apexY);
      maxY = Math.max(maxY, apexY);
    }
  }

  const boxW = maxX - minX + 520;
  const boxH = maxY - minY + 440;
  const overviewZoom = Math.max(
    1.04,
    Math.min(1.75, Math.min(1720 / Math.max(1, boxW), 840 / Math.max(1, boxH))),
  );
  const overviewX = (minX + maxX) / 2;
  const overviewY = (minY + maxY) / 2 + 28;

  const focusX = interpolate(u, [0, 1], [stopB.x, overviewX]);
  const focusY = interpolate(u, [0, 1], [stopB.y, overviewY]);
  const camZoom = interpolate(u, [0, 1], [zoomB * 1.04, overviewZoom]);
  const { camTx, camTy } = clampCameraPan(focusX, focusY, camZoom);

  return {
    focusX,
    focusY,
    camZoom,
    camTx,
    camTy,
    routeReveal: 1.0,
    activeStopIdx: k - 1,
    stage: 4,
    pointBPulseActive: true,
    overviewAllVisible: true,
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
  showCornerPhoto = false,
  showStatBadge = false,
}) => {
  const { fps } = useVideoConfig();
  const safeDur = Math.max(1, durationFrames);
  const safeStops =
    stops.length > 0
      ? stops
      : [{ id: "hub", label: "GLOBAL", sublabel: "", lat: 20, lon: 0, zoom: 2.65 }];

  const projected: ProjectedMapStop[] = safeStops.map((s) => ({
    ...s,
    ...projectLonLat(s.lon, s.lat, mapSrc),
    zoom: s.zoom ?? 2.65,
  }));

  const nStops = projected.length;
  const tNorm = clamp01(localFrame / safeDur);
  const cam = computeMapCameraState(projected, tNorm);
  const { camZoom, camTx, camTy, activeStopIdx } = cam;

  // Build SVG route segments matching the quadratic Bezier legs
  const segCount = Math.max(1, nStops - 1);
  const routeSegments = [];
  for (let i = 0; i < projected.length - 1; i++) {
    const a = projected[i];
    const b = projected[i + 1];
    const mx = (a.x + b.x) / 2;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const my = (a.y + b.y) / 2 - Math.min(220, dist * 0.24);
    const segStart = i / segCount;
    const segEnd = (i + 1) / segCount;
    const segReveal = clamp01((cam.routeReveal - segStart) / Math.max(0.01, segEnd - segStart));
    routeSegments.push({
      d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      length: Math.max(120, Math.round(dist * 1.25)),
      reveal: segReveal,
      color: b.color ?? accentColor,
    });
  }

  const activeStop = projected[activeStopIdx];
  const photoAppear = springSnap(localFrame, 0, fps, { damping: 16, stiffness: 240 });
  const stage4CardFade = cam.stage === 4 ? clamp01(1 - (tNorm - 0.78) / 0.08) : 1;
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
            filter: "contrast(1.12) saturate(1.08) brightness(0.96)",
          }}
        />

        {/* Subtle topographic vignette & contrast tint */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 90% 85% at 50% 50%, rgba(12, 24, 38, 0.10) 0%, rgba(8, 12, 20, 0.44) 100%)",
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
              stroke="rgba(160, 210, 245, 0.10)"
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
              stroke="rgba(160, 210, 245, 0.10)"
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
                strokeOpacity={0.26}
                strokeDasharray={segItem.length}
                strokeDashoffset={(1 - segItem.reveal) * segItem.length}
                strokeLinecap="round"
              />
              <path
                d={segItem.d}
                fill="none"
                stroke={segItem.color}
                strokeWidth={3.8}
                strokeDasharray="12 10"
                strokeOpacity={segItem.reveal > 0.02 ? 0.96 : 0}
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Hub Markers */}
          {projected.map((hub, idx) => {
            const isPointA = idx === 0;
            const isPointB = idx === nStops - 1 && nStops >= 2;
            const appearStart = 0.22 + (idx / Math.max(1, nStops - 1)) * 0.30;
            const hubReveal =
              isPointA || cam.overviewAllVisible
                ? 1
                : isPointB && cam.stage >= 3
                  ? 1
                  : 0.35 + 0.65 * easeOutCubic(seg(tNorm, appearStart - 0.08, appearStart + 0.06));
            const pulseActive =
              (isPointA && cam.stage === 1) ||
              (isPointB && cam.pointBPulseActive) ||
              cam.overviewAllVisible;
            const ringR = (isPointB && cam.stage === 3 ? 18 : 14) + ((pulsePhase + idx * 0.4) % 1) * 32;
            const ringOp = pulseActive ? 1 - ((pulsePhase + idx * 0.4) % 1) : 0;
            const hubColor = hub.color ?? accentColor;

            return (
              <g key={hub.id} opacity={hubReveal}>
                {pulseActive && (
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={ringR / camZoom}
                    fill="none"
                    stroke={hubColor}
                    strokeWidth={3 / camZoom}
                    opacity={ringOp * 0.85}
                  />
                )}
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
          const isPointA = idx === 0;
          const isPointB = idx === nStops - 1 && nStops >= 2;
          const appearStart = 0.22 + (idx / Math.max(1, nStops - 1)) * 0.30;
          const hubReveal =
            isPointA || cam.overviewAllVisible
              ? 1
              : isPointB && cam.stage >= 3
                ? 1
                : 0.35 + 0.65 * easeOutCubic(seg(tNorm, appearStart - 0.08, appearStart + 0.06));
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

      {/* Optional Top-Right Active Hub Location Cutaway Photo Card (disabled by default in V3 for full-bleed center-stage map!) */}
      {showCornerPhoto && activeStop.photoSrc && stage4CardFade > 0.02 && (
        <div
          style={{
            position: "absolute",
            right: 58,
            top: 88,
            width: 450,
            height: 298,
            borderRadius: 12,
            overflow: "hidden",
            backgroundColor: "#0D1118",
            border: `2.5px solid ${activeStop.color ?? accentColor}`,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.85)",
            opacity: clamp01(0.55 + photoAppear * 0.45) * stage4CardFade,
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

      {/* Optional Stat Badge on Top-Left (disabled by default in V3 for clean full-bleed map!) */}
      {showStatBadge && statBadge && (
        <div
          style={{
            position: "absolute",
            left: 68,
            top: 88,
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
        position="bottom-center"
        variant="minimal-type"
        maxWidth={1380}
      />
    </AbsoluteFill>
  );
};
