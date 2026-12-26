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
          ribbon={{ label: "2026 FACT-CHECK", sublabel: "HITS VS MISSES" }}
          kicker="SKEPTICAL AUDIT"
          headline="FACT-CHECKING AI 2027"
          highlightPhrase="AGAINST REAL 2026"
          subtitle="Instead of blindly panicking, let's grade every prediction against reality."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "image", src: "ai2027/img/trading_floor_cbot.jpg" },
            { type: "video", src: "ai2027/video/protest_washington.mp4" },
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
          subtitle="Predicted a 30% market explosion in 2026; real markets posted normal single-digit gains."
          backdropImageSrc="ai2027/img/ny_wall_street.jpg"
        />
      );

    case "a5_03_wrong_protesters_china":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="MISS #2 & MISS #3"
          headline="NO 10,000 D.C. PROTESTERS"
          highlightPhrase="OR CHINA LAB MERGER"
          subtitle="Neither happened on a rigid timetable in 2026."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/protest_washington.mp4" },
            { type: "image", src: "ai2027/img/protest_photo.jpg" },
            { type: "image", src: "ai2027/img/beijing_skyline.jpg" },
          ]}
          stamp={{ text: "MISS · OFF TIMETABLE", variant: "crimson", appearFrac: 0.3 }}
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
          kicker="REVENUE SHATTERED FORECAST"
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
          kicker="TRACKED REAL-WORLD PACE"
          headline="70% – 90%"
          highlightPhrase="ON SCHEDULE"
          accentColor={COLORS.tungstenBright}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/metaphor_circuit_city.jpg" },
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
          kicker="WASHINGTON BRIEFINGS"
          headline="CONGRESS &"
          highlightPhrase="GUARDRAILS"
          accentColor={COLORS.tungstenBright}
          headlineVariant="hero-center"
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
          kicker="WHY LABS PAUSED HANDS-OFF EXPERIMENTS"
          headline="ONE SIMPLE PROBLEM:"
          highlightPhrase="CONTROL"
          subtitle="Major labs openly slowed self-improvement runs for one reason."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/robot_ur5e_lab.mp4" },
            { type: "image", src: "ai2027/img/humanoid_robot_lab.jpg" },
          ]}
          stamp={{ text: "THE CONTROL PROBLEM", variant: "crimson", appearFrac: 0.42 }}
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
          kicker="BEYOND HUMAN AUDIT SPEED"
          headline="POWER GRIDS & CODE AT"
          highlightPhrase="50x HUMAN SPEED"
          subtitle="If engineers no longer understand how a model was built or why it acts..."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/moorburg_power_plant.mp4" },
            { type: "video", src: "ai2027/video/city_hyperlapse.mp4" },
            { type: "video", src: "ai2027/video/nuclear_plant_aerial.mp4" },
          ]}
          stats={[{ label: "SPEED GAP", value: "50x FASTER", appearFrac: 0.3, color: COLORS.crimsonInk }]}
        />
      );

    case "a5_13_pull_plug_fork":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="A MASSIVE FORK IN THE ROAD"
          headline="THE IDEA OF JUST PULLING THE PLUG"
          highlightPhrase="STOPS WORKING"
          subtitle="As we head into 2027, humanity faces two sharply diverging futures."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/power_station_night.mp4" },
            { type: "video", src: "ai2027/video/earth_night_lights.mp4" },
          ]}
        />
      );

    case "a5_14_road1_tutor":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ROAD ONE · THE GREATEST BREAKTHROUGH"
          headline="A PERSONAL TUTOR FOR"
          highlightPhrase="EVERY CHILD ON EARTH"
          subtitle="Wealthy suburbs or remote villages — patient, world-class learning for pennies."
          accentColor="#22C55E"
          cuts={[
            { type: "video", src: "ai2027/video/math_symposium.mp4" },
            { type: "image", src: "ai2027/img/students_library_study.jpg" },
          ]}
          stamp={{ text: "ROAD 1 · ABUNDANCE", variant: "emerald", appearFrac: 0.25 }}
        />
      );

    case "a5_15_road1_cures":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ROAD ONE · COMPRESSING MEDICAL RESEARCH"
          headline="TARGETED CURES FOR"
          highlightPhrase="CANCER & ALZHEIMER'S"
          subtitle="Compressing decades of lab discovery into months, plus rare genetic cures."
          accentColor="#22C55E"
          cuts={[
            { type: "video", src: "ai2027/video/medical_robotics_lab.mp4" },
            { type: "video", src: "ai2027/video/microscope_biology.mp4" },
            { type: "image", src: "ai2027/img/medical_lab_photo.jpg" },
          ]}
        />
      );

    case "a5_16_road1_clean_care":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ROAD ONE · CLEAN ENERGY & HUMAN TIME"
          headline="CHEAP CLEAN POWER &"
          highlightPhrase="ZERO DRUDGERY"
          subtitle="More human time spent creating, building, and caring for each other."
          accentColor="#22C55E"
          cuts={[
            { type: "video", src: "ai2027/video/solar_energy_farm.mp4" },
            { type: "video", src: "ai2027/video/wind_turbine.mp4" },
            { type: "image", src: "ai2027/img/solar_plant_photo.jpg" },
          ]}
        />
      );

    case "a5_17_road2_monopolies":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ROAD TWO · CONCENTRATED POWER"
          headline="SNAPPED CAREER LADDERS &"
          highlightPhrase="TECH MONOPOLIES"
          subtitle="Trillions in new productivity pool inside a tiny handful of giants while wages stagnate."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/ny_wall_street.jpg" },
            { type: "video", src: "ai2027/video/istanbul_skyline_timelapse.mp4" },
            { type: "image", src: "ai2027/img/retail_checkout_store.jpg" },
          ]}
          stamp={{ text: "ROAD 2 · CONCENTRATION", variant: "crimson", appearFrac: 0.25 }}
        />
      );

    case "a5_18_road2_deepfakes":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ROAD TWO · TRUST & SURVEILLANCE"
          headline="DEEPFAKES, DRONES &"
          highlightPhrase="DIGITAL SURVEILLANCE"
          subtitle="Hyper-realistic fakes shatter public trust while states weaponize automated control."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/security_cctv.mp4" },
            { type: "image", src: "ai2027/img/drone_uav.jpg" },
            { type: "image", src: "ai2027/img/cctv_surveillance.jpg" },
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
          kicker="WHO DECIDES?"
          headline="NOT AN ALGORITHM —"
          highlightPhrase="CITIZEN GUARDRAILS & ADAPTATION"
          subtitle="Whether full superintelligence arrives in 2027 or 2035, disruption is at your doorstep."
          accentColor={COLORS.tungstenBright}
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
