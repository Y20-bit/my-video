import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const Headline = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <Interactive.H1
      name="Headline"
      style={{
        margin: 0,
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontSize: 120,
        fontWeight: 900,
        lineHeight: 1.05,
        letterSpacing: "-0.03em",
        textAlign: "center",
        color: "#FFFFFF",
        opacity: interpolate(
          frame,
          [0, 15, durationInFrames - 15, durationInFrames],
          [0, 1, 1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          },
        ),
        scale: interpolate(frame, [0, 1 * fps], [0.75, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 14, stiffness: 120 }),
          output: "perceptual-scale",
        }),
        translate: interpolate(
          frame,
          [0, 1 * fps],
          ["0px 80px", "0px 0px"],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 14, stiffness: 120 }),
          },
        ),
      }}
    >
      My First Video
    </Interactive.H1>
  );
};

export const MyFirstVideo = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0D14",
        justifyContent: "center",
        alignItems: "center",
        padding: "120px 96px",
      }}
    >
      <Headline />
    </AbsoluteFill>
  );
};
