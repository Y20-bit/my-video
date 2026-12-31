import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DEMARA_BEATS, DEMARA_TOTAL_FRAMES, type DemaraBeat } from "./beats";
import { CayugaDiorama3D, type CayugaPreset } from "./CayugaDiorama3D";
import { DemaraUnifier } from "./DemaraUnifier";
import {
  AnatomyPlateCard,
  EditorialLedgerTable,
  type LedgerRow,
} from "./EditorialDossier";
import {
  BareStamp,
  DemaraChapterTitle,
  DocumentReveal4Stage,
  EndCreditsRoll,
  FlareBlackReset,
  FlatGeoMap2D,
  PortholeIrisPortal,
  ShipCrossSection1px,
  SkewedAliasBadge,
  SurgicalLedger1px,
  type CreditEntry,
  type GeoStop,
} from "./FernRecipes";
import { FlowClipShot } from "./FlowClipShot";
import { ParallaxPhoto25D } from "./ParallaxPhoto25D";
import { STEEL_LAMP, clamp01 } from "./theme";

export interface DemaraDocProps {
  withAudio?: boolean;
}

type StampPos = "center" | "top-left" | "top-right" | "bottom-right" | "bottom-left";
type ZoomMode = "push_in" | "pull_out" | "drift_left" | "drift_right" | "steady";
type DriftDir = "push" | "pull" | "left" | "right";
type TintMode = "archival_warm" | "steel_cool" | "natural";

const VALID_PRESETS = new Set<CayugaPreset>([
  "destroyer_fog",
  "porthole_portal",
  "brass_cabin",
  "prison_corridor",
  "sickbay_or",
]);

function asPreset(raw: unknown): CayugaPreset {
  if (typeof raw === "string" && VALID_PRESETS.has(raw as CayugaPreset)) {
    return raw as CayugaPreset;
  }
  return "destroyer_fog";
}

function asStampPos(raw: unknown): StampPos {
  if (
    raw === "center" ||
    raw === "top-left" ||
    raw === "top-right" ||
    raw === "bottom-left" ||
    raw === "bottom-right"
  ) {
    return raw;
  }
  return "bottom-left";
}

function asZoomMode(raw: unknown): ZoomMode {
  if (
    raw === "push_in" ||
    raw === "pull_out" ||
    raw === "drift_left" ||
    raw === "drift_right" ||
    raw === "steady"
  ) {
    return raw;
  }
  return "push_in";
}

function asDriftDir(raw: unknown): DriftDir {
  if (raw === "push" || raw === "pull" || raw === "left" || raw === "right") {
    return raw;
  }
  return "push";
}

function asTintMode(raw: unknown): TintMode {
  if (raw === "archival_warm" || raw === "steel_cool" || raw === "natural") {
    return raw;
  }
  return "archival_warm";
}

/** Determine whether a beat is primarily light warm-paper / flat-gray map */
function isLightBeat(beat: DemaraBeat): boolean {
  const p = beat.props ?? {};
  const comp = typeof p.component === "string" ? p.component : "";
  if (comp === "DocumentReveal4Stage" || comp === "AnatomyPlateCard" || comp === "FlatGeoMap2D") {
    return true;
  }
  if (comp === "SurgicalLedger1px" || comp === "EditorialLedgerTable") {
    return p.tone !== "steel";
  }
  if (comp === "BareStamp") {
    return p.tone === "dark";
  }
  return false;
}

const PortholeBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: STEEL_LAMP.slateMid,
      backgroundImage: `radial-gradient(circle at 50% 50%, #171410 0%, #171410 5%, ${STEEL_LAMP.brassLamp} 6%, ${STEEL_LAMP.brassDeep} 8%, ${STEEL_LAMP.hullShadow} 11%, ${STEEL_LAMP.slateMid} 42%)`,
    }}
  />
);

const DemaraBeatView: React.FC<{ beat: DemaraBeat; idx: number }> = ({ beat, idx }) => {
  const localFrame = useCurrentFrame();
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const p = beat.props ?? {};
  const comp = typeof p.component === "string" ? p.component : "";

  const endFlare = p.endFlareBlackReset === true || p.flareBlackReset === true;
  // Fire 4f amber flare smear (0..3) -> 22f pure #000 black reset (4..25) at START of b011!
  const inReset = endFlare && localFrame < 26;
  const inPureBlack = endFlare && localFrame >= 4 && localFrame < 26;

  const cornerBadge = typeof p.cornerBadge === "string" ? p.cornerBadge : undefined;
  const lightSurface = isLightBeat(beat);

  const aliasObj =
    p.aliasBadge && typeof p.aliasBadge === "object"
      ? (p.aliasBadge as { label?: string; tag?: string; alreadyPinned?: boolean })
      : null;

  const showStampOverlay =
    comp !== "BareStamp" && typeof p.stamp === "string" && p.stamp.length > 0 && !inReset;

  const hasEndCredits =
    p.endCredits === true || beat.endCredits === true || beat.kind === "end_credits";

  let body: React.ReactNode = null;

  if (comp === "CayugaDiorama3D" || beat.kind === "cayuga_3d") {
    body = (
      <CayugaDiorama3D
        preset={asPreset(p.preset)}
        localFrame={localFrame}
        durationFrames={durationFrames}
        launchOut={p.launchOut === true}
        opticalBlurPx={typeof p.opticalBlurPx === "number" ? p.opticalBlurPx : 0}
        lampIntensity={typeof p.lampIntensity === "number" ? p.lampIntensity : 1}
        variantSeed={idx}
      />
    );
  } else if (comp === "FlowClipShot" || beat.kind === "flow_video" || beat.kind === "real_video") {
    const src =
      typeof p.src === "string" ? p.src : (beat.assetPath ?? "").replace(/^public\//i, "");
    const rawGrade =
      typeof p.filterGrade === "string"
        ? p.filterGrade
        : src.includes("v2_kor_")
          ? "brightness(1.02) contrast(1.08) saturate(0.18)"
          : src.includes("v2_med_") || src.includes("v2_doc_") || src.includes("v2_tel_") || src.includes("v2_pri_") || src.includes("arch_vid_op_") || src.includes("arch_vid_press_")
            ? "brightness(1.06) contrast(1.06) saturate(0.20)"
            : src.includes("v2_nav_") || src.includes("arch_vid_navy_")
              ? "brightness(1.05) contrast(1.04) saturate(0.45)"
              : "brightness(1.04) contrast(1.03) saturate(0.95)";
    const finalGrade =
      beat.id === "b008" ? "brightness(1.20) contrast(1.06) saturate(0.95)" : rawGrade;
    const clip = (
      <FlowClipShot
        src={src}
        startSec={typeof p.startSec === "number" ? p.startSec : 0}
        clipDurationSec={typeof p.clipDurationSec === "number" ? p.clipDurationSec : 8.0}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        seed={10 + idx}
        zoomMode={asZoomMode(p.zoomMode)}
        internalStateShifts={beat.internalStateShifts}
        rackFocusIn={p.rackFocusIn === true}
        rackFocusOut={p.rackFocusOut === true}
        verticalFrame={p.verticalFrame === true}
        filterGrade={finalGrade}
      />
    );
    body =
      p.irisPortalIn === true ? (
        <PortholeIrisPortal
          localFrame={localFrame}
          expandFrames={typeof p.irisFrames === "number" ? p.irisFrames : 11}
          outerLayer={<PortholeBackdrop />}
        >
          {clip}
        </PortholeIrisPortal>
      ) : (
        clip
      );
  } else if (comp === "ParallaxPhoto25D" || beat.kind === "live25d" || beat.kind === "end_credits") {
    const src =
      typeof p.src === "string" ? p.src : (beat.assetPath ?? "").replace(/^public\//i, "");
    const redOval =
      p.redOvalTarget && typeof p.redOvalTarget === "object"
        ? (p.redOvalTarget as { cx: number; cy: number; rx: number; ry: number; startFrame?: number })
        : undefined;
    // Prevent tight-headroom archival press photos (e.g. b109 Demara 1957 arrest) from cropping heads!
    const safeContain =
      p.forceContain === true || src.includes("arch_demara_1957_maine");
    body = (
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
        internalStateShifts={beat.internalStateShifts}
        redOvalTarget={redOval}
        rackFocusIn={p.rackFocusIn === true}
        rackFocusOut={p.rackFocusOut === true}
        tintMode={asTintMode(p.tintMode)}
        brightness={typeof p.brightness === "number" ? p.brightness : 1.09}
        contrast={typeof p.contrast === "number" ? p.contrast : 1.03}
        forceContain={safeContain}
      />
    );
  } else if (comp === "DocumentReveal4Stage") {
    body = (
      <DocumentReveal4Stage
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
        internalStateShifts={beat.internalStateShifts}
        initialTiltDeg={typeof p.initialTiltDeg === "number" ? p.initialTiltDeg : -2.2}
      />
    );
  } else if (comp === "EditorialLedgerTable") {
    body = (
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
  } else if (comp === "AnatomyPlateCard") {
    const src =
      typeof p.src === "string" ? p.src : (beat.assetPath ?? "").replace(/^public\//i, "");
    const callout =
      p.callout && typeof p.callout === "object"
        ? (p.callout as { cx: number; cy: number; r: number; label: string })
        : undefined;
    body = (
      <AnatomyPlateCard
        src={src}
        plateTitle={typeof p.plateTitle === "string" ? p.plateTitle : ""}
        plateSub={typeof p.plateSub === "string" ? p.plateSub : undefined}
        callout={callout}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        internalStateShifts={beat.internalStateShifts}
      />
    );
  } else if (comp === "ShipCrossSection1px") {
    const active =
      p.activeRoom === "captain" ||
      p.activeRoom === "sickbay" ||
      p.activeRoom === "bunk" ||
      p.activeRoom === "table" ||
      p.activeRoom === "all"
        ? p.activeRoom
        : "all";
    body = (
      <ShipCrossSection1px
        localFrame={localFrame}
        durationFrames={durationFrames}
        activeRoom={active}
        title={typeof p.title === "string" ? p.title : undefined}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
      />
    );
  } else if (comp === "SurgicalLedger1px") {
    body = (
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
  } else if (comp === "FlatGeoMap2D" || beat.kind === "map_geo") {
    const region =
      p.region === "north_america" ||
      p.region === "trans_pacific" ||
      p.region === "korea_west_coast"
        ? p.region
        : "north_america";
    body = (
      <FlatGeoMap2D
        region={region}
        stops={Array.isArray(p.stops) ? (p.stops as GeoStop[]) : []}
        localFrame={localFrame}
        durationFrames={durationFrames}
        title={typeof p.title === "string" ? p.title : undefined}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        autoCamera={p.autoCamera !== false}
      />
    );
  } else if (comp === "DemaraChapterTitle" || beat.kind === "chapter_title") {
    body = (
      <DemaraChapterTitle
        kicker={typeof p.kicker === "string" ? p.kicker : undefined}
        title={typeof p.title === "string" ? p.title : beat.id}
        sub={typeof p.sub === "string" ? p.sub : undefined}
        localFrame={localFrame}
        durationFrames={durationFrames}
      />
    );
  } else {
    // BareStamp (either kind==="bare_stamp" or press_card with component==="BareStamp")
    const tone: "light" | "dark" = p.tone === "dark" ? "dark" : "light";
    body = (
      <AbsoluteFill
        style={{
          backgroundColor: tone === "dark" ? STEEL_LAMP.warmPaper : STEEL_LAMP.slateBase,
          backgroundImage:
            tone === "dark"
              ? `radial-gradient(ellipse 80% 70% at 50% 48%, ${STEEL_LAMP.warmPaperLight} 0%, ${STEEL_LAMP.warmPaper} 100%)`
              : `radial-gradient(ellipse 75% 65% at 50% 48%, #2E3F50 0%, ${STEEL_LAMP.slateBase} 72%, ${STEEL_LAMP.voidBg} 100%)`,
        }}
      >
        <BareStamp
          text={typeof p.text === "string" ? p.text : ""}
          sub={typeof p.sub === "string" ? p.sub : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
          position={asStampPos(p.position ?? "center")}
          tone={tone}
          accentColor={typeof p.accentColor === "string" ? p.accentColor : STEEL_LAMP.brassLamp}
          asQuote={p.asQuote === true}
          enterFrame={endFlare ? 26 : 4}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: STEEL_LAMP.slateBase, overflow: "hidden" }}>
      {body}

      {showStampOverlay && (
        <BareStamp
          text={p.stamp as string}
          sub={typeof p.stampSub === "string" ? p.stampSub : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
          position={asStampPos(p.stampPos)}
          tone={lightSurface ? "dark" : "light"}
          enterFrame={endFlare ? 26 : 4}
        />
      )}

      {aliasObj && typeof aliasObj.label === "string" && !inReset && (
        <SkewedAliasBadge
          label={aliasObj.label}
          tag={aliasObj.tag}
          localFrame={localFrame}
          alreadyPinned={aliasObj.alreadyPinned === true}
          position="bottom-left"
        />
      )}

      {hasEndCredits && (
        <EndCreditsRoll
          localFrame={localFrame}
          durationFrames={durationFrames}
          credits={Array.isArray(p.credits) ? (p.credits as CreditEntry[]) : undefined}
        />
      )}

      {/* Global mid-key 35mm film grain + gentle <=0.30 vignette + honest corner badge */}
      <DemaraUnifier
        grainOpacity={0.032}
        vignetteStrength={lightSurface ? 0.14 : 0.26}
        dustCount={lightSurface ? 0 : 10}
        gradeStrength={lightSurface ? 0.08 : 0.34}
        cornerBadge={inReset ? undefined : cornerBadge}
        cornerBadgeTone={lightSurface ? "light" : "dark"}
        suspended={inPureBlack}
      />

      {inReset && <FlareBlackReset localFrame={localFrame} />}
    </AbsoluteFill>
  );
};

/**
 * DemaraDoc — Video #2: "The Fake Surgeon Who Saved 16 Men"
 * 1920x960 (2.00:1 Univisium) @ 25 fps CFR · 12,388 frames (495.52 s).
 *
 * Contiguous locked beats from `public/demara/fern_beatsheet.json`, single
 * Audio v5 master (`public/demara/mix.wav`, I -15.2 LUFS, LRA 4.7 LU, TP -3.1 dBTP WAV / -2.8 dBTP AAC 320k).
 */
export const DemaraDoc: React.FC<DemaraDocProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  // Smooth subtle 18-frame tail fade matching `mix.wav` ending
  const endFade = clamp01((frame - (DEMARA_TOTAL_FRAMES - 18)) / 18);

  return (
    <AbsoluteFill
      style={{ backgroundColor: STEEL_LAMP.slateBase, overflow: "hidden" }}
      data-total-frames={DEMARA_TOTAL_FRAMES}
    >
      {withAudio !== false && <Audio src={staticFile("demara/mix.wav")} />}

      {DEMARA_BEATS.map((beat, idx) => (
        <Sequence
          key={beat.id}
          from={beat.startFrame}
          durationInFrames={Math.max(1, beat.endFrame - beat.startFrame)}
          layout="none"
        >
          <DemaraBeatView beat={beat} idx={idx} />
        </Sequence>
      ))}

      {endFade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: STEEL_LAMP.voidDeep,
            opacity: endFade,
            pointerEvents: "none",
            zIndex: 80,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
