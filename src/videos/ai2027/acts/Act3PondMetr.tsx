import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  ChartMotion2D,
  EditorialPaperScene,
  Metaphor2DScene,
} from "../components";
import { getCueLocalRange } from "../timeline";
import type { Ai2027Beat } from "../timeline";

const POND_ASSETS = {
  day1: "ai2027/img/pond_day1.jpg",
  day15: "ai2027/img/pond_day15.jpg",
  day28: "ai2027/img/pond_day28.jpg",
  day29: "ai2027/img/pond_day29.jpg",
  day30: "ai2027/img/pond_day30.jpg",
  lilyCluster: "ai2027/img/lily_cluster.png",
};

export const renderAct3Beat = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  switch (beat.id) {
    case "a3_01_lily_pond_day1":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="lily-pond"
          pondStage="day1_to_8"
          pondAssets={POND_ASSETS}
          kicker="THE EXPONENTIAL PARADOX"
          headline="ONE LILY PAD DOUBLES EVERY DAY"
          subtitle="1 -> 2 -> 4 -> 8 ... By Day 30, the entire pond is completely covered."
          backdropVideoSrc="ai2027/video/pond_lake_aerial.mp4"
        />
      );

    case "a3_02_day29_half_full": {
      const day29Cue = getCueLocalRange(beat, 133).startLocal;
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="lily-pond"
          pondStage="day15_to_29"
          pondDay15To29CueFrame={day29Cue}
          pondAssets={POND_ASSETS}
          kicker="STOP & GUESS"
          headline="ON WHAT DAY WAS THE POND HALF FULL?"
          subtitle="Intuition guesses Day 15. The mathematical answer is Day 29."
          backdropVideoSrc="ai2027/video/river_aerial.mp4"
        />
      );
    }

    case "a3_03_day28_three_quarters":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="lily-pond"
          pondStage="day28_locked"
          pondAssets={POND_ASSETS}
          kicker="THE ILLUSION OF TIME"
          headline="DAY 28: 75% WIDE OPEN WATER"
          subtitle="Standing at the edge on Day 28, you would laugh at anyone ringing alarm bells."
          backdropVideoSrc="ai2027/video/river_aerial.mp4"
        />
      );

    case "a3_04_exponential_curve":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="lily-pond"
          pondStage="day28_to_30"
          pondAssets={POND_ASSETS}
          kicker="48 HOURS LATER: ZERO WATER LEFT"
          headline="HUMAN BRAINS THINK IN STRAIGHT LINES"
          subtitle="We barely notice an exponential curve until Day 29 hits us in the face."
          backdropVideoSrc="ai2027/video/pond_lake_aerial.mp4"
        />
      );

    case "a3_05_metr_benchmark":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="HARD EMPIRICAL DATA"
          headline="NOT A THEORY:"
          highlightPhrase="THE METR BENCHMARK"
          subtitle="Independent researchers evaluating frontier AI systems on real multi-step work."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "image", src: "ai2027/img/supercomputer_ibm.jpg" },
            { type: "video", src: "ai2027/video/code_conference.mp4" },
            { type: "video", src: "ai2027/video/terminal_count_sim.mp4" },
          ]}
        />
      );

    case "a3_06_metr_horizon_def":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="METR · FRONTIER AI EVALUATION"
          editionTag="BENCHMARK DEFINITION"
          headline="AUTONOMOUS TASK TIME HORIZON"
          quoteBody="How long of a real, multi-step software engineering task can an AI finish completely on its own,"
          highlightText="from start to finish, at least"
          circleWord="50%"
          quoteAfter="of the time?"
          citation="METR Autonomous Task Length Benchmark (2023–2026)"
          cutawayImageSrc="ai2027/img/programmers_coding.jpg"
          cutawayCaption="MULTI-STEP SOFTWARE ENGINEERING"
          deskTheme="dark"
        />
      );

    case "a3_07_metr_4min_to_5hrs":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="metr-exponential"
          highlightMode="part1"
          kicker="METR TASK HORIZON (2023 → 2026)"
          title="FROM 4 MINUTES TO OVER 5 HOURS"
          subtitle="GPT-4 (2023): 4–5 min → Late 2025/2026 frontier models: 3.5 hrs to 5+ hours autonomous."
          backdropVideoSrc="ai2027/video/code_conference.mp4"
        />
      );

    case "a3_08_doubling_89_days":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="metr-exponential"
          highlightMode="part2"
          kicker="ACCELERATING DOUBLING RATE"
          title="DOUBLING TIME SHRANK FROM 7 MONTHS TO 89 DAYS"
          subtitle="Since 2024, autonomous capability has been doubling roughly every 3 months."
          backdropVideoSrc="ai2027/video/datacenter_racks_deep.mp4"
        />
      );

    case "a3_09_human_engineers_threshold":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="THE FINAL HUMAN BOTTLENECK"
          headline="ONE MORE THRESHOLD"
          highlightPhrase="ON THE CURVE"
          subtitle="Up to now, human engineers wrote the training code, debugged data, and designed chips."
          accentColor={COLORS.cyanTrace}
          cuts={[
            { type: "image", src: "ai2027/img/hackathon_devs.jpg" },
            { type: "video", src: "ai2027/video/developer_workspace.mp4" },
            { type: "image", src: "ai2027/img/wafer_cleanroom.jpg" },
          ]}
        />
      );

    case "a3_10_recursive_self_improvement":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="rsi-loop"
          phaseHint="mid"
          kicker="THE CROSSOVER POINT"
          headline="RSI: RECURSIVE SELF-IMPROVEMENT"
          subtitle="AI models smart enough to design, test, and train the next generation faster than humans."
          backdropVideoSrc="ai2027/video/laser_cleanroom.mp4"
          secondaryVideoSrc="ai2027/video/nasa_eng_team.mp4"
        />
      );

    case "a3_11_early_sparks_chips":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="EARLY SPARKS ALREADY VISIBLE"
          headline="AI SYSTEMS IMPROVING"
          highlightPhrase="THEIR OWN WORKFLOWS & CHIPS"
          subtitle="Experimental models drafting chip layouts that outperformed older human designs."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/cleanroom_aerospace.mp4" },
            { type: "video", src: "ai2027/video/cleanroom_satellite_tech.mp4" },
            { type: "image", src: "ai2027/img/wafer_cleanroom.jpg" },
          ]}
          stats={[{ label: "STATUS", value: "EARLY RSI SPARKS", appearFrac: 0.3, color: COLORS.tungstenBright }]}
        />
      );

    case "a3_12_snowball_loop":
    default:
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="rsi-loop"
          phaseHint="late"
          kicker="FEEDBACK LOOP LOCKED IN"
          headline="A SNOWBALL TEARING DOWN A MOUNTAIN"
          subtitle="Smarter AI builds even smarter AI — which builds even smarter AI."
          backdropVideoSrc="ai2027/video/snow_forest_aerial.mp4"
          secondaryVideoSrc="ai2027/video/datacenter_power_tour.mp4"
        />
      );
  }
};
