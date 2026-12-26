import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  ChartMotion2D,
  MapFlyover2D,
  PhoneReelScene,
} from "../components";
import type { Ai2027Beat } from "../timeline";

export const renderAct1Beat = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  switch (beat.id) {
    case "a1_01_2027_hook":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          ribbon={{ label: "COMING UP NEXT", sublabel: "2027 DISRUPTION" }}
          kicker="SPECIAL INVESTIGATION"
          headline="2027:"
          highlightPhrase="THE WILDEST YEAR"
          accentColor={COLORS.crimsonInk}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/metaphor_black_spire.jpg" },
            { type: "video", src: "ai2027/video/supercomputer_hall.mp4", courtesy: "COURTESY: NASA AMES COMPUTE" },
            { type: "video", src: "ai2027/video/earth_night_lights.mp4", courtesy: "COURTESY: NASA ARCHIVE" },
          ]}
        />
      );

    case "a1_02_digital_worker":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="PARADIGM CROSSING"
          headline="FROM CHAT TOOL TO"
          highlightPhrase="DIGITAL WORKER"
          accentColor={COLORS.cyanTrace}
          headlineVariant="hero-center"
          cuts={[
            { type: "video", src: "ai2027/video/control_room_screens.mp4" },
            { type: "video", src: "ai2027/video/innovation_desk.mp4" },
            { type: "image", src: "ai2027/img/code_monitor_screen.jpg" },
          ]}
        />
      );

    case "a1_03_century_progress":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="EXPONENTIAL SCIENCE"
          headline="100 YEARS IN"
          highlightPhrase="10 YEARS"
          accentColor={COLORS.tungstenBright}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/metaphor_nesting_dolls.jpg" },
            { type: "video", src: "ai2027/video/laser_cleanroom.mp4" },
            { type: "image", src: "ai2027/img/metaphor_window_future.jpg" },
          ]}
        />
      );

    case "a1_04_imf_tsunami":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="imf-split-bar"
          kicker="INTERNATIONAL MONETARY FUND WARNING"
          title="THE GLOBAL JOB MARKET TSUNAMI"
          subtitle="40% of jobs worldwide and 60% in advanced economies sit directly in its path."
          backdropImageSrc="ai2027/img/metaphor_wall_street_floor.jpg"
        />
      );

    case "a1_04b_sb_imf_warning":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isSoundbite
          soundbiteSpeaker={beat.soundbite?.speaker ?? "Kristalina Georgieva · IMF Managing Director"}
          soundbiteSource={beat.soundbite?.sourceLabel ?? "COURTESY: IMF / WEF ARCHIVE"}
          cuts={[
            {
              type: "video",
              src: beat.soundbite?.videoSrc ?? "ai2027/video/sb_01_imf_warning.mp4",
            },
          ]}
        />
      );

    case "a1_05_next_12_months":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/world_satellite.jpg"
          kicker="THE NEXT 12 MONTHS"
          headline="WORK, SCHOOL & INDUSTRIES REWRITTEN"
          subtitle="If it sounds exaggerated, look at two viral clips scrolling across phones right now."
          accentColor={COLORS.tungstenBright}
          statBadge={{ label: "HORIZON", value: "12 MONTHS" }}
          stops={[
            {
              id: "nyc",
              label: "NEW YORK · WORKFORCE",
              sublabel: "WHITE-COLLAR SHIFT",
              lat: 40.71,
              lon: -74.0,
              zoom: 2.65,
              color: COLORS.crimsonInk,
              photoSrc: "ai2027/img/nyse_entrance.jpg",
            },
            {
              id: "london",
              label: "EUROPE · EDUCATION",
              sublabel: "HOW KIDS LEARN",
              lat: 51.5,
              lon: -0.12,
              zoom: 2.7,
              color: COLORS.tungstenBright,
              photoSrc: "ai2027/img/university_lecture_hall.jpg",
            },
            {
              id: "tokyo",
              label: "GLOBAL · INDUSTRIES",
              sublabel: "ENTIRE MARKETS TRANSFORM",
              lat: 35.68,
              lon: 139.69,
              zoom: 2.65,
              color: COLORS.cyanTrace,
              photoSrc: "ai2027/img/server_room_racks.jpg",
              labelOffset: { dx: -260, dy: -60 },
            },
          ]}
        />
      );

    case "a1_06_phone_clip_one":
      return (
        <PhoneReelScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mode="single-left"
          kicker="VIRAL CLIP #1"
          headline="WEEKEND STORY EXPLODES HIS INBOX"
          backdropVideoSrc="ai2027/video/cityscape_dusk.mp4"
          phones={[
            {
              label: "STORY · LIVE",
              handle: "@weekend_vibes",
              videoSrc: "ai2027/video/scooter_street.mp4",
              caption: "Sunday rides & cafe laughs ☀️🛵",
              likesText: "18.4K VIEWS · 247 REPLIES",
              dmNotifications: [
                { sender: "Rohan", text: "Wait who is she?! Congrats bro!! 🔥", appearFrac: 0.42 },
                { sender: "Maya", text: "OMG new girlfriend?! So cute!", appearFrac: 0.62 },
              ],
            },
          ]}
        />
      );

    case "a1_07_phone_clip_two":
      return (
        <PhoneReelScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mode="single-left"
          kicker="VIRAL CLIP #2"
          headline="LIVING ROOM FAMILY DRAMA"
          backdropVideoSrc="ai2027/video/night_aerial_city.mp4"
          phones={[
            {
              label: "TRENDING",
              handle: "@daily_drama_clips",
              imageSrc: "ai2027/img/metaphor_living_room_drama.jpg",
              caption: "Nobody stepped in when she started crying...",
              likesText: "1.9M VIEWS · 41K SHARES",
              dmNotifications: [
                { sender: "Viral Feed", text: "41,200 shares in 3 hours", appearFrac: 0.45 },
              ],
            },
          ]}
        />
      );

    case "a1_08_100pct_ai":
      return (
        <PhoneReelScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mode="twist-reveal"
          kicker="THE PLOT TWIST"
          headline="NEITHER PERSON EXISTS"
          stamp={{ text: "0 REAL HUMANS", appearFrac: 0.36 }}
          backdropVideoSrc="ai2027/video/night_aerial_city.mp4"
          phones={[
            {
              label: "CLIP #1",
              handle: "@weekend_vibes",
              videoSrc: "ai2027/video/scooter_street.mp4",
              caption: "Synthetic lighting & motion",
              likesText: "SYNTHETIC · 100%",
            },
            {
              label: "CLIP #2",
              handle: "@daily_drama_clips",
              imageSrc: "ai2027/img/metaphor_living_room_drama.jpg",
              caption: "Synthetic micro-expressions",
              likesText: "SYNTHETIC · 100%",
            },
          ]}
        />
      );

    case "a1_09_real_vs_fake":
      return (
        <PhoneReelScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mode="dual"
          kicker="10 SECONDS AGO"
          headline="REAL OR 100% GENERATED?"
          stamp={{ text: "100% AI GENERATED", appearFrac: 0.18 }}
          backdropVideoSrc="ai2027/video/cityscape_dusk.mp4"
          phones={[
            {
              label: "10s PROMPT",
              handle: "GENERATOR A",
              videoSrc: "ai2027/video/scooter_street.mp4",
              caption: "Prompt -> photorealistic human",
              likesText: "INDISTINGUISHABLE",
            },
            {
              label: "10s PROMPT",
              handle: "GENERATOR B",
              imageSrc: "ai2027/img/metaphor_living_room_drama.jpg",
              caption: "Prompt -> emotional drama",
              likesText: "INDISTINGUISHABLE",
            },
          ]}
        />
      );

    case "a1_10_2023_spaghetti":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="REWIND · 2023"
          headline="WILL SMITH"
          highlightPhrase="2023"
          accentColor={COLORS.crimsonInk}
          headlineVariant="hero-center"
          cuts={[
            { type: "video", src: "ai2027/video/willsmith_2023.mp4", courtesy: "ARCHIVE: 2023 MODELSCOPE AI BENCHMARK" },
          ]}
        />
      );

    case "a1_11_2026_realism":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SAME PROMPT"
          headline="2023 → 2026"
          accentColor={COLORS.cyanTrace}
          headlineVariant="hero-center"
          cuts={[{ type: "video", src: "ai2027/video/willsmith_2026.mp4" }]}
          splitCompare={{
            mode: "side-by-side",
            leftLabel: "2023",
            leftSrc: "ai2027/video/willsmith_2023.mp4",
            leftType: "video",
            rightLabel: "2026",
            rightSrc: "ai2027/video/willsmith_2026.mp4",
            rightType: "video",
          }}
        />
      );

    case "a1_11b_sb_ai_video_2026":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isSoundbite
          soundbiteSpeaker={beat.soundbite?.speaker ?? "2026 Generative AI Video Showcase"}
          soundbiteSource={beat.soundbite?.sourceLabel ?? "2026 AI VIDEO DEMO · ORIGINAL AUDIO"}
          cuts={[
            {
              type: "video",
              src: beat.soundbite?.videoSrc ?? "ai2027/video/sb_02_ai_video_2026.mp4",
            },
          ]}
        />
      );

    case "a1_12_3_years_appetizer":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="JUST THE APPETIZER"
          headline="36 MONTHS"
          highlightPhrase="TOTAL LEAP"
          accentColor={COLORS.tungstenBright}
          headlineVariant="hero-center"
          cuts={[
            { type: "video", src: "ai2027/video/willsmith_2026.mp4", courtesy: "2026 AI VIDEO BENCHMARK" },
            { type: "image", src: "ai2027/img/cinema_camera_studio.jpg" },
          ]}
        />
      );

    case "a1_13_rules_broke":
    default:
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="THE REAL EARTHQUAKE"
          headline="THE RULES"
          highlightPhrase="BROKE"
          accentColor={COLORS.crimsonInk}
          headlineVariant="hero-center"
          cuts={[
            { type: "image", src: "ai2027/img/metaphor_wall_street_floor.jpg" },
            { type: "image", src: "ai2027/img/metaphor_datacenter_aisle.jpg" },
            { type: "video", src: "ai2027/video/office_collab_india.mp4" },
          ]}
        />
      );
  }
};
