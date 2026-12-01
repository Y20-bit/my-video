import { Composition } from "remotion";
import { MyFirstVideo } from "./Composition";
import { CrashShort, CRASH_FRAMES } from "./videos/crash/Crash";
import { Skinnyhouse } from "./videos/skinnyhouse/Skinnyhouse";
import { TOTAL } from "./videos/skinnyhouse/story";
import { WindowShort } from "./videos/window/Window";
import { FPS, TOTAL_FRAMES } from "./videos/window/story";

export const RemotionRoot = () => {
  return (
    <>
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
