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
          kicker="EXITING THE CHATBOX"
          headline="THE WALL BETWEEN PROMPT & ACTION"
          highlightPhrase="IS GONE"
          subtitle="You used to type a prompt and still do the actual work yourself."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/typing_keyboard.mp4", tag: "OLD ERA · TEXT ONLY", wash: "dark" },
            { type: "video", src: "ai2027/video/control_room_screens.mp4", tag: "NEW ERA · DIRECT ACTION", wash: "crimson" },
          ]}
          stamp={{ text: "WALL BROKEN", variant: "crimson", appearFrac: 0.52 }}
        />
      );

    case "a2_02_takes_mouse_apps":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="cursor-workspace"
          kicker="AUTONOMOUS SCREEN CONTROL"
          headline="NO MOUSE. NO KEYBOARD. JUST VOICE."
          subtitle="Open a spreadsheet, pull figures from five emails, and watch the cursor fly."
          backdropVideoSrc="ai2027/video/typing_keyboard.mp4"
          secondaryVideoSrc="ai2027/video/fast_typing.mp4"
        />
      );

    case "a2_03_30min_to_2min":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="WORKFLOW COMPRESSION"
          headline="30 MINUTES OF OFFICE WORK"
          highlightPhrase="IN UNDER 2 MINUTES"
          subtitle="Edit a video draft, translate a message, and dispatch to the exact contact autonomously."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/fast_typing.mp4", tag: "MULTI-APP EXECUTION", wash: "teal" },
            { type: "video", src: "ai2027/video/office_workspace.mp4", tag: "15x FASTER", wash: "amber" },
            { type: "image", src: "ai2027/img/programmers_coding.jpg", tag: "CONTINUOUS AUTONOMY", wash: "dark" },
          ]}
          stats={[
            { label: "TRAINED WORKER", value: "30 MIN", appearFrac: 0.15, color: "#94A3B8" },
            { label: "AI AGENT", value: "< 2 MIN", appearFrac: 0.48, color: COLORS.tungstenBright },
          ]}
        />
      );

    case "a2_04_robot_piano":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SPILLING INTO PHYSICAL ROBOTS"
          headline="ROBOTIC HAND ASSIGNED A"
          highlightPhrase="59-NOTE PIANO SONG"
          subtitle="Autonomy is no longer trapped behind glass screens."
          accentColor={COLORS.cyanTrace}
          cuts={[
            { type: "video", src: "ai2027/video/robotic_arm.mp4", tag: "PHYSICAL ACTUATION", wash: "teal" },
            { type: "video", src: "ai2027/video/piano_keys.mp4", tag: "59-NOTE BENCHMARK", wash: "dark" },
            { type: "image", src: "ai2027/img/robot_hand_controller.jpg", tag: "DEXTEROUS HAND", wash: "amber" },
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
          backdropVideoSrc="ai2027/video/office_workspace.mp4"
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
              zoom: 1.85,
              color: COLORS.tungstenBright,
              photoSrc: "ai2027/img/stanford_hoover.jpg",
            },
            {
              id: "adp",
              label: "ROSELAND, NJ · ADP",
              sublabel: "NATIONAL PAYROLL DATA",
              lat: 40.82,
              lon: -74.29,
              zoom: 1.75,
              color: COLORS.crimsonInk,
              photoSrc: "ai2027/img/erik_brynjolfsson.jpg",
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
          cutawayVideoSrc="ai2027/video/office_workspace.mp4"
          cutawayCaption="EXPERIENCED TIER (30s–40s)"
        />
      );

    case "a2_09_22_25_exposed":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ZOOM IN ON AGES 22–25"
          headline="ENTRY-LEVEL ROLES IN"
          highlightPhrase="AI-EXPOSED CAREERS"
          subtitle="Junior software developers, entry analysts, and customer support teams."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/programmers_coding.jpg", tag: "JUNIOR SOFTWARE DEV", wash: "crimson" },
            { type: "video", src: "ai2027/video/fast_typing.mp4", tag: "BASIC ANALYSIS", wash: "dark" },
            { type: "video", src: "ai2027/video/airport_crowd.mp4", tag: "AGES 22–25 COHORT", wash: "crimson" },
          ]}
          stats={[{ label: "AGE COHORT", value: "22 – 25 YRS", appearFrac: 0.25, color: COLORS.crimsonInk }]}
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
          title="19% EMPLOYMENT DROP FOR 22–25 YEAR OLDS"
          subtitle="Widening sharply from a 15% gap just one year earlier vs non-exposed peers."
          backdropImageSrc="ai2027/img/dark_grid_bg.jpg"
          pipImageSrc="ai2027/img/stanford_hoover.jpg"
          pipCaption="STANFORD DIGITAL ECONOMY LAB"
        />
      );

    case "a2_11_stopped_hiring":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SILENT CONTRACTION"
          headline="NO DRAMATIC PRESS RELEASES."
          highlightPhrase="THEY JUST STOPPED HIRING."
          subtitle="To be completely fair, economists still debate how much of that gap is purely AI."
          accentColor={COLORS.amberWarn}
          cuts={[
            { type: "video", src: "ai2027/video/office_workspace.mp4", tag: "FROZEN ENTRY PIPELINE", wash: "dark" },
            { type: "image", src: "ai2027/img/server_room_racks.jpg", tag: "AUTOMATION SUBSTITUTION", wash: "amber" },
          ]}
          stamp={{ text: "HIRING FREEZE", variant: "amber", appearFrac: 0.3 }}
        />
      );

    case "a2_12_nyfed_counter":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/us_map_relief.jpg"
          kicker="BOTH SIDES · JUNE 2026"
          headline="THE NEW YORK FED COUNTER-ARGUMENT"
          subtitle="Remote work made junior employees harder to train, explaining part of early-career struggle."
          accentColor={COLORS.cyanTrace}
          statBadge={{ label: "COUNTER-FACTOR", value: "REMOTE TRAINING" }}
          stops={[
            {
              id: "nyfed",
              label: "FEDERAL RESERVE BANK OF NY",
              sublabel: "JUNE 2026 REPORT",
              lat: 40.71,
              lon: -74.01,
              zoom: 1.9,
              color: COLORS.cyanTrace,
              photoSrc: "ai2027/img/ny_fed.jpg",
            },
          ]}
        />
      );

    case "a2_13_yale_adjusting":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/us_map_relief.jpg"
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
              zoom: 1.75,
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
              zoom: 2.0,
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
          kicker="WHY ENTRY-LEVEL?"
          headline="AI SWALLOWS"
          highlightPhrase="BEGINNER RUNGS FIRST"
          subtitle="First drafts, routine code, standard summaries — the ladder young workers used to climb."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/classroom_students.mp4", tag: "TEXTBOOK KNOWLEDGE", wash: "dark" },
            { type: "image", src: "ai2027/img/programmers_coding.jpg", tag: "ROUTINE CODE & DRAFTS", wash: "crimson" },
            { type: "video", src: "ai2027/video/typing_keyboard.mp4", tag: "MISSING BOTTOM RUNGS", wash: "dark" },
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
          cutawayVideoSrc="ai2027/video/pond_lake_aerial.mp4"
          cutawayCaption="NEXT: THE LILY POND PARADOX"
          stamp={{ text: "CANARY IN THE COAL MINE", variant: "amber" }}
        />
      );
  }
};
