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
          headline="2027: THE WILDEST YEAR IN"
          highlightPhrase="MODERN HISTORY"
          subtitle="Not a new war. Not a sudden market crash — something far faster."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/supercomputer_hall.mp4", courtesy: "COURTESY: NASA AMES COMPUTE" },
            { type: "image", src: "ai2027/img/nyse_entrance.jpg" },
            { type: "video", src: "ai2027/video/earth_night_lights.mp4", courtesy: "COURTESY: NASA ARCHIVE" },
          ]}
          stats={[{ label: "INFLECTION", value: "2027", appearFrac: 0.15, color: COLORS.tungstenBright }]}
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
          subtitle="Autonomous agents now operate screens, files, and workflows directly."
          accentColor={COLORS.cyanTrace}
          cuts={[
            { type: "video", src: "ai2027/video/control_room_screens.mp4" },
            { type: "video", src: "ai2027/video/innovation_desk.mp4" },
            { type: "video", src: "ai2027/video/vscode_ai_agent.mp4" },
          ]}
          pip={{
            imageSrc: "ai2027/img/code_monitor_screen.jpg",
            caption: "AGENTIC SCREEN EXECUTION",
            appearFrac: 0.42,
            side: "right",
          }}
        />
      );

    case "a1_03_century_progress":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="EXPONENTIAL SCIENCE"
          headline="10 YEARS PACKING"
          highlightPhrase="A CENTURY OF PROGRESS"
          subtitle="Self-improving code finishing hours of expert work without a human lifting a finger."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/laser_cleanroom.mp4" },
            { type: "video", src: "ai2027/video/cleanroom_satellite_tech.mp4" },
            { type: "video", src: "ai2027/video/datacenter_power_tour.mp4" },
          ]}
          stats={[
            { label: "COMPRESSION", value: "100 YRS / 10 YRS", appearFrac: 0.35, color: COLORS.tungstenBright },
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
          backdropVideoSrc="ai2027/video/stock_exchange_floor.mp4"
          pipImageSrc="ai2027/img/trading_floor_cbot.jpg"
          pipCaption="ADVANCED ECONOMIES AT 60%"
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
          kicker="VIRAL CLIP #1 · WEEKEND STORY"
          headline="A CASUAL REEL EXPLODES HIS INBOX"
          subtitle="Scooter through sunlit streets, laughing at dinner — friends rush to congratulate him."
          backdropVideoSrc="ai2027/video/tbilisi_street_life.mp4"
          phones={[
            {
              label: "STORY · LIVE",
              handle: "@weekend_vibes",
              videoSrc: "ai2027/video/scooter_street.mp4",
              cutVideoSrc: "ai2027/video/tbilisi_street_life.mp4",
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
          kicker="VIRAL CLIP #2 · LIVING ROOM DRAMA"
          headline="MOTHER SHOUTING, TEARS, WALKING OUT"
          subtitle="Shared millions of times as raw real-life family conflict caught on camera."
          backdropVideoSrc="ai2027/video/night_aerial_city.mp4"
          phones={[
            {
              label: "TRENDING",
              handle: "@daily_drama_clips",
              videoSrc: "ai2027/video/living_room_home.mp4",
              cutVideoSrc: "ai2027/video/cityscape_dusk.mp4",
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
          headline="NEITHER OF THOSE PEOPLE EXISTS"
          subtitle="Every tear, every shadow, every blink looks completely real."
          stamp={{ text: "0 REAL HUMANS", appearFrac: 0.42 }}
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
              videoSrc: "ai2027/video/living_room_home.mp4",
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
          kicker="VERIFICATION THRESHOLD CROSSED"
          headline="TYPED INTO A MACHINE 10 SECONDS AGO"
          subtitle="Average viewers scrolling online can no longer separate reality from synthesis."
          stamp={{ text: "100% AI GENERATED", appearFrac: 0.2 }}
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
              videoSrc: "ai2027/video/airport_crowd.mp4",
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
          kicker="REWIND TO 2023"
          headline="MELTED FACES &"
          highlightPhrase="NIGHTMARE HANDS"
          subtitle="Remember the famous 2023 AI video of Will Smith eating spaghetti?"
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "image", src: "ai2027/img/glitched_spaghetti_2023.jpg", courtesy: "ARCHIVE: 2023 AI VIDEO BENCHMARK" },
            { type: "image", src: "ai2027/img/cinema_camera_studio.jpg" },
            { type: "image", src: "ai2027/img/glitched_spaghetti_2023.jpg" },
          ]}
          stamp={{ text: "2023 · LAUGHABLE GLITCH", variant: "crimson", appearFrac: 0.36 }}
        />
      );

    case "a1_11_2026_realism":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="SAME PROMPT · 2026"
          headline="CRISP LIGHTING &"
          highlightPhrase="CINEMA REALISM"
          subtitle="Everyone said Hollywood was safe for 20 years. Then 2026 arrived."
          accentColor={COLORS.cyanTrace}
          cuts={[{ type: "video", src: "ai2027/video/spaghetti_cooking.mp4" }]}
          splitCompare={{
            leftLabel: "2023 GLITCH",
            leftSrc: "ai2027/img/glitched_spaghetti_2023.jpg",
            leftType: "image",
            rightLabel: "2026 REALISM",
            rightSrc: "ai2027/video/spaghetti_cooking.mp4",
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
          headline="BARELY 3 YEARS SEPARATED"
          highlightPhrase="GLITCH FROM CINEMA"
          subtitle="And synthetic video is only the surface layer."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "image", src: "ai2027/img/spaghetti_real.jpg" },
            { type: "video", src: "ai2027/video/tbilisi_street_life.mp4" },
          ]}
          stats={[{ label: "ELAPSED TIME", value: "36 MONTHS", appearFrac: 0.25, color: COLORS.tungstenBright }]}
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
          headline="THE MOMENT THE"
          highlightPhrase="RULES OF THE ECONOMY BROKE"
          subtitle="Inside real computers and real labor markets, everything quietly shifted."
          accentColor={COLORS.crimsonInk}
          cuts={[
            { type: "video", src: "ai2027/video/stock_exchange_floor.mp4" },
            { type: "video", src: "ai2027/video/datacenter_corridor.mp4" },
            { type: "video", src: "ai2027/video/office_collab_india.mp4" },
          ]}
        />
      );
  }
};
