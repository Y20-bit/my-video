import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  BirdFlock,
  ComingUpBadge,
  CrimsonBarWipe,
  DriftingCloud,
  easeInOut,
  easeOutCubic,
  ExtrudedTitle3D,
  FilmAtmosphere,
  FONT_BODY,
  FONT_CONDENSED,
  FONT_SERIF,
  HandDrawnOval,
  HandDrawnUnderline,
  HighlighterSpan,
  seg,
} from "../../mograph/Primitives";

export const SUEZDOC_FPS = 30;
export const SUEZDOC_FRAMES = 450; // exact 15.00s @ 1920x1080 16:9

// Exact jagged torn-paper polygon clip paths (authentic ripped cardstock edges)
const TORN_CARD_CLIP =
  "polygon(1% 3%, 8% 0.5%, 17% 2.2%, 29% 0.6%, 41% 2.1%, 54% 0.4%, 66% 1.8%, 79% 0.5%, 90% 2.4%, 98.8% 0.8%, 99.5% 15%, 98.2% 31%, 99.6% 48%, 98.1% 67%, 99.4% 83%, 98.5% 97%, 88% 99%, 75% 97.4%, 61% 99.2%, 47% 97.2%, 34% 99.1%, 20% 97.5%, 7% 99%, 1.2% 96%, 0.4% 80%, 1.8% 62%, 0.3% 44%, 1.6% 24%)";

/** Shot 1 (f 0–115): COMING UP NEXT Cold Open + Crimson Duotone Archival Photo + 0.3s Article Sub-Flash + Black Reset */
const ColdOpenShot: React.FC<{ f: number }> = ({ f }) => {
  const zoom = interpolate(f, [0, 102], [1.04, 1.18], { extrapolateRight: "clamp" });
  const panX = interpolate(f, [0, 102], [-22, 18], { extrapolateRight: "clamp" });
  const isFlash = f >= 58 && f <= 69; // 0.37s rapid article flash (exact Article 370 0:04.5 trick!)
  const isBlack = f >= 103; // 0.4s black reset beat right before newspaper slam!

  if (isBlack) {
    return <AbsoluteFill style={{ backgroundColor: "#040404" }} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#140406", overflow: "hidden" }}>
      {/* Tilted -8 deg duotone crimson real aerial photograph */}
      <div
        style={{
          position: "absolute",
          inset: -140,
          transform: `translate(${panX}px, 0px) rotate(-7deg) scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        <Img
          src={staticFile("suezdoc/ever_given_hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "grayscale(100%) contrast(1.28) brightness(0.76)",
          }}
        />
        {/* Deep crimson archival duotone tint (matches Article 370 cu_red_headline.jpg!) */}
        <AbsoluteFill
          style={{
            background: "linear-gradient(125deg, rgba(190,14,28,0.82) 0%, rgba(120,8,18,0.72) 55%, rgba(28,4,8,0.88) 100%)",
            mixBlendMode: "multiply",
          }}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 60% 44%, rgba(240,42,48,0.28) 0%, rgba(0,0,0,0) 58%)",
          }}
        />
      </div>

      {/* Subtle kinetic date + headline stamp matching October 26, 1947 treatment */}
      <div
        style={{
          position: "absolute",
          left: 112,
          bottom: 138,
          transform: `rotate(-3deg) translateY(${(1 - easeOutCubic(seg(f, 4, 22))) * 40}px)`,
          opacity: easeOutCubic(seg(f, 4, 18)),
        }}
      >
        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 108,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "0.02em",
            lineHeight: 0.94,
            textShadow: "0 8px 34px rgba(0,0,0,0.82)",
          }}
        >
          MARCH 23, 2021
        </div>
        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FFE5E5",
            marginTop: 14,
            textTransform: "uppercase",
            textShadow: "0 4px 18px rgba(0,0,0,0.85)",
          }}
        >
          ONE SHIP STOPPED THE ENTIRE WORLD
        </div>
        <div
          style={{
            width: 340 * easeOutCubic(seg(f, 14, 34)),
            height: 7,
            backgroundColor: "#E5F41D",
            marginTop: 16,
          }}
        />
      </div>

      {/* Source citation bottom-right */}
      <div
        style={{
          position: "absolute",
          right: 60,
          bottom: 42,
          fontFamily: FONT_BODY,
          fontSize: 22,
          fontWeight: 700,
          color: "rgba(255,255,255,0.78)",
          letterSpacing: "0.02em",
        }}
      >
        KM 151 · SUEZ CANAL, EGYPT
      </div>

      {/* 0.37s Rapid Evidence Flash (exact Article 370 0:04.5 serif newsprint flash!) */}
      {isFlash && (
        <AbsoluteFill
          style={{
            backgroundColor: "#DFDDD6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 112,
              lineHeight: 1.24,
              color: "#141414",
              whiteSpace: "nowrap",
              transform: `translateX(${interpolate(f, [58, 69], [40, -110])}px) scale(1.06)`,
            }}
          >
            <div>
              canal blocked. <span style={{ backgroundColor: "#E5F41D", padding: "0 12px" }}>Ever Given</span> ran
            </div>
            <div>aground at 07:40 AM, halting</div>
            <div>$9.6 billion in daily trade...</div>
          </div>
          <AbsoluteFill
            style={{
              background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,0.48) 100%)",
            }}
          />
        </AbsoluteFill>
      )}

      <ComingUpBadge opacity={1} />
    </AbsoluteFill>
  );
};

/** Shot 2 (f 115–198): Cracked Concrete -> Tear-Open Torn Newspaper Collage + Red Ink Circles (exact seq1!) */
const ConcreteNewspaperShot: React.FC<{ lf: number }> = ({ lf }) => {
  const stoneAlpha = easeOutCubic(seg(lf, 0, 12));
  const tear = easeInOut(seg(lf, 12, 42));
  const tilt = interpolate(lf, [18, 83], [-5.2, -1.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(lf, [12, 83], [0.98, 1.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const oval1 = seg(lf, 32, 50);
  const oval2 = seg(lf, 48, 66);

  // Expanding center concrete hole revealing newspapers underneath
  const holeW = tear * 1080;
  const holeH = tear * 690;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0E0E", overflow: "hidden" }}>
      {/* Tilted camera group wrapping layered grayscale newspaper collage */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          transform: `rotate(${tilt}deg) scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        {/* Base aged newsprint texture */}
        <Img
          src={staticFile("suezdoc/paper_tex.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "grayscale(100%) contrast(1.12) brightness(0.92)",
          }}
        />

        {/* Dense stacked monochrome newspaper headlines collage */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            padding: "90px 110px",
            color: "#161616",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Upper newspaper masthead & secondary clips */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", opacity: 0.72 }}>
            <div style={{ width: 620, borderTop: "5px solid #1A1A1A", borderBottom: "3px solid #1A1A1A", padding: "12px 0" }}>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700 }}>MARITIME CHRONICLE</div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 20, marginTop: 6, lineHeight: 1.35 }}>
                Global supply chains face unprecedented bottleneck as 20,000-TEU mega-ship wedges diagonally between both canal embankments during sandstorm.
              </div>
            </div>
            <div style={{ width: 520, textAlign: "right", borderTop: "5px solid #1A1A1A", paddingTop: 12 }}>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, letterSpacing: "0.06em" }}>THE WORLD PRESS</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, marginTop: 4 }}>SPECIAL REPORT · MARCH 2021</div>
            </div>
          </div>

          {/* Center Hero Headline (targeted by animated red oval circles!) */}
          <div style={{ textAlign: "center", position: "relative", padding: "24px 0" }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, letterSpacing: "0.08em", color: "#282828", marginBottom: 8 }}>
              Bifurcates Global Shipping Lane · 369+ Vessels Stranded
            </div>
            <div
              style={{
                fontFamily: FONT_CONDENSED,
                fontSize: 124,
                fontWeight: 900,
                lineHeight: 0.96,
                letterSpacing: "-0.01em",
                color: "#111111",
                textTransform: "uppercase",
              }}
            >
              SUEZ CANAL LOCKED
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 56,
                fontWeight: 700,
                marginTop: 18,
                color: "#1B1B1B",
              }}
            >
              Costs World Trade <span style={{ fontWeight: 900 }}>$9.6 BILLION</span> Daily
            </div>

            {/* Hand-drawn SVG Red Ink Ovals directly locked to headline text! */}
            <svg
              width={1920}
              height={420}
              viewBox="0 0 1920 420"
              style={{ position: "absolute", left: -110, top: -20, pointerEvents: "none" }}
            >
              <HandDrawnOval cx={975} cy={292} rx={245} ry={48} progress={oval1} strokeWidth={9} rotateDeg={-2} doubleRing />
              <HandDrawnOval cx={1420} cy={146} rx={245} ry={78} progress={oval2} strokeWidth={9} rotateDeg={-3} />
            </svg>
          </div>

          {/* Lower filler columns for authentic broadsheet density */}
          <div style={{ display: "flex", gap: 48, opacity: 0.68, fontFamily: FONT_SERIF, fontSize: 20, lineHeight: 1.38 }}>
            <div style={{ flex: 1 }}>
              <strong>EGYPT AUTHORITIES RESPOND:</strong> Fourteen high-power tugboats deployed immediately around the stern while dredging crews excavated 30,000 m³ of compacted sand and clay from around the bulbous bow.
            </div>
            <div style={{ flex: 1 }}>
              <strong>OIL & CARGO SHOCK:</strong> Crude benchmarks surged within hours of grounding as vessels began rerouting thousands of kilometres around the Cape of Good Hope, adding ten days of fuel and transit cost.
            </div>
            <div style={{ flex: 1 }}>
              <strong>SPRING TIDE FACTOR:</strong> Analysts note full-moon lunar alignment raised Suez Canal water depth by 46 cm, providing critical buoyancy needed to refloat the 220,000-tonne hull on March 29.
            </div>
          </div>
        </div>
      </div>

      {/* Cracked Real Concrete Frame Overlay tearing outward from center with red bleed glow! */}
      {tear < 0.99 && (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: stoneAlpha }}>
          {/* Pure CSS evenodd jagged hole on native Remotion <Img> (100% decode-safe on CI!) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              filter: "drop-shadow(0 0 28px rgba(190,14,22,0.58))",
            }}
          >
            <Img
              src={staticFile("suezdoc/concrete_real.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(100%) contrast(1.18) brightness(0.95)",
                clipPath: `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${((960 - holeW * 0.95) / 19.2).toFixed(2)}% ${((540 - holeH * 0.62) / 10.8).toFixed(2)}%, ${((960 - holeW * 0.40) / 19.2).toFixed(2)}% ${((540 - holeH * 0.85) / 10.8).toFixed(2)}%, ${((960 + holeW * 0.18) / 19.2).toFixed(2)}% ${((540 - holeH * 0.72) / 10.8).toFixed(2)}%, ${((960 + holeW * 0.78) / 19.2).toFixed(2)}% ${((540 - holeH * 0.90) / 10.8).toFixed(2)}%, ${((960 + holeW * 1.02) / 19.2).toFixed(2)}% ${((540 - holeH * 0.12) / 10.8).toFixed(2)}%, ${((960 + holeW * 0.88) / 19.2).toFixed(2)}% ${((540 + holeH * 0.68) / 10.8).toFixed(2)}%, ${((960 + holeW * 0.25) / 19.2).toFixed(2)}% ${((540 + holeH * 0.88) / 10.8).toFixed(2)}%, ${((960 - holeW * 0.38) / 19.2).toFixed(2)}% ${((540 + holeH * 0.75) / 10.8).toFixed(2)}%, ${((960 - holeW * 0.98) / 19.2).toFixed(2)}% ${((540 + holeH * 0.62) / 10.8).toFixed(2)}%, ${((960 - holeW * 1.05) / 19.2).toFixed(2)}% ${((540 + holeH * 0.05) / 10.8).toFixed(2)}%)`,
              }}
            />
          </div>
          {/* Red splatter accent glowing along bottom tear edge */}
          <div
            style={{
              position: "absolute",
              left: 960 - holeW * 0.45,
              top: 540 + holeH * 0.68,
              width: Math.max(20, holeW * 0.90),
              height: 68,
              borderRadius: "50%",
              backgroundColor: "#C8141C",
              opacity: tear * 0.48,
              filter: "blur(24px)",
            }}
          />
          {/* Debossed 3D Stone Opening Title fading out as concrete tears away */}
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              opacity: (1 - seg(lf, 18, 40)) * stoneAlpha,
            }}
          >
            <ExtrudedTitle3D text="SUEZ" size={180} faceColor="#68645D" sideColor="#282622" depth={12} />
            <ExtrudedTitle3D text="CANAL" size={180} faceColor="#68645D" sideColor="#282622" depth={12} style={{ marginTop: 12 }} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Shot 3 (f 198–292): 3D-Tilted Real NASA/ISS Satellite Map + Extruded 3D Title + Drifting Clouds + Birds + Photo Medallion */
const MapDioramaShot: React.FC<{ lf: number }> = ({ lf }) => {
  const rotX = interpolate(lf, [0, 94], [36, 26], { extrapolateRight: "clamp" });
  const rotZ = interpolate(lf, [0, 94], [-7, -2], { extrapolateRight: "clamp" });
  const mapScale = interpolate(lf, [0, 94], [1.14, 1.32], { extrapolateRight: "clamp" });
  const routeDraw = easeOutCubic(seg(lf, 4, 34));
  const titlePop = easeOutCubic(seg(lf, 8, 28));
  const medPop = easeOutCubic(seg(lf, 14, 32));

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090B", overflow: "hidden", perspective: 1350 }}>
      {/* Tilted 3D Satellite Plane */}
      <div
        style={{
          position: "absolute",
          inset: -160,
          transform: `rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${mapScale}) translateY(${interpolate(lf, [0, 94], [30, -25])}px)`,
          transformStyle: "preserve-3d",
          transformOrigin: "center 55%",
        }}
      >
        {/* Real NASA ISS Port Said / Suez Canal Satellite Photograph! */}
        <Img
          src={staticFile("suezdoc/suez_satellite.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "grayscale(68%) contrast(1.38) brightness(0.68)",
          }}
        />

        {/* Animated Glowing Suez Waterway Path + Pulsing Red Blockade Beacon */}
        <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <path
            d="M 420 0 C 560 220, 740 420, 860 660 C 930 800, 1020 960, 1080 1080"
            fill="none"
            stroke="#09D4C4"
            strokeWidth={14}
            strokeLinecap="round"
            opacity={0.72}
            strokeDasharray={1400}
            strokeDashoffset={(1 - routeDraw) * 1400}
            style={{ filter: "drop-shadow(0 0 18px #09D4C4)" }}
          />
          {/* Blockade pulse rings */}
          {[0, 1].map((i) => {
            const p = ((lf * 0.045) + i * 0.5) % 1;
            return (
              <circle
                key={i}
                cx={860}
                cy={650}
                r={18 + p * 84}
                fill="none"
                stroke="#FF2E2E"
                strokeWidth={5}
                opacity={(1 - p) * routeDraw * 0.9}
              />
            );
          })}
          <circle cx={860} cy={650} r={16} fill="#FF2E2E" stroke="#FFFFFF" strokeWidth={4} opacity={routeDraw} />
        </svg>

        {/* Extruded 3D Blood-Red Title resting ON the tilted map plane (exact cu_3dtext_doc.jpg!) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "29%",
            transform: `translate(-50%, ${interpolate(titlePop, [0, 1], [65, 0])}px) translateZ(70px)`,
            opacity: titlePop,
            textAlign: "center",
          }}
        >
          <ExtrudedTitle3D text="SUEZ" size={146} faceColor="#C82824" sideColor="#4D0A08" depth={16} />
          <ExtrudedTitle3D text="BLOCKADE" size={146} faceColor="#C82824" sideColor="#4D0A08" depth={16} style={{ marginTop: 10 }} />
        </div>
      </div>

      {/* Foreground Drifting Real Volumetric White Clouds passing IN FRONT OF the 3D text! */}
      <DriftingCloud src="suezdoc/cloud_a.png" startX={-120} endX={210} y={120} width={680} opacity={0.82} durationFrames={94} localFrame={lf} />
      <DriftingCloud src="suezdoc/cloud_b.png" startX={1420} endX={1120} y={480} width={620} opacity={0.76} durationFrames={94} localFrame={lf} />

      {/* Flying Black Bird Silhouettes (signature detail in cu_3dtext_doc.jpg!) */}
      <BirdFlock localFrame={lf} baseX={1060} baseY={340} />

      {/* Circular White-Bordered Photo Medallion (exact DEFENCE/FOREIGN AFFAIRS icon grammar!) */}
      <div
        style={{
          position: "absolute",
          left: 160,
          bottom: 112,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: medPop,
          transform: `translateY(${(1 - medPop) * 50}px) scale(${0.86 + 0.14 * medPop})`,
        }}
      >
        <div
          style={{
            width: 244,
            height: 244,
            borderRadius: "50%",
            overflow: "hidden",
            border: "8px solid #FFFFFF",
            boxShadow: "0 18px 46px rgba(0,0,0,0.72)",
          }}
        >
          <Img
            src={staticFile("suezdoc/ever_given_stuck.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.65)" }}
          />
        </div>
        <div
          style={{
            fontFamily: FONT_CONDENSED,
            fontSize: 44,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "0.06em",
            marginTop: 14,
            textShadow: "0 4px 18px rgba(0,0,0,0.95)",
          }}
        >
          400m · EVER GIVEN
        </div>
      </div>

      {/* Tiny NASA credit */}
      <div
        style={{
          position: "absolute",
          right: 48,
          bottom: 32,
          fontFamily: FONT_BODY,
          fontSize: 18,
          color: "rgba(255,255,255,0.55)",
        }}
      >
        Imagery: NASA / ISS · Port Said
      </div>
    </AbsoluteFill>
  );
};

/** Shot 4 (f 292–378): Torn-Paper Primary-Source Article + #E5F41D Highlighter Wipe + Red Oval Loop (exact seq3!) */
const TornArticleShot: React.FC<{ lf: number }> = ({ lf }) => {
  const tilt = interpolate(lf, [0, 86], [-3.0, -0.4], { extrapolateRight: "clamp" });
  const zoom = interpolate(lf, [0, 86], [0.96, 1.07], { extrapolateRight: "clamp" });
  const hl1 = seg(lf, 12, 34);
  const hl2 = seg(lf, 26, 48);
  const redOval = seg(lf, 38, 60);
  const redLine = seg(lf, 32, 54);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 45%, #5C1216 0%, #2B0709 78%, #160304 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Floating Ragged Torn-Edge Cream Paper Card */}
      <div
        style={{
          position: "relative",
          width: 1500,
          height: 820,
          transform: `rotate(${tilt}deg) scale(${zoom})`,
          filter: "drop-shadow(0 38px 65px rgba(0,0,0,0.82))",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            clipPath: TORN_CARD_CLIP,
            overflow: "hidden",
            backgroundColor: "#DAD6CC",
          }}
        >
          <Img
            src={staticFile("suezdoc/paper_tex.jpg")}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.92 }}
          />
          <div
            style={{
              position: "relative",
              padding: "76px 104px",
              color: "#1B1B1B",
            }}
          >
            {/* Masthead (exact KASHMIR READER black + crimson Serif styling!) */}
            <div style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 600, letterSpacing: "0.08em" }}>LLOYD&apos;S</div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 900, color: "#B80F18", lineHeight: 0.92, letterSpacing: "0.02em" }}>
              LIST
            </div>

            {/* Article Headline & Italic Byline */}
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, marginTop: 34, lineHeight: 1.12, color: "#121212" }}>
              March 23, 2021: Suez Canal Grounding Halts Global Trade
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 28, fontStyle: "italic", color: "#3B3936", marginTop: 12 }}>
              Maritime Intelligence Desk · Trade Impact Analysis
            </div>

            {/* Body text with animated #E5F41D fluorescent marker sweep */}
            <div style={{ fontFamily: FONT_SERIF, fontSize: 36, lineHeight: 1.55, marginTop: 42, color: "#1A1A1A" }}>
              When the 400-metre container ship <em>Ever Given</em> wedged diagonally across Egypt&apos;s Suez Canal,{" "}
              <HighlighterSpan progress={hl1}>
                estimates put the cost at <strong>$9.6 billion every single day</strong>
              </HighlighterSpan>{" "}
              — roughly{" "}
              <HighlighterSpan progress={hl2}>
                <strong>$400 million per hour</strong> in frozen cargo and 12% of world trade.
              </HighlighterSpan>
            </div>

            {/* Source credit inside card */}
            <div style={{ fontFamily: FONT_SERIF, fontSize: 24, color: "#4B4742", marginTop: 58 }}>
              Source — Lloyd&apos;s List Shipping Intelligence, March 2021
            </div>

            {/* Hand-drawn red SVG underline + oval loop */}
            <svg width="1500" height="820" viewBox="0 0 1500 820" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <HandDrawnUnderline x1={620} x2={1195} y={454} progress={redLine} strokeWidth={6} />
              <HandDrawnOval cx={845} cy={416} rx={152} ry={40} progress={redOval} strokeWidth={6.5} rotateDeg={-2} />
            </svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Shot 5 (f 378–450): Dark Archival Photo + Animated Arc Trade Chart + Triple Sketch Ring (exact seq5!) */
const ArcChartShot: React.FC<{ lf: number }> = ({ lf }) => {
  const sweep = easeOutCubic(seg(lf, 4, 34));
  const ring = seg(lf, 28, 50);
  const fadeOut = 1 - seg(lf, 62, 72);

  // Semi-circle arc geometry (radius 270, center 960, 560)
  const r = 270;
  const semiLen = Math.PI * r;
  const pct12 = 0.12;
  const pct38 = 0.38;

  return (
    <AbsoluteFill style={{ backgroundColor: "#061110", opacity: fadeOut, overflow: "hidden" }}>
      {/* Muted Dark Archival Background Photo */}
      <Img
        src={staticFile("suezdoc/ever_given_hero.jpg")}
        style={{
          position: "absolute",
          inset: -60,
          width: "110%",
          height: "110%",
          objectFit: "cover",
          filter: "grayscale(100%) contrast(1.2) brightness(0.28)",
          transform: `scale(${interpolate(lf, [0, 72], [1.02, 1.12])})`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, rgba(9,143,134,0.28) 0%, rgba(6,17,16,0.88) 72%)" }} />

      {/* Center Glowing Teal Panel + Semi-Donut Chart */}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {/* Stylized glowing teal badge behind chart (mirrors J&K teal silhouette!) */}
        <path
          d="M 600 660 Q 610 340 820 260 Q 1080 180 1300 320 Q 1400 480 1310 660 Q 1040 720 600 660 Z"
          fill="#098F86"
          opacity={0.78}
          style={{ filter: "drop-shadow(0 0 42px rgba(9,143,134,0.55))" }}
        />

        {/* Background arc track */}
        <path
          d={`M ${960 - r} 580 A ${r} ${r} 0 0 1 ${960 + r} 580`}
          fill="none"
          stroke="rgba(255,255,255,0.20)"
          strokeWidth={54}
          strokeLinecap="butt"
        />
        {/* 88% Flowing Sea Trade (muted green/slate) */}
        <path
          d={`M ${960 - r} 580 A ${r} ${r} 0 0 1 ${960 + r} 580`}
          fill="none"
          stroke="#46C15A"
          strokeWidth={54}
          strokeDasharray={`${semiLen * pct38 * sweep} ${semiLen}`}
          strokeDashoffset={-semiLen * (pct12 + 0.01)}
        />
        <path
          d={`M ${960 - r} 580 A ${r} ${r} 0 0 1 ${960 + r} 580`}
          fill="none"
          stroke="#F4F7FA"
          strokeWidth={54}
          strokeDasharray={`${semiLen * (1 - pct12 - pct38 - 0.02) * sweep} ${semiLen}`}
          strokeDashoffset={-semiLen * (pct12 + pct38 + 0.02)}
          opacity={0.88}
        />
        {/* Hero 12% BLOCKED Segment (vibrant red-gold!) */}
        <path
          d={`M ${960 - r} 580 A ${r} ${r} 0 0 1 ${960 + r} 580`}
          fill="none"
          stroke="#E5F41D"
          strokeWidth={58}
          strokeDasharray={`${semiLen * pct12 * sweep} ${semiLen}`}
        />

        {/* Triple White Sketch Circle highlighting 12% (exact seq5 BJP circle!) */}
        <HandDrawnOval cx={712} cy={468} rx={94} ry={78} progress={ring} color="#FFFFFF" strokeWidth={5.5} rotateDeg={-18} doubleRing />
      </svg>

      {/* Center Stats */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 432,
          textAlign: "center",
          fontFamily: FONT_CONDENSED,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 700, color: "#E6FFF9", letterSpacing: "0.08em" }}>
          12% GLOBAL TRADE
        </div>
        <div style={{ fontSize: 90, fontWeight: 900, color: "#FFFFFF", lineHeight: 0.98, marginTop: 6 }}>
          $9.6B / DAY
        </div>
      </div>

      {/* Left Label 12% */}
      <div
        style={{
          position: "absolute",
          left: 556,
          top: 422,
          fontFamily: FONT_CONDENSED,
          fontSize: 54,
          fontWeight: 900,
          color: "#E5F41D",
          transform: "rotate(-62deg)",
          opacity: easeOutCubic(seg(lf, 10, 26)),
        }}
      >
        12%
      </div>

      {/* Punchy Bottom Caption with Single Red Accent Phrase (exact seq5 grammar!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 132,
          textAlign: "center",
          fontFamily: FONT_CONDENSED,
          fontSize: 78,
          fontWeight: 900,
          color: "#D9E81E",
          textShadow: "0 6px 26px rgba(0,0,0,0.88)",
        }}
      >
        Freezing <span style={{ color: "#E52424" }}>369+ ships</span> in just 6 days
      </div>
    </AbsoluteFill>
  );
};

export const SuezDocTest: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();

  // Crimson horizontal bar wipe bridging Map (Shot 3) -> Torn Article (Shot 4) @ f 284-302
  const wipeProgress = seg(frame, 283, 303);

  return (
    <AbsoluteFill style={{ backgroundColor: "#040404", overflow: "hidden" }}>
      {withAudio && <Audio src={staticFile("suezdoc/mix.wav")} />}

      {frame < 115 && <ColdOpenShot f={frame} />}
      {frame >= 115 && frame < 198 && <ConcreteNewspaperShot lf={frame - 115} />}
      {frame >= 198 && frame < 293 && <MapDioramaShot lf={frame - 198} />}
      {frame >= 293 && frame < 378 && <TornArticleShot lf={frame - 293} />}
      {frame >= 378 && <ArcChartShot lf={frame - 378} />}

      <CrimsonBarWipe progress={wipeProgress} />

      {/* Persistent Global Documentary 35mm Grain, Drifting Dust & 16% Vignette */}
      <FilmAtmosphere grainOpacity={0.09} vignetteStrength={0.68} dustCount={24} />
    </AbsoluteFill>
  );
};
