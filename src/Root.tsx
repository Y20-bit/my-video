import { Composition } from "remotion";
import { MyFirstVideo } from "./Composition";
import { CrashShort, CRASH_FRAMES } from "./videos/crash/Crash";
import { Skinnyhouse } from "./videos/skinnyhouse/Skinnyhouse";
import { TOTAL } from "./videos/skinnyhouse/story";
import { WindowShort } from "./videos/window/Window";
import { FPS, TOTAL_FRAMES } from "./videos/window/story";
import { ParachuteShort } from "./videos/parachute/Parachute";
import {
  FPS as PARACHUTE_FPS,
  TOTAL_FRAMES as PARACHUTE_FRAMES,
} from "./videos/parachute/timing";
import { ShipShort, SHIP_FPS, SHIP_FRAMES } from "./videos/ship/Ship";
import { TeacherMomShort, TEACHER_FPS, TEACHER_FRAMES } from "./videos/teacher/TeacherMom";
import { BarberShort, BARBER_FPS, BARBER_FRAMES } from "./videos/barber/Barber";
import { Scroll2amShort, SCROLL2AM_FPS, SCROLL2AM_FRAMES } from "./videos/scroll2am/Scroll2am";
import { SantaShort, SANTA_FPS, SANTA_FRAMES } from "./videos/santa/SantaShort";
import {
  SantaBurglarShort,
  SANTABURGLAR_FPS,
  SANTABURGLAR_FRAMES,
} from "./videos/santaburglar/SantaBurglarShort";
import {
  ToeTableShort,
  TOETABLE_FPS,
  TOETABLE_FRAMES,
} from "./videos/toetable/ToeTableShort";
import { SuezShort, SUEZ_FPS, SUEZ_FRAMES } from "./videos/suez/SuezShort";
import { SuezDocTest, SUEZDOC_FPS, SUEZDOC_FRAMES } from "./videos/suezdoc/SuezDocTest";
import { KnightCapitalDoc } from "./videos/knight/KnightCapitalDoc";
import { KNIGHT_FPS, KNIGHT_TOTAL_FRAMES } from "./videos/knight/timeline";
import { Ai2027Doc } from "./videos/ai2027/Ai2027Doc";
import { AI2027_FPS, AI2027_TOTAL_FRAMES } from "./videos/ai2027/timeline";
import { Ai2027PilotV4, AI2027_PILOT_V4_FRAMES } from "./videos/ai2027/Ai2027PilotV4";
import { Ai2027V7Doc } from "./videos/ai2027v7/Ai2027V7Doc";
import { V7_FPS, V7_TOTAL_FRAMES } from "./videos/ai2027v7/v7Data";
import { FernAiPilot } from "./videos/fern_pilot/FernAiPilot";
import { FERN_FPS, FERN_HEIGHT, FERN_TOTAL_FRAMES, FERN_WIDTH } from "./videos/fern_pilot/worldBible";
import { FernAiPilotV2 } from "./videos/fern_pilot_v2/FernAiPilotV2";
import {
  FERN_V2_FPS,
  FERN_V2_HEIGHT,
  FERN_V2_TOTAL_FRAMES,
  FERN_V2_WIDTH,
} from "./videos/fern_pilot_v2/worldBible";
import { FernAi2027Full } from "./videos/fern_full/FernAi2027Full";
import {
  FERN_FULL_FPS,
  FERN_FULL_HEIGHT,
  FERN_FULL_TOTAL_FRAMES,
  FERN_FULL_WIDTH,
} from "./videos/fern_full/fullBeats";
import { DemaraDoc } from "./videos/demara/DemaraDoc";
import {
  DEMARA_FPS,
  DEMARA_HEIGHT,
  DEMARA_TOTAL_FRAMES,
  DEMARA_WIDTH,
} from "./videos/demara/beats";
import {
  CABIN3D_FPS,
  CABIN3D_FRAMES,
  CABIN3D_HEIGHT,
  CABIN3D_WIDTH,
  Cabin3DProof,
} from "./videos/cabin3d/Cabin3DProof";
import {
  DEMARA3D_FPS,
  DEMARA3D_HEIGHT,
  DEMARA3D_TOTAL_FRAMES,
  DEMARA3D_WIDTH,
  Demara3DDoc,
} from "./videos/demara3d/Demara3DDoc";
import {
  DEMARA_V4_FPS,
  DEMARA_V4_HEIGHT,
  DEMARA_V4_TOTAL_FRAMES,
  DEMARA_V4_WIDTH,
  DemaraV4Doc,
} from "./videos/demara_v4/DemaraV4Doc";
import {
  DEMARA_V5_FPS,
  DEMARA_V5_HEIGHT,
  DEMARA_V5_TOTAL_FRAMES,
  DEMARA_V5_WIDTH,
  DemaraV5Doc,
} from "./videos/demara_v5/DemaraV5Doc";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="DemaraV5"
        component={DemaraV5Doc}
        durationInFrames={DEMARA_V5_TOTAL_FRAMES}
        fps={DEMARA_V5_FPS}
        width={DEMARA_V5_WIDTH}
        height={DEMARA_V5_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="DemaraV4"
        component={DemaraV4Doc}
        durationInFrames={DEMARA_V4_TOTAL_FRAMES}
        fps={DEMARA_V4_FPS}
        width={DEMARA_V4_WIDTH}
        height={DEMARA_V4_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="Demara3D"
        component={Demara3DDoc}
        durationInFrames={DEMARA3D_TOTAL_FRAMES}
        fps={DEMARA3D_FPS}
        width={DEMARA3D_WIDTH}
        height={DEMARA3D_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="Cabin3DProof"
        component={Cabin3DProof}
        durationInFrames={CABIN3D_FRAMES}
        fps={CABIN3D_FPS}
        width={CABIN3D_WIDTH}
        height={CABIN3D_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="DemaraDoc"
        component={DemaraDoc}
        durationInFrames={DEMARA_TOTAL_FRAMES}
        fps={DEMARA_FPS}
        width={DEMARA_WIDTH}
        height={DEMARA_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="FernAi2027Full"
        component={FernAi2027Full}
        durationInFrames={FERN_FULL_TOTAL_FRAMES}
        fps={FERN_FULL_FPS}
        width={FERN_FULL_WIDTH}
        height={FERN_FULL_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="FernAiPilotV2"
        component={FernAiPilotV2}
        durationInFrames={FERN_V2_TOTAL_FRAMES}
        fps={FERN_V2_FPS}
        width={FERN_V2_WIDTH}
        height={FERN_V2_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="FernAiPilot"
        component={FernAiPilot}
        durationInFrames={FERN_TOTAL_FRAMES}
        fps={FERN_FPS}
        width={FERN_WIDTH}
        height={FERN_HEIGHT}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="Ai2027V7Doc"
        component={Ai2027V7Doc}
        durationInFrames={V7_TOTAL_FRAMES}
        fps={V7_FPS}
        width={1920}
        height={1080}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="Ai2027PilotV4"
        component={Ai2027PilotV4}
        durationInFrames={AI2027_PILOT_V4_FRAMES}
        fps={AI2027_FPS}
        width={1920}
        height={1080}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="Ai2027Doc"
        component={Ai2027Doc}
        durationInFrames={AI2027_TOTAL_FRAMES}
        fps={AI2027_FPS}
        width={1920}
        height={1080}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="KnightCapitalDoc"
        component={KnightCapitalDoc}
        durationInFrames={KNIGHT_TOTAL_FRAMES}
        fps={KNIGHT_FPS}
        width={1920}
        height={1080}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="SuezDocTest"
        component={SuezDocTest}
        durationInFrames={SUEZDOC_FRAMES}
        fps={SUEZDOC_FPS}
        width={1920}
        height={1080}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="SuezShort"
        component={SuezShort}
        durationInFrames={SUEZ_FRAMES}
        fps={SUEZ_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="ToeTableShort"
        component={ToeTableShort}
        durationInFrames={TOETABLE_FRAMES}
        fps={TOETABLE_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="SantaBurglarShort"
        component={SantaBurglarShort}
        durationInFrames={SANTABURGLAR_FRAMES}
        fps={SANTABURGLAR_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="SantaShort"
        component={SantaShort}
        durationInFrames={SANTA_FRAMES}
        fps={SANTA_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="Scroll2amShort"
        component={Scroll2amShort}
        durationInFrames={SCROLL2AM_FRAMES}
        fps={SCROLL2AM_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="BarberShort"
        component={BarberShort}
        durationInFrames={BARBER_FRAMES}
        fps={BARBER_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="TeacherMomShort"
        component={TeacherMomShort}
        durationInFrames={TEACHER_FRAMES}
        fps={TEACHER_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="ShipShort"
        component={ShipShort}
        durationInFrames={SHIP_FRAMES}
        fps={SHIP_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="ParachuteShort"
        component={ParachuteShort}
        durationInFrames={PARACHUTE_FRAMES}
        fps={PARACHUTE_FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="WindowShort"
        component={WindowShort}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="SkinnyHouseShort"
        component={Skinnyhouse}
        durationInFrames={TOTAL}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CrashShort"
        component={CrashShort}
        durationInFrames={CRASH_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MyFirstVideo"
        component={MyFirstVideo}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
