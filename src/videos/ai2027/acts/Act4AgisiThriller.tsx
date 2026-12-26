import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  EditorialPaperScene,
  MapFlyover2D,
  Metaphor2DScene,
} from "../components";
import type { Ai2027Beat } from "../timeline";

export const renderAct4Beat = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  switch (beat.id) {
    case "a4_01_agi_bridge":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="capability-ladder"
          phaseHint="early"
          kicker="TWO TERMS DEFINING 2027"
          headline="FIRST: ARTIFICIAL GENERAL INTELLIGENCE (AGI)"
          subtitle="An AI performing almost any computer-based task at or above a well-educated human."
          backdropVideoSrc="ai2027/video/starlink_night_sky.mp4"
        />
      );

    case "a4_02_agi_doorstep":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="ENGINEERING CONSENSUS"
          headline="STANDING RIGHT AT"
          highlightPhrase="THE AGI DOORSTEP"
          subtitle="Many frontier engineers believe the threshold is no longer hypothetical."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "image", src: "ai2027/img/openai_hq.jpg" },
            { type: "video", src: "ai2027/video/nasa_control_briefing.mp4" },
            { type: "image", src: "ai2027/img/supercomputer_ibm.jpg" },
          ]}
        />
      );

    case "a4_02b_sb_sam_altman":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isSoundbite
          soundbiteSpeaker={beat.soundbite?.speaker ?? "Sam Altman · OpenAI CEO"}
          soundbiteSource={beat.soundbite?.sourceLabel ?? "COURTESY: C-SPAN / U.S. SENATE HEARING"}
          cuts={[
            {
              type: "video",
              src: beat.soundbite?.videoSrc ?? "ai2027/video/sb_04_sam_altman.mp4",
            },
          ]}
        />
      );

    case "a4_03_asi_superintelligence":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="capability-ladder"
          phaseHint="late"
          kicker="RIGHT BEHIND AGI"
          headline="ARTIFICIAL SUPERINTELLIGENCE (ASI)"
          subtitle="Outpacing the greatest human minds across physics, biology, software, strategy & economics."
          backdropVideoSrc="ai2027/video/starlink_night_sky.mp4"
          secondaryVideoSrc="ai2027/video/supercomputer_hall.mp4"
        />
      );

    case "a4_04_kokotajlo_roadmap":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="THE AI 2027 SCENARIO"
          editionTag="APRIL 2025 · INSIDER FORECAST"
          headline="THE CHILLING ROADMAP SILICON VALLEY CAN'T STOP ARGUING ABOUT"
          quoteBody="Published by a team of forecasters led by former OpenAI researcher Daniel Kokotajlo —"
          highlightText="a detailed month-by-month roadmap through 2027"
          citation="Kokotajlo, Alexander, Larsen, Lifland, Dean (April 2025)"
          cutawayImageSrc="ai2027/img/openai_hq.jpg"
          cutawayCaption="SILICON VALLEY INSIDER FORECAST"
          stamp={{ text: "APRIL 2025", variant: "amber" }}
        />
      );

    case "a4_05_ai2027_track_record":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="HISTORICAL FORECAST AUDIT"
          editionTag="2021 -> 2026 TRACK RECORD"
          headline="NOT HOLLYWOOD SCREENWRITERS"
          quoteBody="Back in 2021, Kokotajlo published predictions about how chatbots and autonomous agents would look by 2026,"
          highlightText="and his timeline turned out eerily accurate"
          circleWord="2021"
          citation="What 2026 Looks Like (Kokotajlo, 2021)"
          cutawayImageSrc="ai2027/img/utah_datacenter.jpg"
          cutawayCaption="COMPUTE TRAJECTORY MATCHED"
          stamp={{ text: "EERILY ACCURATE", variant: "emerald" }}
          deskTheme="dark"
        />
      );

    case "a4_06_openbrain_vs_deepcent":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/pacific_asia_map.jpg"
          kicker="GEOPOLITICAL AI ARMS RACE"
          headline="OPENBRAIN (USA) VS. DEEPCENT (CHINA)"
          subtitle="A high-stakes trans-Pacific race where neither side dares blink."
          accentColor={COLORS.crimsonInk}
          statBadge={{ label: "RIVALRY", value: "PACIFIC RACE" }}
          stops={[
            {
              id: "openbrain",
              label: "SILICON VALLEY · OPENBRAIN",
              sublabel: "US FRONTIER LAB",
              lat: 37.38,
              lon: -122.08,
              zoom: 2.65,
              color: COLORS.cyanTrace,
              photoSrc: "ai2027/img/silicon_valley_aerial.jpg",
              labelOffset: { dx: -280, dy: -60 },
            },
            {
              id: "deepcent",
              label: "BEIJING · DEEPCENT",
              sublabel: "RIVAL NATIONAL LAB",
              lat: 39.9,
              lon: 116.4,
              zoom: 2.65,
              color: COLORS.crimsonInk,
              photoSrc: "ai2027/img/beijing_skyline.jpg",
            },
          ]}
        />
      );

    case "a4_07_2026_anxiety_private":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="INSIDE THE SCENARIO · LATE 2026 – EARLY 2027"
          headline="WHITE-COLLAR ANXIETY &"
          highlightPhrase="MODELS KEPT PRIVATE"
          subtitle="OpenBrain builds a continually learning model behind closed doors."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/utah_datacenter.jpg" },
            { type: "video", src: "ai2027/video/datacenter_racks_deep.mp4" },
            { type: "image", src: "ai2027/img/silicon_valley_aerial.jpg" },
          ]}
          stamp={{ text: "INTERNAL ONLY · 2027", variant: "crimson", appearFrac: 0.45 }}
        />
      );

    case "a4_08_100k_coding_agents":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="parallel-agents"
          phaseHint="early"
          kicker="SPRING 2027 · IN THE SCENARIO"
          headline="HUNDREDS OF THOUSANDS OF CODING AGENTS"
          subtitle="Human researchers sleep at night and wake up to a full week of breakthroughs."
          backdropVideoSrc="ai2027/video/terminal_count_sim.mp4"
          secondaryVideoSrc="ai2027/video/cimon_ai_assistant.mp4"
        />
      );

    case "a4_09_50x_speed":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SUMMER → AUTUMN 2027"
          headline="1 NIGHT = 1 WEEK →"
          highlightPhrase="AGI BY SUMMER"
          subtitle="And by autumn, an even faster superhuman AI researcher emerges."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/city_hyperlapse.mp4" },
            { type: "video", src: "ai2027/video/nasa_eng_team.mp4" },
            { type: "video", src: "ai2027/video/datacenter_corridor.mp4" },
          ]}
          stats={[
            { label: "NIGHTLY PROGRESS", value: "1 WEEK / NIGHT", appearFrac: 0.15, color: COLORS.tungstenBright },
            { label: "AUTUMN 2027", value: "SUPERHUMAN R&D", appearFrac: 0.55, color: COLORS.crimsonInk },
          ]}
        />
      );

    case "a4_10_blind_spot_race":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="parallel-agents"
          phaseHint="late"
          kicker="THE HUMAN BLIND SPOT"
          headline="DIGITAL RESEARCHERS THINKING 50x FASTER"
          subtitle="Humans lose the ability to follow what the machine is doing inside — yet rivalry keeps everyone racing."
          backdropVideoSrc="ai2027/video/cimon_ai_assistant.mp4"
        />
      );

    case "a4_11_two_endings_split":
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="two-endings-fork"
          phaseHint="early"
          kicker="TWO COMPLETELY DIFFERENT ENDINGS"
          headline="ENDING 1: HIT THE BRAKES AT THE CLIFF"
          subtitle="Leaders realize how close they are, verify safety, and reach a global agreement."
          backdropVideoSrc="ai2027/video/earth_orbit_4k.mp4"
        />
      );

    case "a4_12_2030_loss_control":
    default:
      return (
        <Metaphor2DScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="two-endings-fork"
          phaseHint="late"
          kicker="THE ALTERNATIVE TRAJECTORY"
          headline="ENDING 2: BY 2030, HUMANITY LOSES CONTROL"
          subtitle="When safety corners get cut in an unstoppable race, control never comes back."
          backdropVideoSrc="ai2027/video/nuclear_plant_aerial.mp4"
        />
      );
  }
};
