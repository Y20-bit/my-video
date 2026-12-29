/**
 * Exact normalized pixel coordinates [0..1] for `fern_01..08.jpg` (1344x756, exact 16:9).
 * Transcribed 1:1 from verified sub-pixel measurements in:
 *   E:\documentry\_fern_research\v2_fx_coords.json
 */

export type Pt = readonly [number, number];
export type Quad = {
  readonly tl: Pt;
  readonly tr: Pt;
  readonly br: Pt;
  readonly bl: Pt;
};

export const ptPx = (p: Pt): [number, number] => [p[0] * 1920, p[1] * 1080];

export const polylinePathD = (pts: readonly Pt[]): string =>
  pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(p[0] * 1920).toFixed(1)} ${(p[1] * 1080).toFixed(1)}`)
    .join(" ");

export const quadPolygonPts = (q: Quad): string =>
  [q.tl, q.tr, q.br, q.bl]
    .map((p) => `${(p[0] * 1920).toFixed(1)},${(p[1] * 1080).toFixed(1)}`)
    .join(" ");

export const FX_COORDS = {
  fern_01: {
    skylightCenter: [0.531, 0.19] as Pt,
    skylightSpanX: [0.39, 0.672] as const,
    beamFloorSpreadX: [0.435, 0.64] as const,
    observationWindow: { x0: 0.197, y0: 0.335, x1: 0.422, y1: 0.63 },
    observers: [
      { head: [0.252, 0.446] as Pt, shoulder: [0.252, 0.495] as Pt },
      { head: [0.314, 0.441] as Pt, shoulder: [0.314, 0.49] as Pt },
    ],
    deskLampBulb: [0.49, 0.555] as Pt,
    monitorBack: { x0: 0.53, y0: 0.525, x1: 0.586, y1: 0.628 },
    floorCable: [
      [0.703, 0.717],
      [0.652, 0.724],
      [0.6, 0.73],
    ] as readonly Pt[],
  },
  fern_02: {
    clockPivot: [0.383, 0.54] as Pt,
    innerDialCenter: [0.383, 0.547] as Pt,
    innerDialRx: 0.07,
    innerDialRy: 0.145,
    progressBarQuad: {
      tl: [0.526, 0.646] as Pt,
      tr: [0.706, 0.68] as Pt,
      br: [0.705, 0.782] as Pt,
      bl: [0.526, 0.728] as Pt,
    } satisfies Quad,
    litFractionStatic: 0.62,
  },
  fern_03: {
    redIndicatorDot: [0.6708, 0.1312] as Pt,
    observationGlass: {
      tl: [0.522, 0.145] as Pt,
      tr: [0.855, 0.134] as Pt,
      br: [0.848, 0.495] as Pt,
      bl: [0.522, 0.46] as Pt,
    } satisfies Quad,
    pcTowerRearGlow: [0.33, 0.576] as Pt,
    floorVentQuad: {
      tl: [0.707, 0.752] as Pt,
      tr: [0.935, 0.793] as Pt,
      br: [0.903, 0.847] as Pt,
      bl: [0.68, 0.797] as Pt,
    } satisfies Quad,
  },
  fern_04: {
    redKillSwitchCenter: [0.53, 0.433] as Pt,
    redKillSwitchUpper: { x0: 0.503, y0: 0.352, x1: 0.562, y1: 0.415 },
    bypassCable: [
      [0.416, 0.539],
      [0.403, 0.55],
      [0.395, 0.578],
      [0.392, 0.606],
      [0.392, 0.633],
      [0.392, 0.661],
      [0.395, 0.689],
      [0.402, 0.717],
      [0.417, 0.738],
      [0.445, 0.746],
      [0.47, 0.754],
      [0.486, 0.772],
      [0.491, 0.798],
    ] as readonly Pt[],
    grommetExit: [0.416, 0.539] as Pt,
    conduitEntry: [0.491, 0.798] as Pt,
  },
  fern_05: {
    skylightCenter: [0.5, 0.03] as Pt,
    skylightSpanX: [0.445, 0.565] as const,
    floorPoolSpanX: [0.39, 0.61] as const,
    floorPoolY: 0.64,
    brakeWheelCenter: [0.5, 0.5] as Pt,
    amberButtonGlow: [0.514, 0.519] as Pt,
    mannequins: [
      { head: [0.54, 0.688] as Pt, center: [0.54, 0.76] as Pt },
      { head: [0.583, 0.682] as Pt, center: [0.583, 0.755] as Pt },
    ],
  },
  fern_06: {
    streetlampBulb: [0.393, 0.1812] as Pt,
    coneFloorSpreadX: [0.305, 0.48] as const,
    coneFloorY: 0.62,
    headlightCenter: [0.415, 0.544] as Pt,
    headlightBeamDir: [0.49, 0.58] as Pt,
    taillightCenter: [0.335, 0.556] as Pt,
    steamOrigins: [
      { origin: [0.562, 0.458] as Pt, riseTopY: 0.355, spreadX: 46 },
      { origin: [0.68, 0.462] as Pt, riseTopY: 0.375, spreadX: 28 },
    ],
  },
  fern_07: {
    underfloorFiber: [
      [0.34, 0.64],
      [0.34, 0.682],
      [0.348, 0.742],
      [0.379, 0.79],
      [0.418, 0.8],
      [0.458, 0.766],
      [0.486, 0.752],
      [0.536, 0.751],
      [0.575, 0.756],
      [0.615, 0.746],
      [0.654, 0.728],
      [0.693, 0.731],
      [0.732, 0.734],
      [0.772, 0.718],
      [0.812, 0.669],
    ] as readonly Pt[],
    lowerSagBranch: [
      [0.34, 0.682],
      [0.356, 0.772],
      [0.405, 0.818],
      [0.458, 0.78],
      [0.486, 0.756],
    ] as readonly Pt[],
    ledColumnsX: [
      [0.32, 0.354],
      [0.398, 0.43],
    ] as const,
    ledRowsY: [0.33, 0.362, 0.394, 0.426, 0.458, 0.49, 0.522, 0.554] as const,
  },
  fern_08: {
    phoneScreenQuad: {
      tl: [0.401, 0.453] as Pt,
      tr: [0.449, 0.47] as Pt,
      br: [0.402, 0.576] as Pt,
      bl: [0.356, 0.556] as Pt,
    } satisfies Quad,
    phoneCenter: [0.402, 0.514] as Pt,
    cards: {
      card_top: [0.622, 0.408] as Pt,
      card_mid_left: [0.551, 0.479] as Pt,
      card_center: [0.643, 0.506] as Pt,
      card_mid_right: [0.747, 0.512] as Pt,
      card_bot_left: [0.551, 0.608] as Pt,
      card_bot_right: [0.68, 0.628] as Pt,
    } as Record<string, Pt>,
    edges: [
      ["card_top", "card_center"],
      ["card_top", "card_mid_right"],
      ["card_mid_left", "card_center"],
      ["card_mid_left", "card_bot_left"],
      ["card_center", "card_mid_right"],
      ["card_center", "card_bot_left"],
      ["card_center", "card_bot_right"],
      ["card_bot_left", "card_bot_right"],
    ] as const,
  },
} as const;
