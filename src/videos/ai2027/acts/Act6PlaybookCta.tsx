import React from "react";
import { COLORS } from "../../../lib/nitish-doc";
import {
  BrollMotionScene,
  ChartMotion2D,
  EditorialPaperScene,
  MapFlyover2D,
  PlaybookCard2D,
} from "../components";
import type { Ai2027Beat } from "../timeline";

const PLAYBOOK_STEPS = ["1. STUDENTS", "2. WORKERS", "3. BUSINESS", "4. CITIZENS"];

export const renderAct6Beat = (
  beat: Ai2027Beat,
  localFrame: number,
  durationFrames: number,
): React.ReactNode => {
  switch (beat.id) {
    case "a6_01_group1_students":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 1 · STUDENTS & PARENTS"
          headline="Stop Treating AI Like a Homework Vending Machine"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={0}
          items={[
            {
              tag: "THE TRAP",
              title: "Instant Answers = Zero Retention",
              detail: "Outsourcing struggle destroys the mental muscle exams and careers test.",
              accent: COLORS.crimsonInk,
            },
            {
              tag: "THE SHIFT",
              title: "Use AI as a Socratic Coach",
              detail: "Make the model guide your reasoning instead of printing final solutions.",
              accent: "#22C55E",
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/v6_highschool_study.mp4", caption: "CLASSROOM LEARNING SHIFT" },
            { type: "video", src: "ai2027/video/v6_students_study.mp4", caption: "ACTIVE VS PASSIVE STUDY" },
          ]}
        />
      );

    case "a6_02_wharton_turkey_study":
      return (
        <MapFlyover2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          mapSrc="ai2027/img/turkey_europe_map.jpg"
          kicker="PNAS LANDMARK FIELD STUDY"
          headline="WHARTON TRACKS 1,000 MATH STUDENTS IN TURKEY"
          subtitle="Controlled field trial comparing plain ChatGPT against strict hint-giving AI coaching."
          accentColor={COLORS.tungstenBright}
          statBadge={{ label: "SAMPLE", value: "~1,000 STUDENTS" }}
          stops={[
            {
              id: "ankara",
              label: "TURKEY · FIELD TRIAL",
              sublabel: "HIGH SCHOOL MATH COHORT",
              lat: 39.93,
              lon: 32.86,
              zoom: 2.85,
              color: COLORS.tungstenBright,
              photoSrc: "ai2027/img/students_library_study.jpg",
            },
            {
              id: "istanbul",
              label: "ISTANBUL · TURKEY",
              sublabel: "PUBLISHED IN PNAS",
              lat: 41.01,
              lon: 28.98,
              zoom: 2.85,
              color: COLORS.cyanTrace,
              photoSrc: "ai2027/img/istanbul_turkey.jpg",
            },
          ]}
        />
      );

    case "a6_03_practice_48_exam_drop":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="wharton-bars"
          highlightMode="part1"
          kicker="WHARTON STUDY · PLAIN CHATGPT GROUP"
          title="+48% IN PRACTICE → -17% ON THE REAL EXAM"
          subtitle="When AI was removed for the real test, students scored 17% worse than kids who never touched AI."
          backdropVideoSrc="ai2027/video/v6_turkey_istanbul_aerial.mp4"
        />
      );

    case "a6_04_hollowed_coach_setup":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="PROCEEDINGS OF THE NATIONAL ACADEMY OF SCIENCES"
          editionTag="WHARTON FIELD EXPERIMENT"
          headline="INSTANT ANSWERS HOLLOWED OUT BRAIN MUSCLE"
          quoteBody="Meanwhile, a third group used the exact same AI — except it was set up as a strict coach"
          highlightText="that gave step-by-step hints instead of final answers"
          circleWord="HINTS"
          citation="Bastani et al., PNAS (Wharton Field Study)"
          cutawayVideoSrc="ai2027/video/v6_turkey_istanbul_aerial.mp4"
          cutawayCaption="TURKEY FIELD STUDY · COACH MODE"
          stamp={{ text: "COACH VS CRUTCH", variant: "amber" }}
        />
      );

    case "a6_05_coach_127_zero_drop":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="wharton-bars"
          highlightMode="full"
          kicker="SAME AI · OPPOSITE RESULT"
          title="COACH MODE: +127% PRACTICE & ZERO EXAM DROP"
          subtitle="Guided hints built lasting problem-solving ability that survived when AI was turned off."
          backdropVideoSrc="ai2027/video/v6_kids_classroom_clean.mp4"
        />
      );

    case "a6_06_quiz_logic":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 1 · HOW TO STUDY IN 2027"
          headline="Demand Quizzes — Not Final Answers"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={0}
          items={[
            {
              tag: "RULE 1",
              title: "Ask It to Quiz You & Spot Flaws",
              detail: "Refuse to view the solution until you attempt the step yourself.",
              accent: "#22C55E",
            },
            {
              tag: "RULE 2",
              title: "Don't Bet on Memorized Textbook Facts",
              detail: "A paper degree built purely on rote recall is the first target AI swallows.",
              accent: COLORS.crimsonInk,
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/v6_university_library.mp4", caption: "ACTIVE RECALL WITH AI" },
            { type: "video", src: "ai2027/video/v6_ucla_campus.mp4", caption: "LOGIC VERIFICATION" },
          ]}
        />
      );

    case "a6_07_real_projects_internships":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 1 · PROOF OF SKILL"
          headline="Build Real Projects & Catch Hallucinations"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={0}
          items={[
            {
              tag: "PORTFOLIO",
              title: "Ship Real Projects & Chase Internships",
              detail: "Demonstrable judgment beats textbook grades in an automated market.",
              accent: COLORS.tungstenBright,
            },
            {
              tag: "CORE LITERACY",
              title: "Speak Clearly & Audit Confident Errors",
              detail: "Learn how to spot the exact moment AI confidently hallucinates.",
              accent: COLORS.cyanTrace,
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/v6_programmer_dark.mp4", caption: "SHIPPING REAL PROJECTS" },
            { type: "video", src: "ai2027/video/factory_assembly_line.mp4", caption: "INTERNSHIPS & APPLIED SKILLS" },
          ]}
        />
      );

    case "a6_08_group2_audit_tasks":
      return (
        <EditorialPaperScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          masthead="GROUP 2 · WORKING PROFESSIONALS"
          editionTag="CAREER DEFENSE"
          headline="AUDIT YOUR TASKS — NOT YOUR JOB TITLE"
          quoteBody="As Stanford's Erik Brynjolfsson puts it, almost no job is 100% automatable overnight,"
          highlightText="yet almost every job has pieces AI will devour"
          circleWord="TASKS"
          citation="Erik Brynjolfsson, Stanford Digital Economy Lab"
          portraitSrc="ai2027/img/erik_brynjolfsson.jpg"
          portraitName="Erik Brynjolfsson"
          portraitRole="Stanford Digital Economy Lab"
          cutawayVideoSrc="ai2027/video/v6_office_team_4k.mp4"
          cutawayCaption="TASK-BY-TASK WORKFLOW AUDIT"
        />
      );

    case "a6_09_prompts_like_email":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="PROMPTS = EMAIL"
          headlineVariant="hero-center"
          accentColor={COLORS.amberWarn}
          cuts={[
            { type: "video", src: "ai2027/video/v6_office_diverse.mp4" },
            { type: "video", src: "ai2027/video/v6_exec_meeting_4k.mp4" },
          ]}
        />
      );

    case "a6_10_automate_routine":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 2 · THIS WEEK'S AUDIT"
          headline="Automate Routine Work Yourself First"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={1}
          items={[
            {
              tag: "STEP 1 · LIST",
              title: "Write Down Every Repetitive Task",
              detail: "Anything you perform the exact same way week after week is exposed.",
              accent: COLORS.amberWarn,
            },
            {
              tag: "STEP 2 · PIVOT HOURS",
              title: "Move Hours Into 3 Human Moats",
              detail: "Automate routine execution before someone else automates your role.",
              accent: COLORS.cyanTrace,
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/robot_package_handling.mp4", caption: "AUTOMATE YOUR OWN ROUTINES" },
            { type: "video", src: "ai2027/video/typing_keyboard.mp4", caption: "REINVEST HOURS UPSTREAM" },
          ]}
        />
      );

    case "a6_11_three_moats_cash":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 2 · THREE HUMAN MOATS"
          headline="Own What Software Cannot Own"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={1}
          items={[
            {
              tag: "MOAT 1 · PROBLEM FRAMING",
              title: "Defining the Right Problem",
              detail: "Agents solve well-posed specs; humans decide what actually matters.",
              accent: COLORS.tungstenBright,
            },
            {
              tag: "MOAT 2 & 3 · TRUST & ACCOUNTABILITY",
              title: "Deep Human Trust + High-Stakes Judgment",
              detail: "Software cannot sign off on high-stakes accountability.",
              accent: "#22C55E",
            },
            {
              tag: "FINANCIAL RUNWAY",
              title: "Build a Multi-Month Emergency Cash Buffer",
              detail: "Give yourself breathing room to pivot faster than your employer.",
              accent: COLORS.cyanTrace,
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/v6_biz_presentation.mp4", caption: "TRUST & ACCOUNTABILITY" },
            { type: "video", src: "ai2027/video/v6_wallst_walk.mp4", caption: "EMERGENCY RUNWAY BUFFER" },
          ]}
        />
      );

    case "a6_12_group3_77pct_failures":
      return (
        <ChartMotion2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          variant="business-donut"
          kicker="GROUP 3 · BUSINESS OWNERS & OPERATORS"
          title="77% OF CORPORATE AI FAILURES AREN'T MODEL FLAWS"
          subtitle="Stop chasing flashy demos — Stanford business research points directly to messy data & broken workflows."
          backdropVideoSrc="ai2027/video/v6_biz_presentation.mp4"
        />
      );

    case "a6_13_clean_workflow_humans":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 3 · OPERATIONAL FIX"
          headline="Fix One Boring Bottleneck Cleanly"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={2}
          items={[
            {
              tag: "TARGET SELECTION",
              title: "Invoices, Bookkeeping & Basic Triage",
              detail: "Clean the underlying workflow first, then automate reliably.",
              accent: COLORS.cyanTrace,
            },
            {
              tag: "GOVERNANCE",
              title: "Humans Over Money & Customer Trust",
              detail: "Keep final human authority on financial outflows and client relationships.",
              accent: "#22C55E",
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/autonomous_robot_arm.mp4", caption: "CLEAN WORKFLOW AUTOMATION" },
            { type: "video", src: "ai2027/video/v6_grocery_checkout.mp4", caption: "HUMAN-IN-THE-LOOP GUARDRAILS" },
          ]}
        />
      );

    case "a6_14_group4_habit1_verify":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 4 · TWO PERMANENT HABITS"
          headline="Habit 1: Verify the Primary Source Every Time"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={3}
          items={[
            {
              tag: "INFORMATION HYGIENE",
              title: "Never Blindly Trust Viral Photos or Clips",
              detail: "Voice notes, screenshots, and emotional videos can be fabricated in seconds.",
              accent: COLORS.crimsonInk,
            },
            {
              tag: "VERIFICATION",
              title: "Trace Every Claim to Primary Evidence",
              detail: "Check original filings, official records, and multiple independent outlets.",
              accent: COLORS.tungstenBright,
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/v6_newspaper_broll.mp4", caption: "SYNTHETIC FEED REALITY" },
            { type: "video", src: "ai2027/video/v6_newsroom_live.mp4", caption: "PRIMARY SOURCE CHECK" },
          ]}
          stamp={{ text: "VERIFY SOURCE", variant: "amber" }}
        />
      );

    case "a6_15_habit2_safety_rules":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 4 · CIVIC PRESSURE"
          headline="Habit 2: Demand Smart Safety Rules Now"
          progressSteps={PLAYBOOK_STEPS}
          activeStep={3}
          items={[
            {
              tag: "PUBLIC PRESSURE",
              title: "Push Leaders Before the Race Outruns Us",
              detail: "Stay informed and insist on verifiable safety standards and accountability.",
              accent: COLORS.tungstenBright,
            },
            {
              tag: "AGENCY",
              title: "We Cannot Slow Model Drops Alone —",
              detail: "But informed citizens shape the rules around deployment.",
              accent: "#22C55E",
            },
          ]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/capitol_dome.mp4", caption: "POLICY & GUARDRAILS" },
            { type: "video", src: "ai2027/video/v6_exec_meeting_4k.mp4", caption: "SMART SAFETY STANDARDS" },
          ]}
        />
      );

    case "a6_16_ride_the_wave":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          headline="RIDE THE WAVE"
          headlineVariant="hero-center"
          headlinePosition="center"
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/cimon_ai_assistant.mp4" },
            { type: "video", src: "ai2027/video/wind_turbine.mp4" },
            { type: "video", src: "ai2027/video/solar_array_cleanroom.mp4" },
          ]}
        />
      );

    case "a6_17_380m_bottleneck_cta":
    default:
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          isWatchNextCta
          groupLabel="THE HIDDEN PHYSICAL BOTTLENECK"
          headline="THE $380M MACHINE CONTROLLING AI"
          items={[]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/v6_euv_3d_inside.mp4", caption: "EUV LITHOGRAPHY" },
            { type: "video", src: "ai2027/video/semiconductor_silicon.mp4", caption: "ONE FACTORY ON EARTH" },
            { type: "video", src: "ai2027/video/cleanroom_satellite_tech.mp4", caption: "TRILLION-DOLLAR BOTTLENECK" },
          ]}
        />
      );
  }
};
