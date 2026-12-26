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
          headline="STOP TREATING AI LIKE A HOMEWORK VENDING MACHINE"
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
            { type: "video", src: "ai2027/video/classroom_students.mp4", caption: "CLASSROOM LEARNING SHIFT" },
            { type: "image", src: "ai2027/img/classroom_photo.jpg", caption: "ACTIVE VS PASSIVE STUDY" },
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
              zoom: 1.75,
              color: COLORS.tungstenBright,
              photoSrc: "ai2027/img/classroom_photo.jpg",
            },
            {
              id: "istanbul",
              label: "ISTANBUL · TURKEY",
              sublabel: "PUBLISHED IN PNAS",
              lat: 41.01,
              lon: 28.98,
              zoom: 2.0,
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
          backdropVideoSrc="ai2027/video/classroom_students.mp4"
          pipVideoSrc="ai2027/video/classroom_students.mp4"
          pipCaption="EXAM WITHOUT AI ACCESS"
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
          cutawayImageSrc="ai2027/img/classroom_photo.jpg"
          cutawayCaption="STRICT COACH MODE"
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
          backdropVideoSrc="ai2027/video/classroom_students.mp4"
          pipImageSrc="ai2027/img/classroom_photo.jpg"
          pipCaption="0% EXAM PERFORMANCE DROP"
        />
      );

    case "a6_06_quiz_logic":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 1 · HOW TO STUDY IN 2027"
          headline="DEMAND QUIZZES — NOT FINAL ANSWERS"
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
            { type: "video", src: "ai2027/video/classroom_students.mp4", caption: "ACTIVE RECALL WITH AI" },
            { type: "video", src: "ai2027/video/typing_keyboard.mp4", caption: "LOGIC VERIFICATION" },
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
          headline="BUILD REAL PROJECTS & CATCH HALLUCINATIONS"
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
            { type: "image", src: "ai2027/img/programmers_coding.jpg", caption: "SHIPPING REAL PROJECTS" },
            { type: "video", src: "ai2027/video/office_workspace.mp4", caption: "INTERNSHIPS & COMMUNICATION" },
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
          cutawayVideoSrc="ai2027/video/office_workspace.mp4"
          cutawayCaption="TASK-BY-TASK WORKFLOW AUDIT"
        />
      );

    case "a6_09_prompts_like_email":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="THE NEW BASELINE"
          headline="TYPING PROMPTS IN 2027 ="
          highlightPhrase="SENDING EMAIL IN 2005"
          subtitle="It is the bare minimum to show up — not job security."
          accentColor={COLORS.amberWarn}
          cuts={[
            { type: "video", src: "ai2027/video/typing_keyboard.mp4", tag: "BARE MINIMUM SKILL", wash: "amber" },
            { type: "video", src: "ai2027/video/office_workspace.mp4", tag: "NOT A CAREER MOAT", wash: "dark" },
          ]}
          stamp={{ text: "BARE MINIMUM", variant: "amber", appearFrac: 0.35 }}
        />
      );

    case "a6_10_automate_routine":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 2 · THIS WEEK'S AUDIT"
          headline="AUTOMATE ROUTINE WORK YOURSELF FIRST"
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
            { type: "video", src: "ai2027/video/fast_typing.mp4", caption: "AUTOMATE YOUR OWN ROUTINES" },
            { type: "image", src: "ai2027/img/programmers_coding.jpg", caption: "REINVEST HOURS UPSTREAM" },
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
          headline="OWN WHAT SOFTWARE CANNOT OWN"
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
            { type: "video", src: "ai2027/video/office_workspace.mp4", caption: "TRUST & ACCOUNTABILITY" },
            { type: "image", src: "ai2027/img/ny_wall_street.jpg", caption: "EMERGENCY RUNWAY BUFFER" },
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
          backdropVideoSrc="ai2027/video/office_workspace.mp4"
          pipImageSrc="ai2027/img/server_room_racks.jpg"
          pipCaption="DATA & WORKFLOW BOTTLENECK"
        />
      );

    case "a6_13_clean_workflow_humans":
      return (
        <PlaybookCard2D
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          groupLabel="GROUP 3 · OPERATIONAL FIX"
          headline="FIX ONE BORING BOTTLENECK CLEANLY"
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
            { type: "video", src: "ai2027/video/control_room_screens.mp4", caption: "CLEAN WORKFLOW AUTOMATION" },
            { type: "image", src: "ai2027/img/server_room_racks.jpg", caption: "HUMAN-IN-THE-LOOP GUARDRAILS" },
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
          headline="HABIT 1: VERIFY THE PRIMARY SOURCE EVERY TIME"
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
            { type: "video", src: "ai2027/video/scooter_street.mp4", caption: "SYNTHETIC FEED REALITY" },
            { type: "video", src: "ai2027/video/cityscape_dusk.mp4", caption: "PRIMARY SOURCE CHECK" },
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
          headline="HABIT 2: DEMAND SMART SAFETY RULES NOW"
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
            { type: "image", src: "ai2027/img/us_capitol.jpg", caption: "SMART SAFETY STANDARDS" },
          ]}
        />
      );

    case "a6_16_ride_the_wave":
      return (
        <BrollMotionScene
          beat={beat}
          localFrame={localFrame}
          durationFrames={durationFrames}
          kicker="YOUR CHOICE IN 2027"
          headline="GET FLATTENED BY THIS WAVE —"
          highlightPhrase="OR LEARN TO RIDE IT"
          subtitle="You cannot control when the next model drops. You completely control how you prepare."
          accentColor={COLORS.tungstenBright}
          cuts={[
            { type: "video", src: "ai2027/video/river_aerial.mp4", tag: "THE EXPONENTIAL WAVE", wash: "teal" },
            { type: "video", src: "ai2027/video/earth_orbit_4k.mp4", tag: "GLOBAL INFLECTION", wash: "dark" },
            { type: "video", src: "ai2027/video/solar_energy_farm.mp4", tag: "BUILD & ADAPT", wash: "amber" },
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
          headline="THE $380 MILLION MACHINE CONTROLLING THE ENTIRE AI RACE"
          items={[]}
          mediaCuts={[
            { type: "video", src: "ai2027/video/semiconductor_silicon.mp4", caption: "EUV LITHOGRAPHY" },
            { type: "image", src: "ai2027/img/wafer_cleanroom.jpg", caption: "ONE FACTORY ON EARTH" },
            { type: "image", src: "ai2027/img/semiconductor_fab.jpg", caption: "TRILLION-DOLLAR BOTTLENECK" },
          ]}
        />
      );
  }
};
