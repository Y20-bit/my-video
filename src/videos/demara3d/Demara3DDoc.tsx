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
import { DEMARA_BEATS, DEMARA_FPS, DEMARA_HEIGHT, DEMARA_TOTAL_FRAMES, DEMARA_WIDTH, type DemaraBeat } from "../demara/beats";
import { DemaraUnifier } from "../demara/DemaraUnifier";
import { AnatomyPlateCard, EditorialLedgerTable, type LedgerRow } from "../demara/EditorialDossier";
import {
  BareStamp,
  DemaraChapterTitle,
  DocumentReveal4Stage,
  EndCreditsRoll,
  FlareBlackReset,
  FlatGeoMap2D,
  SkewedAliasBadge,
  SurgicalLedger1px,
  type CreditEntry,
  type GeoStop,
} from "../demara/FernRecipes";
import { STEEL_LAMP, clamp01 } from "../demara/theme";
import { ArchiveDeskWorld } from "./worlds/ArchiveDeskWorld";
import { CayugaDeckWorld } from "./worlds/CayugaDeckWorld";
import { HuntsvillePrisonWorld } from "./worlds/HuntsvillePrisonWorld";
import { RecruitingDeskWorld } from "./worlds/RecruitingDeskWorld";
import { SickbayORWorld } from "./worlds/SickbayORWorld";
import { SurgeonCabinWorld } from "./worlds/SurgeonCabinWorld";

export { DEMARA_FPS as DEMARA3D_FPS, DEMARA_HEIGHT as DEMARA3D_HEIGHT, DEMARA_TOTAL_FRAMES as DEMARA3D_TOTAL_FRAMES, DEMARA_WIDTH as DEMARA3D_WIDTH };

const EDITORIAL_KINDS = new Set([
  "map_geo",
  "press_card",
  "anatomy_plate",
  "chapter_title",
  "surgical_ledger",
  "fact_ledger",
]);

interface CabinTexBundle {
  left: THREE.Texture;
  right: THREE.Texture;
  clock: THREE.Texture;
  demara: THREE.Texture;
}

type StampPos = "center" | "top-left" | "top-right" | "bottom-right" | "bottom-left";
function asStampPos(raw: unknown): StampPos {
  if (raw === "center" || raw === "top-left" || raw === "top-right" || raw === "bottom-left" || raw === "bottom-right") {
    return raw;
  }
  return "bottom-left";
}

function getWorldVariant(beatIdx: number): number {
  // Count occurrences of this exact worldSetId prior to beatIdx so every shot cycles camera angles cleanly
  const wid = DEMARA_BEATS[beatIdx]?.worldSetId;
  let n = 0;
  for (let i = 0; i < beatIdx; i++) {
    if (DEMARA_BEATS[i].worldSetId === wid) n++;
  }
  return n;
}

function renderEditorialBeat(beat: DemaraBeat, localFrame: number, durationFrames: number): React.ReactNode {
  const p = beat.props ?? {};
  if (beat.kind === "anatomy_plate") {
    const src = typeof p.src === "string" ? p.src : (beat.assetPath ?? "").replace(/^public\//i, "");
    const callout = p.callout && typeof p.callout === "object" ? (p.callout as { cx: number; cy: number; r: number; label: string }) : undefined;
    return (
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
  }
  if (beat.kind === "map_geo") {
    const region =
      p.region === "north_america" || p.region === "trans_pacific" || p.region === "korea_west_coast"
        ? p.region
        : "north_america";
    return (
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
  }
  if (beat.kind === "press_card") {
    return (
      <DocumentReveal4Stage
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
        internalStateShifts={beat.internalStateShifts}
        initialTiltDeg={typeof p.initialTiltDeg === "number" ? p.initialTiltDeg : -2.2}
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
    <DemaraChapterTitle
      kicker={typeof p.kicker === "string" ? p.kicker : undefined}
      title={typeof p.title === "string" ? p.title : beat.id}
      sub={typeof p.sub === "string" ? p.sub : undefined}
      localFrame={localFrame}
      durationFrames={durationFrames}
    />
  );
}

export interface Demara3DDocProps {
  withAudio?: boolean;
}

/**
 * Demara3D — Full 8:15 Documentary ("The Fake Surgeon Who Saved 16 Men")
 * ~83% persistent cinema-grade 1024px-PBR Three.js 3D worlds + ~17% real Natural Earth maps,
 * medical engravings, press dossiers, and ledger tables. Unified Steel & Brass palette.
 * 1920x960 (2.00:1 Univisium) @ 25 fps CFR · 12,388 frames · Audio v5.
 */
export const Demara3DDoc: React.FC<Demara3DDocProps> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const [cabinTex, setCabinTex] = useState<CabinTexBundle | null>(null);
  const [handle] = useState(() => delayRender("demara3d-cabin-tex"));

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
    ])
      .then(([left, right, clock, demara]) => {
        if (!alive) {
          left.dispose();
          right.dispose();
          clock.dispose();
          demara.dispose();
          return;
        }
        setCabinTex({ left, right, clock, demara });
        continueRender(handle);
      })
      .catch((err) => {
        if (alive) cancelRender(err);
      });
    return () => {
      alive = false;
    };
  }, [handle]);

  // Locate exact active beat cleanly (deterministic single mount!)
  let beatIdx = DEMARA_BEATS.findIndex((b) => frame >= b.startFrame && frame < b.endFrame);
  if (beatIdx < 0) beatIdx = DEMARA_BEATS.length - 1;
  const beat = DEMARA_BEATS[beatIdx];
  const localFrame = Math.max(0, frame - beat.startFrame);
  const durationFrames = Math.max(1, beat.endFrame - beat.startFrame);
  const globalSec = frame / Math.max(1, fps);
  const p = beat.props ?? {};

  const isEditorial = EDITORIAL_KINDS.has(beat.kind);
  const isLight =
    beat.kind === "anatomy_plate" ||
    beat.kind === "map_geo" ||
    beat.kind === "press_card" ||
    ((beat.kind === "surgical_ledger" || beat.kind === "fact_ledger") && p.tone !== "steel");

  const endFlare = p.endFlareBlackReset === true || p.flareBlackReset === true;
  const inReset = endFlare && localFrame < 26;
  const inPureBlack = endFlare && localFrame >= 4 && localFrame < 26;

  // Give cabin close-up its signature hero look on opening surgeon cabin beats
  const worldId = beat.worldSetId;
  const variantIdx = getWorldVariant(beatIdx);
  const isOutro = beatIdx >= DEMARA_BEATS.length - 3;
  const hasEndCredits = p.endCredits === true || beat.endCredits === true || isOutro;

  const showStamp = typeof p.stamp === "string" && p.stamp.length > 0 && !inReset && !isEditorial;
  const aliasObj =
    p.aliasBadge && typeof p.aliasBadge === "object"
      ? (p.aliasBadge as { label?: string; tag?: string; alreadyPinned?: boolean })
      : null;

  const endFade = clamp01((frame - (DEMARA_TOTAL_FRAMES - 18)) / 18);

  const worldNode = (() => {
    if (isEditorial || !cabinTex) return null;
    const wp = { localFrame, durationFrames, globalSec, variantIdx, isOutro };
    if (worldId === "set_surgeon_cabin") {
      return (
        <SurgeonCabinWorld
          {...wp}
          pageLeft={cabinTex.left}
          pageRight={cabinTex.right}
          clockFace={cabinTex.clock}
        />
      );
    }
    if (worldId === "set_sickbay_or") return <SickbayORWorld {...wp} />;
    if (worldId === "set_recruiting_desk") return <RecruitingDeskWorld {...wp} />;
    if (worldId === "set_archive_desk") return <ArchiveDeskWorld {...wp} demaraPhoto={cabinTex.demara} />;
    if (worldId === "set_huntsville_prison") return <HuntsvillePrisonWorld {...wp} demaraPhoto={cabinTex.demara} />;
    return <CayugaDeckWorld {...wp} />;
  })();

  // Clean subtle transition micro-dip (2f fade) only on world-to-world shifts
  const prevWorld = beatIdx > 0 ? DEMARA_BEATS[beatIdx - 1].worldSetId : worldId;
  const cutDip = beatIdx > 0 && prevWorld !== worldId && !isEditorial && localFrame < 2 ? 0.35 * (1 - localFrame / 2) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c131b", overflow: "hidden" }} data-total-frames={DEMARA_TOTAL_FRAMES}>
      {withAudio !== false && <Audio src={staticFile("demara/mix.wav")} />}

      {isEditorial ? (
        renderEditorialBeat(beat, localFrame, durationFrames)
      ) : (
        cabinTex && (
          <ThreeCanvas
            key={worldId}
            width={width}
            height={height}
            shadows="soft"
            gl={{
              preserveDrawingBuffer: true,
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 0.96,
              outputColorSpace: THREE.SRGBColorSpace,
            }}
            camera={{ fov: worldId === "set_cayuga_deck" ? 42 : 36, near: 0.08, far: 85 }}
          >
            {worldNode}
          </ThreeCanvas>
        )
      )}

      {showStamp && (
        <BareStamp
          text={p.stamp as string}
          sub={typeof p.stampSub === "string" ? p.stampSub : undefined}
          localFrame={localFrame}
          durationFrames={durationFrames}
          position={asStampPos(p.stampPos)}
          tone="light"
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

      <DemaraUnifier
        grainOpacity={0.036}
        vignetteStrength={isLight ? 0.14 : 0.32}
        dustCount={0}
        gradeStrength={isLight ? 0.06 : 0.16}
        cornerBadge={inReset || hasEndCredits ? undefined : isEditorial ? (typeof p.cornerBadge === "string" ? p.cornerBadge : undefined) : "3D reconstruction"}
        cornerBadgeTone={isLight ? "light" : "dark"}
        suspended={inPureBlack}
      />

      {cutDip > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: "#04080d", opacity: cutDip, pointerEvents: "none" }} />
      )}

      {inReset && <FlareBlackReset localFrame={localFrame} />}

      {endFade > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: STEEL_LAMP.voidDeep, opacity: endFade, pointerEvents: "none", zIndex: 80 }} />
      )}
    </AbsoluteFill>
  );
};
