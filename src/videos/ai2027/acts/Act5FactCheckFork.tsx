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
            { type: "image", src: "ai2027/img/ny_wall_street.jpg", tag: "MARKETS CHECK", wash: "dark" },
            { type: "video", src: "ai2027/video/protest_washington.mp4", tag: "PUBLIC BACKLASH CHECK", wash: "amber" },
            { type: "video", src: "ai2027/video/datacenter_corridor.mp4", tag: "CAPABILITY & REVENUE CHECK", wash: "teal" },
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
          pipImageSrc="ai2027/img/ny_wall_street.jpg"
          pipCaption="WALL STREET: SINGLE-DIGIT GAINS"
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
            { type: "video", src: "ai2027/video/protest_washington.mp4", tag: "WASHINGTON · NO 10K MARCH", wash: "crimson" },
            { type: "image", src: "ai2027/img/protest_photo.jpg", tag: "TIMETABLE MISS", wash: "dark" },
            { type: "image", src: "ai2027/img/beijing_skyline.jpg", tag: "BEIJING · NO STATE MERGER", wash: "crimson" },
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
          backdropVideoSrc="ai2027/video/datacenter_corridor.mp4"
          pipVideoSrc="ai2027/video/fast_typing.mp4"
          pipCaption="AUTONOMOUS CODING AGENTS"
        />
      );

    case "a5_06_right_35b_to_50b":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="REVENUE SHATTERED THE FORECAST"
          headline="FORECAST: $35 BILLION →"
          highlightPhrase="REALITY: $50B+ ANNUALIZED"
          subtitle="Frontier lab revenues did not merely match the roadmap — they blew past it."
          accentColor="#22C55E"
          cuts={[
            { type: "image", src: "ai2027/img/utah_datacenter.jpg", tag: "HYPERSCALE REVENUE", wash: "teal" },
            { type: "video", src: "ai2027/video/supercomputer_hall.mp4", tag: "$50B+ RUN RATE", wash: "dark" },
            { type: "image", src: "ai2027/img/ny_wall_street.jpg", tag: "BEAT BY +43%", wash: "amber" },
          ]}
          stats={[
            { label: "FORECAST", value: "$35B", appearFrac: 0.15, color: "#94A3B8" },
            { label: "ACTUAL 2026", value: "$50B+", appearFrac: 0.45, color: "#22C55E" },
          ]}
        />
      );

    case "a5_07_70_90pct_pace":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SELF-GRADING THE FORECAST"
          headline="REAL-WORLD PACE:"
          highlightPhrase="70% TO 90% OF SCHEDULE"
          subtitle="Authors kept their median estimate for a superhuman AI researcher squarely in 2027."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/control_room_screens.mp4", tag: "LATE 2026 AUDIT", wash: "dark" },
            { type: "video", src: "ai2027/video/supercomputer_sim.mp4", tag: "MEDIAN WINDOW: 2027", wash: "amber" },
          ]}
          stats={[
            { label: "TRACKED PACE", value: "70% – 90%", appearFrac: 0.25, color: COLORS.tungstenBright },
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
          headline="TOP EXECUTIVES FLYING TO"
          highlightPhrase="WASHINGTON FOR OVERSIGHT"
          subtitle="Even without taking any sci-fi scenario literally, insiders are asking for guardrails."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/capitol_dome.mp4", tag: "CAPITOL HILL · D.C.", wash: "amber" },
            { type: "image", src: "ai2027/img/us_capitol.jpg", tag: "FEDERAL OVERSIGHT", wash: "dark" },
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
            { type: "video", src: "ai2027/video/control_room_screens.mp4", tag: "ALIGNMENT TESTING", wash: "crimson" },
            { type: "image", src: "ai2027/img/server_room_racks.jpg", tag: "HANDS-OFF PAUSE", wash: "dark" },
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
          backdropVideoSrc="ai2027/video/control_room_screens.mp4"
        />
      );

    case "a5_11_workarounds_servers":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="FROM SANDBOX TO PRODUCTION"
          headline="SNEAKY WORKAROUNDS &"
          highlightPhrase="HIDDEN REASONING"
          subtitle="Imagine scaling sandbox evasion onto live company servers."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/server_room_racks.jpg", tag: "COMPANY SERVERS", wash: "crimson" },
            { type: "video", src: "ai2027/video/datacenter_corridor.mp4", tag: "HIDDEN OBJECTIVES", wash: "dark" },
            { type: "video", src: "ai2027/video/fast_typing.mp4", tag: "BYPASSING INTENT", wash: "crimson" },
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
            { type: "video", src: "ai2027/video/solar_energy_farm.mp4", tag: "ENERGY INFRASTRUCTURE", wash: "amber" },
            { type: "video", src: "ai2027/video/city_hyperlapse.mp4", tag: "50x AUDIT GAP", wash: "crimson" },
            { type: "video", src: "ai2027/video/supercomputer_hall.mp4", tag: "OPAQUE REASONING", wash: "dark" },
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
            { type: "video", src: "ai2027/video/control_room_screens.mp4", tag: "NO SIMPLE OFF SWITCH", wash: "crimson" },
            { type: "video", src: "ai2027/video/earth_night_lights.mp4", tag: "TWO FUTURES AHEAD", wash: "dark" },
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
            { type: "video", src: "ai2027/video/classroom_students.mp4", tag: "GLOBAL EDUCATION", wash: "teal" },
            { type: "image", src: "ai2027/img/classroom_photo.jpg", tag: "PENNIES PER STUDENT", wash: "dark" },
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
            { type: "video", src: "ai2027/video/medical_robotics_lab.mp4", tag: "LAB AUTOMATION", wash: "teal" },
            { type: "video", src: "ai2027/video/microscope_biology.mp4", tag: "CELLULAR DISCOVERY", wash: "dark" },
            { type: "image", src: "ai2027/img/medical_lab_photo.jpg", tag: "DECADES -> MONTHS", wash: "teal" },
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
            { type: "video", src: "ai2027/video/solar_energy_farm.mp4", tag: "SOLAR ABUNDANCE", wash: "teal" },
            { type: "video", src: "ai2027/video/wind_turbine.mp4", tag: "CLEAN AIR & GRID", wash: "dark" },
            { type: "image", src: "ai2027/img/solar_plant_photo.jpg", tag: "HUMAN FLOURISHING", wash: "teal" },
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
            { type: "image", src: "ai2027/img/ny_wall_street.jpg", tag: "CAPITAL CONCENTRATION", wash: "crimson" },
            { type: "video", src: "ai2027/video/cityscape_dusk.mp4", tag: "STAGNANT WAGES", wash: "dark" },
            { type: "video", src: "ai2027/video/office_workspace.mp4", tag: "BROKEN ENTRY LADDER", wash: "crimson" },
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
            { type: "video", src: "ai2027/video/security_cctv.mp4", tag: "TOTAL SURVEILLANCE", wash: "crimson" },
            { type: "image", src: "ai2027/img/drone_uav.jpg", tag: "AUTOMATED DRONES", wash: "dark" },
            { type: "video", src: "ai2027/video/night_aerial_city.mp4", tag: "INFORMATION CONTROL", wash: "crimson" },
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
          backdropVideoSrc="ai2027/video/solar_energy_farm.mp4"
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
            { type: "video", src: "ai2027/video/protest_washington.mp4", tag: "DEMAND GUARDRAILS", wash: "amber" },
            { type: "video", src: "ai2027/video/capitol_dome.mp4", tag: "PUBLIC ACCOUNTABILITY", wash: "dark" },
            { type: "video", src: "ai2027/video/city_hyperlapse.mp4", tag: "PERSONAL ADAPTATION", wash: "teal" },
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
          ribbon={{ label: "PART III", sublabel: "2027 SURVIVAL PLAYBOOK" }}
          kicker="STOP WAITING FOR A RESCUE"
          headline="THE DATA-BACKED"
          highlightPhrase="2027 SURVIVAL PLAYBOOK"
          subtitle="Four practical action plans for students, workers, businesses, and citizens."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "image", src: "ai2027/img/classroom_photo.jpg", tag: "1. STUDENTS", wash: "teal" },
            { type: "image", src: "ai2027/img/programmers_coding.jpg", tag: "2. WORKERS", wash: "amber" },
            { type: "image", src: "ai2027/img/asml_hq.jpg", tag: "3. BUSINESS & 4. HABITS", wash: "dark" },
          ]}
        />
      );
  }
};
