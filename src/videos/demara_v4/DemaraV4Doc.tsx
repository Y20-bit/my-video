import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DEMARA_V4_BEATS,
  DEMARA_V4_FPS,
  DEMARA_V4_HEIGHT,
  DEMARA_V4_TOTAL_FRAMES,
  DEMARA_V4_WIDTH,
  type DemaraV4Beat,
} from "./beatsV4Data";
import { CinemaColorGradeOverlay, CinemaMotionBlurOverlay } from "../demara3d/realismStack";
import { FlowClipShot, type InternalStateShift } from "../demara/FlowClipShot";
import { EditorialLedgerTable, type LedgerRow } from "../demara/EditorialDossier";
import { SurgicalLedger1px } from "../demara/FernRecipes";
import { STEEL_LAMP, clamp01, cleanStaticPath } from "../demara/theme";
import {
  AnatomyPlateCardV4,
  BareStampV4,
  DemaraChapterTitleV4,
  DocumentReveal4StageV4,
  EndCreditsRollV4,
  FlareBlackReset,
  FlatGeoMap2DV4,
  PortholeIrisPortal,
  RackFocusOverlay,
  SkewedAliasBadge,
  SourceBadgeV4,
  type CreditEntry,
  type GeoStop,
} from "./DemaraV4Recipes";
import {
  IdentityChain1px,
  ShipCrossSection1px,
  WartimeTriageTimeline1px,
} from "./Diagrams1pxV4";
import { CayugaDeckWorldV4 } from "./worlds/CayugaDeckWorldV4";
import { SurgeonCabinWorldV4 } from "./worlds/SurgeonCabinWorldV4";
import { SickbayORWorldV4 } from "./worlds/SickbayORWorldV4";
import { RecruitingDeskWorldV4 } from "./worlds/RecruitingDeskWorldV4";
import { ArchiveDeskWorldV4 } from "./worlds/ArchiveDeskWorldV4";
import { HuntsvillePrisonWorldV4 } from "./worlds/HuntsvillePrisonWorldV4";

export { DEMARA_V4_FPS, DEMARA_V4_HEIGHT, DEMARA_V4_TOTAL_FRAMES, DEMARA_V4_WIDTH };

interface TexBundleV4 {
  left: THREE.Texture;
  right: THREE.Texture;
  clock: THREE.Texture;
  demara: THREE.Texture;
  wallMap: THREE.Texture;
}

type StampPos = "center" | "top-left" | "top-right" | "bottom-right" | "bottom-left";
function asStampPos(raw: unknown): StampPos {
  if (raw === "center" || raw === "top-left" || raw === "top-right" || raw === "bottom-left" || raw === "bottom-right") {
    return raw;
  }
  return "bottom-left";
}

function getWorldVariantV4(beatIdx: number): number {
  const wid = DEMARA_V4_BEATS[beatIdx]?.worldSetId;
  let n = 0;
  for (let i = 0; i < beatIdx; i++) {
    if (DEMARA_V4_BEATS[i].worldSetId === wid && DEMARA_V4_BEATS[i].kind === "demara_3d_v4") n++;
  }
  return n;
}

function renderNon3DBeat(beat: DemaraV4Beat, localFrame: number, durationFrames: number): React.ReactNode {
  const p = beat.props ?? {};

  if (beat.kind === "flow_video" || beat.kind === "real_video") {
    const src = typeof p.src === "string" ? p.src : cleanStaticPath(beat.assetPath ?? "");
    const zoomMode =
      p.zoomMode === "pull_out" || p.zoomMode === "drift_left" || p.zoomMode === "drift_right" || p.zoomMode === "steady"
        ? p.zoomMode
        : "push_in";
    return (
      <FlowClipShot
        src={src}
        startSec={typeof p.startSec === "number" ? p.startSec : 0}
        clipDurationSec={typeof p.clipDurationSec === "number" ? p.clipDurationSec : 8.0}
        localFrame={localFrame}
        durationFrames={durationFrames}
        beatStartSec={beat.startSec}
        seed={beat.startFrame + 3}
        zoomMode={zoomMode}
        internalStateShifts={beat.internalStateShifts as InternalStateShift[] | undefined}
        verticalFrame={p.verticalFrame === true}
        filterGrade="brightness(1.06) contrast(1.04) saturate(0.95)"
      />
    );
  }

  if (beat.kind === "diagram_1px") {
    const comp = typeof p.component === "string" ? p.component : "IdentityChain1px";
    if (comp === "ShipCrossSection1px") {
      const ar =
        p.activeRoom === "captain" || p.activeRoom === "sickbay" || p.activeRoom === "bunk" || p.activeRoom === "table"
          ? p.activeRoom
          : "all";
      return (
        <ShipCrossSection1px
          localFrame={localFrame}
          durationFrames={durationFrames}
          activeRoom={ar}
          title={typeof p.title === "string" ? p.title : undefined}
          footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        />
      );
    }
    if (comp === "WartimeTriageTimeline1px") {
      return (
        <WartimeTriageTimeline1px
          localFrame={localFrame}
          durationFrames={durationFrames}
          phase={typeof p.phase === "string" ? p.phase : "wave"}
          title={typeof p.title === "string" ? p.title : undefined}
          footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        />
      );
    }
    const hl =
      p.highlight === "demara" || p.highlight === "french" || p.highlight === "payne" || p.highlight === "cyr" || p.highlight === "jones" || p.highlight === "all"
        ? p.highlight
        : "cyr";
    return (
      <IdentityChain1px
        localFrame={localFrame}
        durationFrames={durationFrames}
        step={typeof p.step === "number" ? p.step : 4}
        highlight={hl}
        title={typeof p.title === "string" ? p.title : undefined}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
      />
    );
  }

  if (beat.kind === "map_geo") {
    const region =
      p.region === "north_america" || p.region === "trans_pacific" || p.region === "korea_west_coast"
        ? p.region
        : "north_america";
    return (
      <FlatGeoMap2DV4
        region={region}
        stops={Array.isArray(p.stops) ? (p.stops as GeoStop[]) : []}
        localFrame={localFrame}
        durationFrames={durationFrames}
        title={typeof p.title === "string" ? p.title : undefined}
        footnote={typeof p.footnote === "string" ? p.footnote : undefined}
        autoCamera={p.autoCamera !== false}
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
        highlights={Array.isArray(p.highlights) ? (p.highlights as Array<{ text: string; lineIdx: number; atSec?: number }>) : []}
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

export interface DemaraV4DocProps {
  withAudio?: boolean;
}

/**
 * DemaraV4 — Fern-v2-Calibrated Hybrid Remake ("The Fake Surgeon Who Saved 16 Men")
 * 1920x960 (2.00:1 Univisium) @ 25 fps CFR · 12,533 frames (501.32 s) · Audio v6.
 * Hybrid 5-engine mix: ~37% 12-point-realism 3D · ~24% unique archival/Flow MP4 ·
 *   ~17% 1px obsidian diagrams · ~7% Natural Earth 50m maps · ~11% press/plates/ledgers.
 */
export const DemaraV4Doc: React.FC<DemaraV4DocProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const [tex, setTex] = useState<TexBundleV4 | null>(null);
  const [handle] = useState(() => delayRender("demara-v4-tex"));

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
      load("demara/cabin3d/textbook_left.png"),
      load("demara/cabin3d/textbook_right.png"),
      load("demara/cabin3d/clock_face.png"),
      load("demara/archival/arch_demara_1951_navy.jpg"),
      load("demara/maps/map_korea_west_coast.jpg"),
    ])
      .then(([left, right, clock, demara, wallMap]) => {
        if (!alive) {
          left.dispose(); right.dispose(); clock.dispose(); demara.dispose(); wallMap.dispose();
          return;
        }
        setTex({ left, right, clock, demara, wallMap });
        continueRender(handle);
      })
      .catch((err) => {
        if (alive) cancelRender(err);
      });
    return () => {
      alive = false;
    };
  }, [handle]);

  let beatIdx = DEMARA_V4_BEATS.findIndex((b) => frame >= b.startFrame && frame < b.endFrame);
  if (beatIdx < 0) beatIdx = DEMARA_V4_BEATS.length - 1;
  const beat = DEMARA_V4_BEATS[beatIdx];
  const localFrame = Math.max(0, frame - beat.startFrame);
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const globalSec = frame / Math.max(1, fps);
  const p = beat.props ?? {};

  const is3D = beat.kind === "demara_3d_v4" || beat.kind === "end_credits";
  const isOutro = beat.kind === "end_credits" || p.isOutro === true;
  const hasEndCredits = beat.endCredits === true || p.endCredits === true;
  const isLight =
    beat.kind === "anatomy_plate" ||
    beat.kind === "map_geo" ||
    beat.kind === "press_card" ||
    ((beat.kind === "surgical_ledger" || beat.kind === "fact_ledger") && p.tone !== "steel");

  // FlareBlackReset cleanly at end of Cold Open (b013) -> Act 1!
  const endFlare = p.endFlareBlackReset === true;
  const resetStart = durationFrames - 26;
  const inEndFlare = endFlare && localFrame >= resetStart;
  const inPureBlack = inEndFlare && localFrame >= resetStart + 4;

  const worldId = beat.worldSetId ?? "set_cayuga_deck";
  const variantIdx = getWorldVariantV4(beatIdx);

  // Subtle deterministic directional motion-blur trigger on quick whip-settle openings
  const blurVel = is3D && !isOutro && localFrame < Math.min(8, durationFrames * 0.25) ? 105 : 0;

  const worldNode = (() => {
    if (!is3D || !tex) return null;
    const wp = { localFrame, durationFrames, globalSec, variantIdx, isOutro };
    if (worldId === "set_surgeon_cabin") {
      return <SurgeonCabinWorldV4 {...wp} pageLeft={tex.left} pageRight={tex.right} clockFace={tex.clock} />;
    }
    if (worldId === "set_sickbay_or") return <SickbayORWorldV4 {...wp} />;
    if (worldId === "set_recruiting_desk") return <RecruitingDeskWorldV4 {...wp} />;
    if (worldId === "set_archive_desk") return <ArchiveDeskWorldV4 {...wp} demaraPhoto={tex.demara} wallMap={tex.wallMap} />;
    if (worldId === "set_huntsville_prison") return <HuntsvillePrisonWorldV4 {...wp} demaraPhoto={tex.demara} />;
    return <CayugaDeckWorldV4 {...wp} />;
  })();

  const mainVisual = is3D ? (
    tex ? (
      <ThreeCanvas
        key={`${worldId}_${isOutro ? "outro" : "body"}`}
        width={width}
        height={height}
        shadows="soft"
        gl={{
          preserveDrawingBuffer: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.24,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: worldId === "set_cayuga_deck" ? 42 : 38, near: 0.08, far: 160 }}
      >
        {worldNode}
      </ThreeCanvas>
    ) : null
  ) : (
    renderNon3DBeat(beat, localFrame, durationFrames)
  );

  // Wire Fern 11f Porthole Iris Portal transition cleanly when flagged!
  const irisIn = p.irisPortalIn === true;
  const wrappedVisual = irisIn ? (
    <PortholeIrisPortal localFrame={localFrame} expandFrames={typeof p.irisFrames === "number" ? p.irisFrames : 11}>
      {mainVisual}
    </PortholeIrisPortal>
  ) : (
    mainVisual
  );

  const aliasObj =
    p.aliasBadge && typeof p.aliasBadge === "object"
      ? (p.aliasBadge as { label?: string; tag?: string; alreadyPinned?: boolean })
      : null;

  const showStamp =
    typeof p.stamp === "string" &&
    p.stamp.length > 0 &&
    !hasEndCredits &&
    !inEndFlare &&
    !(aliasObj && typeof aliasObj.label === "string") &&
    beat.kind !== "anatomy_plate" &&
    beat.kind !== "map_geo" &&
    beat.kind !== "press_card" &&
    beat.kind !== "diagram_1px" &&
    beat.kind !== "chapter_title";

  const badgeLabel =
    hasEndCredits || inEndFlare || beat.kind === "chapter_title" || beat.kind === "diagram_1px"
      ? undefined
      : is3D
        ? "3D reconstruction"
        : typeof p.cornerBadge === "string"
          ? p.cornerBadge
          : beat.kind === "flow_video"
            ? "Historical reconstruction"
            : beat.kind === "real_video"
              ? "Representative footage"
              : undefined;

  const endFade = clamp01((frame - (DEMARA_V4_TOTAL_FRAMES - 20)) / 20);

  return (
    <AbsoluteFill style={{ backgroundColor: "#141b24", overflow: "hidden" }} data-total-frames={DEMARA_V4_TOTAL_FRAMES}>
      {withAudio !== false && <Audio src={staticFile("demara_v4/mix.wav")} />}

      {wrappedVisual}

      {is3D && <CinemaMotionBlurOverlay velocityPxPerSec={blurVel} />}

      {p.rackFocusIn === true && <RackFocusOverlay localFrame={localFrame} durationFrames={durationFrames} rackIn />}

      {showStamp && (
        <BareStampV4
          text={p.stamp as string}
          sub={typeof p.stampSub === "string" ? p.stampSub : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
          position={asStampPos(p.stampPos)}
          tone="light"
        />
      )}

      {aliasObj && typeof aliasObj.label === "string" && !hasEndCredits && !inEndFlare && (
        <SkewedAliasBadge
          label={aliasObj.label}
          tag={aliasObj.tag}
          localFrame={localFrame}
          alreadyPinned={aliasObj.alreadyPinned === true}
          position="bottom-left"
        />
      )}

      {hasEndCredits && (
        <EndCreditsRollV4
          localFrame={localFrame}
          durationFrames={durationFrames}
          credits={Array.isArray(p.credits) ? (p.credits as CreditEntry[]) : undefined}
        />
      )}

      {!inPureBlack && (
        <CinemaColorGradeOverlay
          frame={frame}
          vignetteStrength={isLight ? 0.12 : 0.24}
          grainOpacity={0.032}
        />
      )}

      {badgeLabel && <SourceBadgeV4 label={badgeLabel} tone={isLight ? "light" : "dark"} corner="bottom-left" />}

      {inEndFlare && <FlareBlackReset localFrame={localFrame - resetStart} />}

      {endFade > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: STEEL_LAMP.voidDeep, opacity: endFade, pointerEvents: "none", zIndex: 80 }} />
      )}
    </AbsoluteFill>
  );
};
