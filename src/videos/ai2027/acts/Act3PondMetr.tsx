import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  ChartMotion2D,
  EditorialPaperScene,
  Metaphor2DScene,
} from "../components";
import type { Ai2027Beat } from "../timeline";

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
          phaseHint="early"
          kicker="THE EXPONENTIAL PARADOX"
          headline="ONE LILY PAD DOUBLES EVERY DAY"
          subtitle="1 -> 2 -> 4 -> 8 ... By Day 30, the entire pond is completely covered."
          backdropVideoSrc="ai2027/video/pond_lake_aerial.mp4"
        />
      );

    case "a3_02_day29_half_full":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="lily-pond"
          phaseHint="mid"
          kicker="STOP & GUESS"
          headline="ON WHAT DAY WAS THE POND HALF FULL?"
          subtitle="Intuition guesses Day 15. The mathematical answer is Day 29."
          backdropVideoSrc="ai2027/video/pond_lake_aerial.mp4"
          secondaryVideoSrc="ai2027/video/river_aerial.mp4"
        />
      );

    case "a3_03_day28_three_quarters":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="lily-pond"
          phaseHint="late"
          kicker="THE ILLUSION OF TIME"
          headline="DAY 28: 75% WIDE OPEN WATER"
          subtitle="Standing at the edge on Day 28, you would laugh at anyone ringing alarm bells."
          backdropVideoSrc="ai2027/video/river_aerial.mp4"
        />
      );

    case "a3_04_exponential_curve":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="48 HOURS LATER: ZERO WATER LEFT"
          headline="HUMAN BRAINS THINK IN"
          highlightPhrase="STRAIGHT LINES"
          subtitle="We barely notice an exponential curve until Day 29 hits us in the face."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/water_lily_photo.jpg", tag: "DAY 29 -> DAY 30", wash: "teal" },
            { type: "video", src: "ai2027/video/pond_lake_aerial.mp4", tag: "100% SATURATION", wash: "crimson" },
          ]}
          stats={[
            { label: "DAY 28 -> 30", value: "25% -> 100%", appearFrac: 0.2, color: COLORS.crimsonInk },
          ]}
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
            { type: "video", src: "ai2027/video/supercomputer_sim.mp4", tag: "METR EVALUATION", wash: "dark" },
            { type: "image", src: "ai2027/img/supercomputer_ibm.jpg", tag: "FRONTIER SYSTEMS", wash: "teal" },
            { type: "video", src: "ai2027/video/control_room_screens.mp4", tag: "HARD BENCHMARKING", wash: "dark" },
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
          highlightText="from start to finish, at least 50% of the time"
          circleWord="50%"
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
          backdropVideoSrc="ai2027/video/supercomputer_sim.mp4"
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
          backdropVideoSrc="ai2027/video/datacenter_corridor.mp4"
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
            { type: "image", src: "ai2027/img/programmers_coding.jpg", tag: "HUMAN TRAINING CODE", wash: "dark" },
            { type: "video", src: "ai2027/video/fast_typing.mp4", tag: "DEBUGGING DATA", wash: "teal" },
            { type: "image", src: "ai2027/img/wafer_cleanroom.jpg", tag: "CHIP DESIGN", wash: "amber" },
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
          secondaryVideoSrc="ai2027/video/supercomputer_hall.mp4"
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
            { type: "video", src: "ai2027/video/cleanroom_aerospace.mp4", tag: "CHIP LAYOUT DESIGN", wash: "teal" },
            { type: "video", src: "ai2027/video/laser_cleanroom.mp4", tag: "LAB WORKFLOW GAINS", wash: "dark" },
            { type: "image", src: "ai2027/img/wafer_cleanroom.jpg", tag: "SILICON SIMULATION", wash: "amber" },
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
          secondaryVideoSrc="ai2027/video/supercomputer_sim.mp4"
        />
      );
  }
};
