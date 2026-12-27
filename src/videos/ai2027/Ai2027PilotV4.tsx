import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COLORS, DocAtmosphere, TransitionDeck } from "../../lib/nitish-doc";
import type { TransitionSceneItem } from "../../lib/nitish-doc";
import { ChartMotion2D } from "./components/ChartMotion2D";
import {
  AiPromptBoxV4,
  AuthenticPressCard,
  DualAiStampReveal,
  FullBleedVideoShot,
  HardBlackReset,
  VerticalPhoneReelV4,
  YouTubeCommentsOverlay,
} from "./components/v4/DhruvV4Kit";
import { getAi2027Beat } from "./timeline";

export const AI2027_PILOT_V4_FRAMES = 8548; // Exact end of Act 1 (142.467s @ 60 fps)

const LocalScope: React.FC<{
  localFrame: number;
  durationFrames: number;
  children: React.ReactNode;
}> = ({ localFrame, durationFrames, children }) => {
  const globalFrame = useCurrentFrame();
  const safeDur = Math.max(1, durationFrames);
  const clamped = Math.max(0, Math.min(safeDur - 1, localFrame));
  return (
    <Sequence from={globalFrame - clamped} durationInFrames={safeDur} layout="none">
      {children}
    </Sequence>
  );
};

export interface Ai2027PilotV4Props {
  withAudio?: boolean;
}

/**
 * Clause-synced Act 1 V4 Pilot (0:00 - 2:22, 100% English audience, 100% moving MP4 cinema).
 * Every spoken phrase (c000-c054) gets its own bespoke visual shot — avg 2-4s cuts,
 * ~80% zero-text full-bleed framing, authentic white press card, true 9:16 vertical phone reels,
 * full-screen 16:9 multi-shot family drama, YouTube comments over real Will Smith 2023,
 * live prompt-typing box, circular red AI GENERATED stamps, and Film Burn flashes.
 */
export const buildAct1V4Scenes = (): TransitionSceneItem[] => {
  const imfBeat = getAi2027Beat("a1_04_imf_tsunami");

  const scenes: TransitionSceneItem[] = [
    // c000 (0.00 - 4.78s): "2027 could be the wildest, most disruptive year in modern human history."
    {
      id: "v4_01_monolith",
      startFrame: 0,
      endFrame: 287,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_01_monolith.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.08}
          bareWord={{ text: "2027", font: "serif", size: 168, position: "center", appearLocal: 16 }}
        />
      ),
    },
    // c001 (4.78 - 6.10s): "Not because of a new war,"
    {
      id: "v4_02_war",
      startFrame: 287,
      endFrame: 366,
      transitionIn: "flash-cut",
      transitionFrames: 8,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_02_war_chaos.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.15}
          scaleTo={1.21}
        />
      ),
    },
    // c002 (6.10 - 8.32s): "not because of a sudden stock market crash,"
    {
      id: "v4_03_stocks",
      startFrame: 366,
      endFrame: 499,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_03_stock_crash.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.08}
        />
      ),
    },
    // c003 (8.32 - 10.80s): "because for the first time, AI is crossing the line from a tool"
    {
      id: "v4_04_typing",
      startFrame: 499,
      endFrame: 648,
      transitionIn: "zoom-punch",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/typing_keyboard.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.08}
        />
      ),
    },
    // c004 (10.80 - 13.70s): "you type prompts into"
    {
      id: "v4_05_prompt",
      startFrame: 648,
      endFrame: 822,
      transitionIn: "cut",
      render: (lf, d) => (
        <AiPromptBoxV4
          backdropVideoSrc="ai2027/video/developer_workspace.mp4"
          promptText="Analyze Q4 finances, draft the deck, and email the team"
          localFrame={lf}
          durationFrames={d}
        />
      ),
    },
    // c005 (13.70 - 16.97s): "to an independent digital worker that operates your computer,"
    {
      id: "v4_06_digital_worker",
      startFrame: 822,
      endFrame: 1018,
      transitionIn: "flash-cut",
      transitionFrames: 8,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_04_digital_worker.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.09}
        />
      ),
    },
    // c006 (16.97 - 22.55s): "improves its own code, and finishes hours of expert work without waiting for a human"
    {
      id: "v4_07_nesting_dolls",
      startFrame: 1018,
      endFrame: 1353,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_05_nesting_dolls.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.08}
          bareWord={{ text: "100×", font: "serif", size: 120, position: "top-center", appearLocal: 70 }}
        />
      ),
    },
    // c008 (22.55 - 27.62s): "next 10 years could pack in a century of scientific progress,"
    {
      id: "v4_08_window_future",
      startFrame: 1353,
      endFrame: 1657,
      transitionIn: "zoom-punch",
      transitionFrames: 12,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_06_window_future.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.07}
          bareWord={{ text: "100 YEARS", font: "serif", size: 84, position: "bottom-right", appearLocal: 95 }}
        />
      ),
    },
    // c009 (27.62 - 33.18s): "and the head of the IMF already called what is heading toward the global job market a tsunami,"
    {
      id: "v4_09_imf_press",
      startFrame: 1657,
      endFrame: 1991,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <AuthenticPressCard
          backdropVideoSrc="ai2027/video/control_room_screens.mp4"
          localFrame={lf}
          durationFrames={d}
          theme="light"
          outlet="IMF / REUTERS"
          dateTag="GLOBAL ECONOMY BRIEF"
          headline="AI Will Hit the Global Labor Market Like a Tsunami"
          bodyBefore="Managing Director Kristalina Georgieva warned policymakers that"
          highlightPhrase="40% of jobs worldwide and 60% in advanced economies"
          bodyAfter="face major disruption as autonomous systems accelerate."
          highlightStartFrac={0.22}
          portraitSrc="ai2027/img/kristalina_portrait.jpg"
        />
      ),
    },
    // c010-c012 (33.18 - 39.32s): "warning that 40% of jobs worldwide and 60% in advanced economies..."
    {
      id: "v4_10_imf_chart",
      startFrame: 1991,
      endFrame: 2359,
      transitionIn: "zoom-punch",
      transitionFrames: 10,
      render: (lf, d) => (
        <ChartMotion2D
          beat={imfBeat}
          localFrame={lf}
          durationFrames={d}
          variant="imf-split-bar"
          kicker="IMF ANALYSIS"
          title="GLOBAL JOB EXPOSURE TO AI"
          backdropVideoSrc="ai2027/video/night_aerial_city.mp4"
        />
      ),
    },
    // a1_04b (39.32 - 45.65s): Real IMF soundbite
    {
      id: "v4_11_sb_imf",
      startFrame: 2359,
      endFrame: 2738,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/sb_01_imf_warning.mp4"
          localFrame={lf}
          durationFrames={d}
          isSoundbite
          soundbiteSpeaker="Kristalina Georgieva"
          soundbiteRole="IMF Managing Director"
          courtesy="IMF / WEF ARCHIVE"
        />
      ),
    },
    // Hard black reset (0.30s — identical to Dhruv's 0:44 boom reset!)
    {
      id: "v4_12_black_reset",
      startFrame: 2738,
      endFrame: 2756,
      transitionIn: "cut",
      render: () => <HardBlackReset />,
    },
    // c013-c014 (45.93 - 48.25s): "Over the next 12 months, how people work,"
    {
      id: "v4_13_next12_work",
      startFrame: 2756,
      endFrame: 2895,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/office_collab_india.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.04}
          scaleTo={1.10}
          bareWord={{ text: "12 MONTHS", font: "serif", size: 88, position: "top-left", appearLocal: 4 }}
        />
      ),
    },
    // c015 (48.25 - 49.30s): "how kids learn,"
    {
      id: "v4_14_next12_kids",
      startFrame: 2895,
      endFrame: 2958,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_12_kids_learning.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.08}
        />
      ),
    },
    // c016 (49.30 - 51.30s): "and how entire industries make money"
    {
      id: "v4_15_next12_money",
      startFrame: 2958,
      endFrame: 3078,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/supercomputer_hall.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.08}
        />
      ),
    },
    // c017 (51.30 - 54.25s): "is about to change faster than most of us are prepared for."
    {
      id: "v4_16_next12_fast",
      startFrame: 3078,
      endFrame: 3255,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/city_hyperlapse.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.10}
        />
      ),
    },
    // c018-c019 (54.25 - 59.52s): "...picture two short clips scrolling across your phone right now."
    {
      id: "v4_17_scroll_phone",
      startFrame: 3255,
      endFrame: 3571,
      transitionIn: "zoom-punch",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_11_thumb_scroll.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.09}
        />
      ),
    },
    // c020-c022 (59.52 - 65.08s): "In the first clip... a girl riding a scooter through sunlit streets,"
    {
      id: "v4_18_phone1_scooter",
      startFrame: 3571,
      endFrame: 3905,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <VerticalPhoneReelV4
          videoSrc="ai2027/video/flow_a1_07_scooter.mp4"
          localFrame={lf}
          durationFrames={d}
          handle="@maya.stories"
          caption="Sunday ride through town"
        />
      ),
    },
    // c023-c024 (65.08 - 67.90s): "laughing across a restaurant table, posing for photos."
    {
      id: "v4_19_phone1_dinner",
      startFrame: 3905,
      endFrame: 4074,
      transitionIn: "cut",
      render: (lf, d) => (
        <VerticalPhoneReelV4
          videoSrc="ai2027/video/flow_a1_08_phone_dinner.mp4"
          localFrame={lf}
          durationFrames={d}
          handle="@maya.stories"
          caption="Best evening ever"
        />
      ),
    },
    // c025-c026 (67.90 - 72.73s): "Within minutes, his inbox explodes with friends congratulating him on his new girlfriend."
    {
      id: "v4_20_phone1_dms",
      startFrame: 4074,
      endFrame: 4364,
      transitionIn: "cut",
      render: (lf, d) => (
        <VerticalPhoneReelV4
          videoSrc="ai2027/video/flow_a1_08_phone_dinner.mp4"
          localFrame={lf}
          durationFrames={d}
          handle="@maya.stories"
          caption="Weekend recap"
          dmPopups={[
            { sender: "Ryan", text: "Wait who is she?! Congrats man!", appearFrac: 0.14 },
            { sender: "Chloe", text: "New girlfriend?? She's gorgeous!", appearFrac: 0.36 },
            { sender: "Sam", text: "When are we finally meeting her?", appearFrac: 0.58 },
          ]}
          sidePost={{
            author: "Alex Mercer",
            handle: "@alexm_dev",
            text: "Posted a 10-second weekend story as a test and my inbox literally exploded with friends congratulating me on my new girlfriend.",
            appearFrac: 0.10,
          }}
        />
      ),
    },
    // c027-c029 (72.73 - 77.05s): "In the second clip, a tense family drama plays out in a living room: a mother shouting,"
    {
      id: "v4_21_drama_wide",
      startFrame: 4364,
      endFrame: 4623,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_09a_drama_wide.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.05}
        />
      ),
    },
    // c030 (77.05 - 78.55s): "a daughter-in-law in tears,"
    {
      id: "v4_22_drama_closeup",
      startFrame: 4623,
      endFrame: 4713,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_09b_drama_closeup.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.07}
        />
      ),
    },
    // c031 (78.55 - 82.12s): "a husband quietly walking out the door instead of stepping in."
    {
      id: "v4_23_drama_walkout",
      startFrame: 4713,
      endFrame: 4927,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_10_drama_walkout.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.05}
        />
      ),
    },
    // c032 (82.12 - 82.93s): "Every tear,"
    {
      id: "v4_24_every_tear",
      startFrame: 4927,
      endFrame: 4976,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_09b_drama_closeup.mp4"
          localFrame={lf}
          durationFrames={d}
          punchEntry={false}
          scaleFrom={1.22}
          scaleTo={1.26}
        />
      ),
    },
    // c033 (82.93 - 83.80s): "every shadow,"
    {
      id: "v4_25_every_shadow",
      startFrame: 4976,
      endFrame: 5028,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_07_scooter.mp4"
          localFrame={lf}
          durationFrames={d}
          punchEntry={false}
          verticalFrame
          scaleFrom={1.02}
          scaleTo={1.06}
        />
      ),
    },
    // c034 (83.80 - 86.18s): "every blink looks completely real."
    {
      id: "v4_26_every_blink",
      startFrame: 5028,
      endFrame: 5171,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/flow_a1_08_phone_dinner.mp4"
          localFrame={lf}
          durationFrames={d}
          punchEntry={false}
          verticalFrame
          scaleFrom={1.02}
          scaleTo={1.06}
        />
      ),
    },
    // c036-c038 (86.18 - 92.50s): "Here is the twist: neither of those people exists. Both clips are 100% AI generated."
    {
      id: "v4_27_ai_twist",
      startFrame: 5171,
      endFrame: 5550,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <DualAiStampReveal
          leftVideoSrc="ai2027/video/flow_a1_07_scooter.mp4"
          rightVideoSrc="ai2027/video/flow_a1_09b_drama_closeup.mp4"
          localFrame={lf}
          durationFrames={d}
          stampText={"100% AI\nGENERATED"}
          stampAtFrac={0.18}
        />
      ),
    },
    // c039 (92.50 - 96.40s): "...an average person scrolling online can no longer tell what is real"
    {
      id: "v4_28_cant_tell",
      startFrame: 5550,
      endFrame: 5784,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/cityscape_dusk.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.10}
        />
      ),
    },
    // c040 (96.40 - 100.42s): "and what was typed into a machine 10 seconds ago."
    {
      id: "v4_29_typed_10s",
      startFrame: 5784,
      endFrame: 6025,
      transitionIn: "cut",
      render: (lf, d) => (
        <AiPromptBoxV4
          backdropVideoSrc="ai2027/video/flow_a1_07_scooter.mp4"
          promptText="Young woman smiling on a pastel scooter through sunlit trees, golden hour..."
          localFrame={lf}
          durationFrames={d}
        />
      ),
    },
    // c041-c044 (100.42 - 110.85s): "Remember the famous 2023 AI video of Will Smith eating spaghetti?"
    {
      id: "v4_30_ws_2023",
      startFrame: 6025,
      endFrame: 6651,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/willsmith_2023.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.14}
          bareWord={{ text: "2023", font: "mono", size: 78, position: "top-left", appearLocal: 14 }}
          courtesy="2023 MODELSCOPE BENCHMARK"
        />
      ),
    },
    // c045 (110.85 - 115.40s): "The entire internet laughed and said Hollywood had nothing to worry about for 20 years."
    {
      id: "v4_31_ws_comments",
      startFrame: 6651,
      endFrame: 6924,
      transitionIn: "cut",
      render: (lf, d) => (
        <YouTubeCommentsOverlay
          videoSrc="ai2027/video/willsmith_2023.mp4"
          localFrame={lf}
          durationFrames={d}
          comments={[
            {
              author: "@filmgeek_uk",
              timeAgo: "3 years ago",
              text: "bro has like 11 fingers, Hollywood is safe for 20 years lol",
              likes: "12K",
              appearFrac: 0.06,
            },
            {
              author: "@sarahj_creates",
              timeAgo: "3 years ago",
              text: "it will take ages for AI to make anything remotely realistic",
              likes: "8.4K",
              appearFrac: 0.30,
            },
            {
              author: "@devon_m",
              timeAgo: "3 years ago",
              text: "maybe my grandkids will finally see a watchable AI movie",
              likes: "4.1K",
              appearFrac: 0.54,
            },
          ]}
        />
      ),
    },
    // c046-c049 (115.40 - 119.30s): "Now look at the exact same prompts generated in 2026..."
    {
      id: "v4_32_ws_2026",
      startFrame: 6924,
      endFrame: 7158,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/willsmith_2026.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.07}
          bareWord={{ text: "2026", font: "mono", size: 78, position: "top-left", appearLocal: 6 }}
        />
      ),
    },
    // 2023 vs 2026 50/50 side-by-side live moving split (119.30 - 122.68s)
    {
      id: "v4_33_ws_split",
      startFrame: 7158,
      endFrame: 7361,
      transitionIn: "cut",
      render: (lf, d) => (
        <AbsoluteFill style={{ display: "flex", flexDirection: "row", backgroundColor: "#000" }}>
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <FullBleedVideoShot
              src="ai2027/video/willsmith_2023.mp4"
              localFrame={lf}
              durationFrames={d}
              punchEntry={false}
              bareWord={{ text: "2023", font: "mono", size: 58, position: "top-center", appearLocal: 0 }}
            />
          </div>
          <div style={{ width: 6, backgroundColor: "#F0C060", zIndex: 10 }} />
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <FullBleedVideoShot
              src="ai2027/video/willsmith_2026.mp4"
              localFrame={lf}
              durationFrames={d}
              punchEntry={false}
              bareWord={{ text: "2026", font: "mono", size: 58, position: "top-center", appearLocal: 0 }}
            />
          </div>
        </AbsoluteFill>
      ),
    },
    // a1_11b (122.68 - 127.43s): Real 2026 AI video demo with original audio
    {
      id: "v4_34_sb_ai2026",
      startFrame: 7361,
      endFrame: 7646,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/sb_02_ai_video_2026.mp4"
          localFrame={lf}
          durationFrames={d}
          isSoundbite
          soundbiteSpeaker="2026 AI Video Demo"
          soundbiteRole="Original Generated Audio"
        />
      ),
    },
    // c050 (127.43 - 131.90s): "Barely three years separated a laughable glitch from cinema-grade realism."
    {
      id: "v4_35_spy_demo",
      startFrame: 7646,
      endFrame: 7914,
      transitionIn: "flash-cut",
      transitionFrames: 8,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/ai_demo_spy_2026.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.09}
          bareWord={{ text: "3 YEARS", font: "serif", size: 112, position: "bottom-center", appearLocal: 16 }}
        />
      ),
    },
    // c051-c052 (131.90 - 137.52s): "And videos are just the appetizer. Because what AI quietly started doing inside real computers"
    {
      id: "v4_36_appetizer",
      startFrame: 7914,
      endFrame: 8251,
      transitionIn: "zoom-punch",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/datacenter_corridor.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.0}
          scaleTo={1.10}
        />
      ),
    },
    // c053 (137.52 - 139.12s): "and inside real job markets"
    {
      id: "v4_37_markets",
      startFrame: 8251,
      endFrame: 8347,
      transitionIn: "cut",
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/night_aerial_city.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.04}
          scaleTo={1.12}
        />
      ),
    },
    // c054 (139.12 - 142.47s): "is the exact moment the rules of the economy broke."
    {
      id: "v4_38_rules_broke",
      startFrame: 8347,
      endFrame: AI2027_PILOT_V4_FRAMES,
      transitionIn: "flash-cut",
      transitionFrames: 10,
      render: (lf, d) => (
        <FullBleedVideoShot
          src="ai2027/video/earth_orbit_4k.mp4"
          localFrame={lf}
          durationFrames={d}
          scaleFrom={1.02}
          scaleTo={1.10}
          bareWord={{ text: "ACT I", font: "serif", size: 112, position: "center", appearLocal: 68 }}
        />
      ),
    },
  ];

  return scenes.map((s) => ({
    ...s,
    render: (lf, d) => (
      <LocalScope localFrame={lf} durationFrames={d}>
        {s.render(lf, d)}
      </LocalScope>
    ),
  }));
};

export const Ai2027PilotV4: React.FC<Ai2027PilotV4Props> = ({ withAudio = true }) => {
  const wrapped = buildAct1V4Scenes();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian, overflow: "hidden" }}>
      {withAudio !== false && <Audio src={staticFile("ai2027/mix.wav")} />}
      <TransitionDeck scenes={wrapped} defaultTransitionFrames={10} />
      <DocAtmosphere
        grainSrc="ai2027/img/film_grain.png"
        grainOpacity={0.036}
        vignetteStrength={0.14}
        dustCount={10}
        warmGlow={0.06}
      />
    </AbsoluteFill>
  );
};
