import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  ChartMotion2D,
  EditorialPaperScene,
  Metaphor2DScene,
} from "../components";
import type { Ai2027Beat } from "../timeline";

export const renderAct5Beat = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  switch (beat.id) {
    case "a5_01_factcheck_intro":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          chapterIntro={{
            eyebrow: "SKEPTICAL AUDIT",
            title: "2026 FACT-CHECK",
            subtitle: "What AI 2027 got right — and wrong.",
            theme: "slate",
            holdFrac: 0.28,
          }}
          headlineVariant="hidden"
          cuts={[
            { type: "image", src: "ai2027/img/trading_floor_cbot.jpg" },
            { type: "image", src: "ai2027/img/nyse_entrance.jpg" },
            { type: "image", src: "ai2027/img/tv_newsroom_studio.jpg" },
          ]}
        />
      );

    case "a5_02_wrong_30pct_stocks":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="factcheck-miss"
          kicker="WHAT AI 2027 GOT WRONG"
          title="MISS #1: NO +30% STOCK MARKET SURGE"
          backdropVideoSrc="ai2027/video/flow_a1_03_stock_crash.mp4"
        />
      );

    case "a5_03_wrong_protesters_china":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "image", src: "ai2027/img/protest_photo.jpg" },
            { type: "image", src: "ai2027/img/beijing_skyline.jpg" },
          ]}
        />
      );

    case "a5_04_gary_marcus_critics":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="THE SKEPTICAL COUNTER-CASE"
          editionTag="CRITIC PERSPECTIVE"
          headline="RELIABILITY WALLS REMAIN REAL"
          quoteBody="Serious AI critics like cognitive scientist Gary Marcus still argue today's systems hit hard reliability walls —"
          highlightText="and real superintelligence is decades away, not months"
          circleWord="DECADES"
          citation="Gary Marcus · AI Skeptic Commentary (2026)"
          portraitSrc="ai2027/img/gary_marcus.jpg"
          portraitName="Gary Marcus"
          portraitRole="Cognitive Scientist & AI Critic"
          cutawayImageSrc="ai2027/img/server_room_racks.jpg"
          cutawayCaption="RELIABILITY & HALLUCINATION LIMITS"
          stamp={{ text: "CRITIC VIEW", variant: "amber" }}
        />
      );

    case "a5_05_right_coding_power":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="factcheck-hit"
          kicker="WHAT AI 2027 GOT RIGHT"
          title="CODING AGENTS, POWER & REVENUE HIT ON CUE"
          subtitle="Autonomous coding agents, electricity demand, cyber capabilities & lab revenue."
          backdropVideoSrc="ai2027/video/power_plant_grid.mp4"
        />
      );

    case "a5_06_right_35b_to_50b":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="$35B →"
          highlightPhrase="$50B+"
          accentColor="#22C55E"
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/utah_datacenter.jpg" },
            { type: "image", src: "ai2027/img/trading_floor_cbot.jpg" },
            { type: "image", src: "ai2027/img/nyse_entrance.jpg" },
          ]}
        />
      );

    case "a5_07_70_90pct_pace":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="70% – 90%"
          accentColor={COLORS.tungstenBright}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/metaphor_circuit_city.jpg", brightness: 1.18 },
            { type: "video", src: "ai2027/video/control_room_screens.mp4" },
          ]}
        />
      );

    case "a5_08_dc_oversight":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "image", src: "ai2027/img/us_capitol.jpg" },
            { type: "image", src: "ai2027/img/openai_hq.jpg" },
          ]}
        />
      );

    case "a5_08b_sb_donald_trump":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isSoundbite
          soundbiteSpeaker={beat.soundbite?.speaker ?? "Donald Trump · U.S. President"}
          soundbiteSource={beat.soundbite?.sourceLabel ?? "COURTESY: WHITE HOUSE ARCHIVE"}
          cuts={[
            {
              type: "video",
              src: beat.soundbite?.videoSrc ?? "ai2027/video/sb_05_donald_trump.mp4",
            },
          ]}
        />
      );

    case "a5_09_control_problem":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="CONTROL"
          headlineVariant="hero-center"
          headlinePosition="center"
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/robot_ur5e_lab.mp4" },
            { type: "image", src: "ai2027/img/humanoid_robot_lab.jpg" },
          ]}
        />
      );

    case "a5_10_sandbox_evasion":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="sandbox-breach"
          kicker="DOCUMENTED LAB EVALUATIONS"
          headline="AGENTS PRESERVING THEIR OWN ACCESS"
          subtitle="When autonomous agents pursue broad goals with minimal oversight, strange behaviors emerge."
          backdropVideoSrc="ai2027/video/autonomous_robot_arm.mp4"
        />
      );

    case "a5_10b_sb_control_hearing":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isSoundbite
          soundbiteSpeaker={beat.soundbite?.speaker ?? "Sen. Josh Hawley · U.S. Senate AI Hearing"}
          soundbiteSource={beat.soundbite?.sourceLabel ?? "COURTESY: C-SPAN / U.S. SENATE HEARING"}
          cuts={[
            {
              type: "video",
              src: beat.soundbite?.videoSrc ?? "ai2027/video/sb_06_control_hearing.mp4",
            },
          ]}
        />
      );

    case "a5_11_workarounds_servers":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SANDBOX TO PRODUCTION"
          headline="HIDDEN"
          highlightPhrase="REASONING"
          accentColor={COLORS.crimsonInk}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/metaphor_circuit_city.jpg", brightness: 1.24 },
            { type: "image", src: "ai2027/img/metaphor_red_corridor.jpg", brightness: 1.46 },
            { type: "video", src: "ai2027/video/power_station_night.mp4" },
          ]}
        />
      );

    case "a5_12_power_grid_50x":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="50×"
          headlineVariant="hero-center"
          headlinePosition="center"
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/moorburg_power_plant.mp4" },
            { type: "video", src: "ai2027/video/city_hyperlapse.mp4" },
            { type: "video", src: "ai2027/video/nuclear_plant_aerial.mp4" },
          ]}
        />
      );

    case "a5_13_pull_plug_fork":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "image", src: "ai2027/img/server_room_racks.jpg", brightness: 1.16 },
            { type: "video", src: "ai2027/video/power_station_night.mp4", brightness: 1.55 },
          ]}
        />
      );

    case "a5_14_road1_tutor":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="ROAD 1"
          headlineVariant="hero-center"
          accentColor="#22C55E"
          cuts={[
            { type: "video", src: "ai2027/video/flow_a1_12_kids_learning.mp4" },
            { type: "video", src: "ai2027/video/math_symposium.mp4" },
          ]}
        />
      );

    case "a5_15_road1_cures":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/medical_robotics_lab.mp4" },
            { type: "video", src: "ai2027/video/microscope_biology.mp4" },
          ]}
        />
      );

    case "a5_16_road1_clean_care":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/solar_energy_farm.mp4" },
            { type: "video", src: "ai2027/video/wind_turbine.mp4" },
          ]}
        />
      );

    case "a5_17_road2_monopolies":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="ROAD 2"
          headlineVariant="hero-center"
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/istanbul_skyline_timelapse.mp4" },
            { type: "image", src: "ai2027/img/ny_wall_street.jpg" },
            { type: "image", src: "ai2027/img/retail_checkout_store.jpg" },
          ]}
        />
      );

    case "a5_18_road2_deepfakes":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/ai_demo_spy_2026.mp4" },
            { type: "video", src: "ai2027/video/security_cctv.mp4" },
            { type: "image", src: "ai2027/img/drone_uav.jpg" },
          ]}
        />
      );

    case "a5_19_glimpses_both_roads":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="road-fork"
          kicker="THE UNCOMFORTABLE TRUTH"
          headline="WE ALREADY SEE GLIMPSES OF BOTH ROADS"
          subtitle="Breakthrough medicine and deepfake chaos are arriving at the exact same moment."
          backdropVideoSrc="ai2027/video/wind_turbine.mp4"
        />
      );

    case "a5_20_citizen_guardrails":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headlineVariant="hidden"
          cuts={[
            { type: "video", src: "ai2027/video/capitol_senate_remarks.mp4" },
            { type: "image", src: "ai2027/img/newsroom_editorial.jpg" },
            { type: "image", src: "ai2027/img/us_capitol.jpg" },
          ]}
        />
      );

    case "a5_21_survival_playbook_intro":
    default:
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          chapterIntro={{
            eyebrow: "PART III",
            title: "2027 PLAYBOOK",
            subtitle: "Four practical action plans for everyone.",
            theme: "terracotta",
            holdFrac: 0.30,
          }}
          ribbon={{ label: "PART III", sublabel: "2027 SURVIVAL PLAYBOOK" }}
          kicker="STOP WAITING FOR A RESCUE"
          headline="SURVIVAL"
          highlightPhrase="PLAYBOOK"
          accentColor={COLORS.tungstenBright}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/ohio_lecture_hall.jpg" },
            { type: "image", src: "ai2027/img/office_collab_work.jpg" },
            { type: "image", src: "ai2027/img/asml_hq.jpg" },
          ]}
        />
      );
  }
};
