import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  ChartMotion2D,
  EditorialPaperScene,
  MapFlyover2D,
  Metaphor2DScene,
} from "../components";
import type { Ai2027Beat } from "../timeline";

export const renderAct2Beat = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  switch (beat.id) {
    case "a2_01_chatbox_wall_gone":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/typing_keyboard.mp4" },
            { type: "image", src: "ai2027/img/hackathon_devs.jpg" },
          ]}
        />
      );

    case "a2_02_takes_mouse_apps":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="cursor-workspace"
          kicker=""
          headline=""
          backdropVideoSrc="ai2027/video/flow_a1_04_digital_worker.mp4"
          secondaryVideoSrc="ai2027/video/fast_typing.mp4"
        />
      );

    case "a2_03_30min_to_2min":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker=""
          headline="30 MIN → 2 MIN"
          headlineVariant="hero-center"
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/developer_workspace.mp4" },
            { type: "video", src: "ai2027/video/office_collab_india.mp4" },
          ]}
        />
      );

    case "a2_04_robot_piano":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/robotic_arm.mp4" },
            { type: "video", src: "ai2027/video/piano_keys.mp4" },
          ]}
        />
      );

    case "a2_05_piano_mastery":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="piano-roll"
          phaseHint="mid"
          kicker="20 MINUTES OF AUTONOMOUS PRACTICE"
          headline="12 MISSED NOTES → ZERO MISTAKES"
          subtitle="Now pause and do the basic math on white-collar screen work."
          backdropVideoSrc="ai2027/video/piano_keys.mp4"
          secondaryVideoSrc="ai2027/video/robot_lab_baxter.mp4"
        />
      );

    case "a2_05b_sb_robot_piano":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isSoundbite
          soundbiteSpeaker={beat.soundbite?.speaker ?? "Dexterous Robotic Hand Piano Demo"}
          soundbiteSource={beat.soundbite?.sourceLabel ?? "ROBOTICS LAB DEMO · ORIGINAL AUDIO"}
          cuts={[
            {
              type: "video",
              src: beat.soundbite?.videoSrc ?? "ai2027/video/sb_03_robot_piano.mp4",
            },
          ]}
        />
      );

    case "a2_06_basic_math":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="desk-math"
          kicker="THE BRUTAL ARITHMETIC"
          headline="1 PERSON = 10 PEOPLE'S OUTPUT"
          subtitle="What happens to the other nine desks moving information between apps?"
        />
      );

    case "a2_07_stanford_adp":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/us_map_relief.jpg"
          kicker="AUGUST 2026 · EMPIRICAL EVIDENCE"
          headline="STANFORD × ADP PAYROLL STUDY"
          subtitle="Erik Brynjolfsson's Digital Economy Lab tracks millions of real American paychecks."
          accentColor={COLORS.tungstenBright}
          statBadge={{ label: "SAMPLE", value: "MILLIONS OF WORKERS" }}
          stops={[
            {
              id: "stanford",
              label: "STANFORD, CA",
              sublabel: "DIGITAL ECONOMY LAB",
              lat: 37.43,
              lon: -122.17,
              zoom: 2.85,
              color: COLORS.tungstenBright,
              photoSrc: "ai2027/img/stanford_hoover.jpg",
            },
            {
              id: "adp",
              label: "ROSELAND, NJ · ADP",
              sublabel: "NATIONAL PAYROLL DATA",
              lat: 40.82,
              lon: -74.29,
              zoom: 2.75,
              color: COLORS.crimsonInk,
              photoSrc: "ai2027/img/ny_fed.jpg",
            },
          ]}
        />
      );

    case "a2_08_30s_40s_steady":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="STANFORD DIGITAL ECONOMY LAB"
          editionTag="AUG 2026 · ADP PAYROLL"
          headline="NO HEADLINE MASS-FIRING WAVE YET"
          quoteBody="Across the broader US economy, experienced workers in their 30s and 40s"
          highlightText="stayed mostly steady — and some fields even grew"
          circleWord="AT FIRST"
          citation="Brynjolfsson et al., Stanford / ADP (Aug 2026)"
          portraitSrc="ai2027/img/erik_brynjolfsson.jpg"
          portraitName="Erik Brynjolfsson"
          portraitRole="Director, Stanford Digital Economy Lab"
        />
      );

    case "a2_09_22_25_exposed":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="AGES 22–25"
          headline="ENTRY-LEVEL"
          highlightPhrase="EXPOSED"
          headlineVariant="hero-center"
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/hackathon_devs.jpg" },
            { type: "video", src: "ai2027/video/fast_typing.mp4" },
            { type: "image", src: "ai2027/img/silicon_valley_aerial.jpg" },
          ]}
        />
      );

    case "a2_10_19pct_drop":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="adp-divergence"
          kicker="ADP REAL PAYROLL DATA"
          title="19% EMPLOYMENT DROP · AGES 22–25"
          backdropImageSrc="ai2027/img/dark_grid_bg.jpg"
        />
      );

    case "a2_11_stopped_hiring":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="HIRING FREEZE"
          headlineVariant="hero-center"
          accentColor={COLORS.amberWarn}
          cuts={[
            { type: "image", src: "ai2027/img/office_desk_modern.jpg" },
            { type: "image", src: "ai2027/img/office_collab_work.jpg" },
          ]}
        />
      );

    case "a2_12_nyfed_counter":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="FEDERAL RESERVE BANK OF NEW YORK"
          editionTag="BOTH SIDES · JUNE 2026"
          headline="THE NEW YORK FED COUNTER-ARGUMENT"
          quoteBody="Early-career struggle in entry roles may stem in part from"
          highlightText="harder junior training under"
          circleWord="REMOTE"
          quoteAfter="work — not a total collapse yet."
          citation="Federal Reserve Bank of New York Report (June 2026)"
          cutawayImageSrc="ai2027/img/ny_fed.jpg"
          cutawayCaption="NY FED · JUNE 2026 COUNTER-CASE"
          stamp={{ text: "REMOTE FACTOR", variant: "amber" }}
          deskTheme="dark"
        />
      );

    case "a2_13_yale_adjusting":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/us_northeast_map.jpg"
          kicker="CROSS-CHECKING THE DATA"
          headline="YALE BUDGET LAB & REMOTE-WORK ADJUSTMENTS"
          subtitle="Even after adjusting for remote work, Stanford's 19% gap refused to disappear."
          accentColor={COLORS.crimsonInk}
          stops={[
            {
              id: "nyfed",
              label: "NEW YORK FED",
              sublabel: "NO TOTAL COLLAPSE YET",
              lat: 40.71,
              lon: -74.01,
              zoom: 2.85,
              color: COLORS.cyanTrace,
              photoSrc: "ai2027/img/ny_fed.jpg",
              labelOffset: { dx: -275, dy: 28 },
            },
            {
              id: "yale",
              label: "YALE BUDGET LAB",
              sublabel: "GAP PERSISTS AFTER CONTROLS",
              lat: 41.31,
              lon: -72.92,
              zoom: 2.85,
              color: COLORS.crimsonInk,
              photoSrc: "ai2027/img/yale_campus.jpg",
              labelOffset: { dx: 24, dy: -76 },
            },
          ]}
        />
      );

    case "a2_14_textbook_rungs":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/stanford_lecture_hall.mp4" },
            { type: "image", src: "ai2027/img/code_monitor_screen.jpg" },
            { type: "video", src: "ai2027/video/typing_keyboard.mp4" },
          ]}
        />
      );

    case "a2_15_canary_setup_pond":
    default:
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="ECONOMIST WARNING · 2026"
          editionTag="EARLY SIGNAL"
          headline="THE CANARY IN THE COAL MINE"
          quoteBody="That 19% gap opened while AI was still moving slowly. To understand why 2027 looks completely different,"
          highlightText="you need to picture a single pond"
          citation="Stanford Digital Economy Lab · Transition to Exponential Curve"
          portraitSrc="ai2027/img/erik_brynjolfsson.jpg"
          portraitName="Early Warning Signal"
          portraitRole="19% Drop Before Exponential Takeoff"
          cutawayImageSrc="ai2027/img/natural_lily_pond_photo.jpg"
          cutawayCaption="NEXT: THE LILY POND PARADOX"
          stamp={{ text: "CANARY IN THE COAL MINE", variant: "amber" }}
        />
      );
  }
};
