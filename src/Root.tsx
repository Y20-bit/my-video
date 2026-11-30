import { Composition } from "remotion";
import { MyFirstVideo } from "./Composition";
import { CrashShort, CRASH_FRAMES } from "./videos/crash/Crash";
import { Skinnyhouse, SKINNY_FRAMES } from "./videos/skinnyhouse/Skinnyhouse";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="SkinnyHouseShort"
        component={Skinnyhouse}
        durationInFrames={SKINNY_FRAMES}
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
