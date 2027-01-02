import React, { useEffect, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  DEMARA_V5_BEATS,
  DEMARA_V5_FPS,
  DEMARA_V5_HEIGHT,
  DEMARA_V5_TOTAL_FRAMES,
  DEMARA_V5_WIDTH,
  type DemaraV5Beat,
} from "./beatsV5Data";
import { CinemaColorGradeOverlay } from "../demara3d/realismStack";
import { EditorialLedgerTable, type LedgerRow } from "../demara/EditorialDossier";
import { SurgicalLedger1px } from "../demara/FernRecipes";
import { FlowClipShot, type InternalStateShift } from "../demara/FlowClipShot";
import { ParallaxPhoto25D } from "../demara/ParallaxPhoto25D";
import { STEEL_LAMP, clamp01, cleanStaticPath } from "../demara/theme";
import {
  AnatomyPlateCardV4,
  BareStampV4,
  DemaraChapterTitleV4,
  DocumentReveal4StageV4,
  FlareBlackReset,
  SourceBadgeV4,
} from "../demara_v4/DemaraV4Recipes";
import { Map3DMotionV5, type GeoStop3D } from "../demara_v4/Map3DMotionV5";

export { DEMARA_V5_FPS, DEMARA_V5_HEIGHT, DEMARA_V5_TOTAL_FRAMES, DEMARA_V5_WIDTH };

interface MapTexBundle {
  mapNA: THREE.Texture;
  mapPac: THREE.Texture;
  mapKor: THREE.Texture;
}

type StampPos = "center" | "top-left" | "top-right" | "bottom-right" | "bottom-left";
type ZoomMode = "push_in" | "pull_out" | "drift_left" | "drift_right" | "steady";
type DriftDir = "push" | "pull" | "left" | "right";
type TintMode = "archival_warm" | "steel_cool" | "natural";

function asStampPos(raw: unknown): StampPos {
  if (raw === "center" || raw === "top-left" || raw === "top-right" || raw === "bottom-left" || raw === "bottom-right") {
    return raw;
  }
  return "bottom-left";
}

function asZoomMode(raw: unknown): ZoomMode {
  if (raw === "pull_out" || raw === "drift_left" || raw === "drift_right" || raw === "steady") {
    return raw;
  }
  return "push_in";
}

function asDriftDir(raw: unknown): DriftDir {
  if (raw === "pull" || raw === "left" || raw === "right") return raw;
  return "push";
}

function asTintMode(raw: unknown): TintMode {
  if (raw === "steel_cool" || raw === "natural") return raw;
  return "archival_warm";
}

function gradeForArchivalSrc(src: string, explicit?: unknown): string {
  if (typeof explicit === "string" && explicit.length > 0) return explicit;
  if (src.includes("v2_kor_")) return "brightness(1.04) contrast(1.08) saturate(0.18)";
  if (
    src.includes("v2_med_") ||
    src.includes("v2_doc_") ||
    src.includes("v2_tel_") ||
    src.includes("v2_pri_") ||
    src.includes("arch_vid_op_") ||
    src.includes("arch_vid_press_")
  ) {
    return "brightness(1.06) contrast(1.06) saturate(0.20)";
  }
  if (src.includes("v2_nav_") || src.includes("arch_vid_navy_")) {
    return "brightness(1.06) contrast(1.04) saturate(0.45)";
  }
  return "brightness(1.05) contrast(1.04) saturate(0.95)";
}

function renderBeatV5(
  beat: DemaraV5Beat,
  idx: number,
  localFrame: number,
  durationFrames: number,
  tex: MapTexBundle | null,
): React.ReactNode {
  const p = beat.props ?? {};

  if (beat.kind === "flow_video" || beat.kind === "real_video") {
    const src = typeof p.src === "string" ? p.src : cleanStaticPath(beat.assetPath ?? "");
    const rawGrade = gradeForArchivalSrc(src, p.filterGrade);
    const finalGrade = beat.id === "b008" ? "brightness(1.20) contrast(1.06) saturate(0.95)" : rawGrade;
    return (
      <FlowClipShot
        src={src}
        startSec={typeof p.startSec === "number" ? p.startSec : 0}
        clipDurationSec={typeof p.clipDurationSec === "number" ? p.clipDurationSec : 8.0}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        seed={10 + idx}
        zoomMode={asZoomMode(p.zoomMode)}
        internalStateShifts={beat.internalStateShifts as InternalStateShift[] | undefined}
        rackFocusIn={p.rackFocusIn === true}
        rackFocusOut={p.rackFocusOut === true}
        verticalFrame={p.verticalFrame === true}
        filterGrade={finalGrade}
      />
    );
  }

  if (beat.kind === "live25d") {
    const src = typeof p.src === "string" ? p.src : cleanStaticPath(beat.assetPath ?? "");
    const redOval =
      p.redOvalTarget && typeof p.redOvalTarget === "object"
        ? (p.redOvalTarget as { cx: number; cy: number; rx: number; ry: number; startFrame?: number })
        : undefined;
    const safeContain = p.forceContain === true || src.includes("arch_demara_1957_maine");
    return (
      <ParallaxPhoto25D
        src={src}
        width={typeof p.width === "number" ? p.width : undefined}
        height={typeof p.height === "number" ? p.height : undefined}
        orientation={p.orientation === "portrait" ? "portrait" : "landscape"}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        seed={30 + idx}
        backdropTone={p.backdropTone === "paper" ? "paper" : "steel"}
        driftDir={asDriftDir(p.driftDir)}
        internalStateShifts={beat.internalStateShifts as InternalStateShift[] | undefined}
        redOvalTarget={redOval}
        rackFocusIn={p.rackFocusIn === true}
        rackFocusOut={p.rackFocusOut === true}
        tintMode={asTintMode(p.tintMode)}
        brightness={typeof p.brightness === "number" ? p.brightness : 1.08}
        contrast={typeof p.contrast === "number" ? p.contrast : 1.04}
        forceContain={safeContain}
      />
    );
  }

  // TRUE 3D MOTION-GRAPHICS CARTOGRAPHY!
  if (beat.kind === "map_geo") {
    if (!tex) return null;
    const region =
      p.region === "north_america" || p.region === "trans_pacific" || p.region === "korea_west_coast"
        ? p.region
        : "north_america";
    const mapTexture = region === "north_america" ? tex.mapNA : region === "trans_pacific" ? tex.mapPac : tex.mapKor;
    return (
      <Map3DMotionV5
        region={region}
        stops={Array.isArray(p.stops) ? (p.stops as GeoStop3D[]) : []}
        mapTexture={mapTexture}
        localFrame={localFrame}
        durationFrames={durationFrames}
        title={typeof p.title === "string" ? p.title : undefined}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
      />
    );
  }

  if (beat.kind === "anatomy_plate") {
    const src = typeof p.src === "string" ? p.src : cleanStaticPath(beat.assetPath ?? "");
    const callout =
      p.callout && typeof p.callout === "object"
        ? (p.callout as { cx: number; cy: number; r: number; label: string })
        : undefined;
    return (
      <AnatomyPlateCardV4
        src={src}
        plateTitle={typeof p.plateTitle === "string" ? p.plateTitle : ""}
        plateSub={typeof p.plateSub === "string" ? p.plateSub : undefined}
        callout={callout}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        internalStateShifts={beat.internalStateShifts as InternalStateShift[] | undefined}
      />
    );
  }

  if (beat.kind === "press_card") {
    return (
      <DocumentReveal4StageV4
        publication={typeof p.publication === "string" ? p.publication : "ARCHIVE"}
        dateLine={typeof p.dateLine === "string" ? p.dateLine : undefined}
        headline={typeof p.headline === "string" ? p.headline : ""}
        bodyLines={Array.isArray(p.bodyLines) ? (p.bodyLines as string[]) : []}
        highlights={
          Array.isArray(p.highlights)
            ? (p.highlights as Array<{ text: string; lineIdx: number; atSec?: number }>)
            : []
        }
        photoSrc={typeof p.photoSrc === "string" ? p.photoSrc : undefined}
        photoCaption={typeof p.photoCaption === "string" ? p.photoCaption : undefined}
        backdropSrc={typeof p.backdropSrc === "string" ? p.backdropSrc : undefined}
        sourceFootnote={typeof p.sourceFootnote === "string" ? p.sourceFootnote : undefined}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        internalStateShifts={beat.internalStateShifts as InternalStateShift[] | undefined}
        initialTiltDeg={typeof p.initialTiltDeg === "number" ? p.initialTiltDeg : -1.8}
      />
    );
  }

  if (beat.kind === "fact_ledger") {
    return (
      <EditorialLedgerTable
        kicker={typeof p.kicker === "string" ? p.kicker : undefined}
        headline={typeof p.headline === "string" ? p.headline : ""}
        rows={Array.isArray(p.rows) ? (p.rows as LedgerRow[]) : []}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        tone={p.tone === "steel" ? "steel" : "paper"}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
      />
    );
  }

  if (beat.kind === "surgical_ledger") {
    return (
      <SurgicalLedger1px
        localFrame={localFrame}
        durationFrames={durationFrames}
        headline={typeof p.headline === "string" ? p.headline : undefined}
        targetCount={typeof p.targetCount === "number" ? p.targetCount : 16}
        tone={p.tone === "steel" ? "steel" : "paper"}
        showZeroDeaths={p.showZeroDeaths !== false}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
      />
    );
  }

  return (
    <DemaraChapterTitleV4
      kicker={typeof p.kicker === "string" ? p.kicker : undefined}
      title={typeof p.title === "string" ? p.title : beat.id}
      sub={typeof p.sub === "string" ? p.sub : undefined}
      localFrame={localFrame}
      durationFrames={durationFrames}
    />
  );
}

export interface DemaraV5DocProps {
  withAudio?: boolean;
}

/**
 * DemaraV5 — Zero Toy 3D Rooms Edition:
 *   - 92 unique real moving archival + clean Flow MP4s (60.2% real cinema, 130/130 unique!)
 *   - 12 clean watermark-free 35mm documentary keyframes (`kf_01..12`) + archival photos
 *   - TRUE 3D Motion-Graphics Maps (`Map3DMotionV5`)
 *   - Exact `FernAi2027Full_AUDIO_FIXED` audio formula (Audio v7: full Scott Buckley scores,
 *     -38.5 LUFS warm room tone, -5.5 dB smooth sidechain, subtle Red Library Foley only!)
 *   - ZERO Ending Credits (clean haunting dusk carrier fade to black!)
 */
export const DemaraV5Doc: React.FC<DemaraV5DocProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const [tex, setTex] = useState<MapTexBundle | null>(null);
  const [handle] = useState(() => delayRender("demara-v5-map-tex"));

  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    const load = (rel: string): Promise<THREE.Texture> =>
      new Promise((resolve, reject) => {
        loader.load(
          staticFile(rel),
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            t.needsUpdate = true;
            resolve(t);
          },
          undefined,
          reject,
        );
      });
    Promise.all([
      load("demara/maps/map_north_america.jpg"),
      load("demara/maps/map_trans_pacific.jpg"),
      load("demara/maps/map_korea_west_coast.jpg"),
    ])
      .then(([mapNA, mapPac, mapKor]) => {
        if (!alive) {
          mapNA.dispose();
          mapPac.dispose();
          mapKor.dispose();
          return;
        }
        setTex({ mapNA, mapPac, mapKor });
        continueRender(handle);
      })
      .catch((err) => {
        if (alive) cancelRender(err);
      });
    return () => {
      alive = false;
    };
  }, [handle]);

  let beatIdx = DEMARA_V5_BEATS.findIndex((b) => frame >= b.startFrame && frame < b.endFrame);
  if (beatIdx < 0) beatIdx = DEMARA_V5_BEATS.length - 1;
  const beat = DEMARA_V5_BEATS[beatIdx];
  const localFrame = Math.max(0, frame - beat.startFrame);
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const p = beat.props ?? {};

  const isOutro = beatIdx === DEMARA_V5_BEATS.length - 1;
  const isLight =
    beat.kind === "anatomy_plate" ||
    beat.kind === "press_card" ||
    ((beat.kind === "surgical_ledger" || beat.kind === "fact_ledger") && p.tone !== "steel");

  // Clean 4f flare -> 22f black reset on b013 (exact V2 placement!)
  const endFlare = p.endFlareBlackReset === true || p.flareBlackReset === true;
  const inReset = endFlare && localFrame < 26;
  const inPureBlack = endFlare && localFrame >= 4 && localFrame < 26;

  const showStamp =
    typeof p.stamp === "string" &&
    p.stamp.length > 0 &&
    !isOutro &&
    !inReset &&
    beat.kind !== "anatomy_plate" &&
    beat.kind !== "map_geo" &&
    beat.kind !== "press_card" &&
    beat.kind !== "chapter_title";

  const badgeLabel =
    isOutro || inReset || beat.kind === "chapter_title" || beat.kind === "map_geo"
      ? undefined
      : typeof p.cornerBadge === "string"
        ? p.cornerBadge
        : beat.kind === "flow_video"
          ? "Historical reconstruction"
          : beat.kind === "real_video"
            ? "Archival footage"
            : undefined;

  // Graceful dusk fade to black over final 45 frames (ZERO ending credits!)
  const endFade = clamp01((frame - (DEMARA_V5_TOTAL_FRAMES - 45)) / 45);

  return (
    <AbsoluteFill style={{ backgroundColor: STEEL_LAMP.voidDeep, overflow: "hidden" }} data-total-frames={DEMARA_V5_TOTAL_FRAMES}>
      {withAudio !== false && <Audio src={staticFile("demara_v5/mix.wav")} />}

      {renderBeatV5(beat, beatIdx, localFrame, durationFrames, tex)}

      {showStamp && (
        <BareStampV4
          text={p.stamp as string}
          sub={typeof p.stampSub === "string" ? p.stampSub : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
          position={asStampPos(p.stampPos)}
          tone={isLight ? "dark" : "light"}
          enterFrame={endFlare ? 26 : 4}
        />
      )}

      {!inPureBlack && (
        <CinemaColorGradeOverlay
          frame={frame}
          vignetteStrength={isLight ? 0.12 : 0.22}
          grainOpacity={0.03}
        />
      )}

      {badgeLabel && <SourceBadgeV4 label={badgeLabel} tone={isLight ? "light" : "dark"} corner="bottom-left" />}

      {inReset && <FlareBlackReset localFrame={localFrame} />}

      {endFade > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: STEEL_LAMP.voidDeep, opacity: endFade, pointerEvents: "none", zIndex: 80 }} />
      )}
    </AbsoluteFill>
  );
};
