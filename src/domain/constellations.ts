export type StarGlyphPoints = 4 | 5;

export type StarTwinklePhase = "fast" | "base" | "slow";

type ConstellationCorner = "top-left" | "bottom-left" | "top-right" | "bottom-right";

type ConstellationStar = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly points: StarGlyphPoints;
  readonly phase: StarTwinklePhase;
};

type ConstellationEdge = {
  readonly id: string;
  readonly from: string;
  readonly to: string;
};

type ConstellationSpec = {
  readonly id: string;
  readonly corner: ConstellationCorner;
  readonly stars: readonly ConstellationStar[];
  readonly edges: readonly ConstellationEdge[];
};

export const CONSTELLATION_VIEWBOX = {
  width: 1000,
  height: 562,
  attr: "0 0 1000 562",
} as const;

export const CORNER_CONSTELLATIONS: readonly ConstellationSpec[] = [
  {
    id: "ursa-dipper",
    corner: "top-left",
    stars: [
      { id: "tl-1", x: 84, y: 66, radius: 9.5, points: 4, phase: "slow" },
      { id: "tl-2", x: 106, y: 98, radius: 10.5, points: 4, phase: "base" },
      { id: "tl-3", x: 170, y: 127, radius: 7.5, points: 4, phase: "fast" },
      { id: "tl-4", x: 228, y: 146, radius: 7.0, points: 4, phase: "slow" },
      { id: "tl-5", x: 241, y: 184, radius: 10.0, points: 4, phase: "base" },
      { id: "tl-6", x: 160, y: 166, radius: 7.2, points: 4, phase: "fast" },
      { id: "tl-7", x: 137, y: 201, radius: 10.5, points: 4, phase: "slow" },
    ],
    edges: [
      { id: "tl-e1", from: "tl-1", to: "tl-2" },
      { id: "tl-e2", from: "tl-2", to: "tl-3" },
      { id: "tl-e3", from: "tl-3", to: "tl-4" },
      { id: "tl-e4", from: "tl-4", to: "tl-5" },
      { id: "tl-e5", from: "tl-5", to: "tl-6" },
      { id: "tl-e6", from: "tl-6", to: "tl-3" },
      { id: "tl-e7", from: "tl-6", to: "tl-7" },
    ],
  },
  {
    id: "southern-diamond",
    corner: "bottom-left",
    stars: [
      { id: "bl-1", x: 78, y: 417, radius: 12.0, points: 4, phase: "base" },
      { id: "bl-2", x: 136, y: 350, radius: 12.5, points: 4, phase: "slow" },
      { id: "bl-3", x: 214, y: 405, radius: 8.5, points: 4, phase: "fast" },
      { id: "bl-4", x: 306, y: 402, radius: 13.5, points: 4, phase: "slow" },
      { id: "bl-5", x: 263, y: 488, radius: 11.5, points: 5, phase: "base" },
      { id: "bl-6", x: 179, y: 466, radius: 9.0, points: 4, phase: "fast" },
    ],
    edges: [
      { id: "bl-e1", from: "bl-1", to: "bl-2" },
      { id: "bl-e2", from: "bl-2", to: "bl-3" },
      { id: "bl-e3", from: "bl-3", to: "bl-4" },
      { id: "bl-e4", from: "bl-4", to: "bl-5" },
      { id: "bl-e5", from: "bl-5", to: "bl-6" },
      { id: "bl-e6", from: "bl-6", to: "bl-3" },
    ],
  },
  {
    id: "celestial-crown",
    corner: "top-right",
    stars: [
      { id: "tr-1", x: 675, y: 89, radius: 7.5, points: 4, phase: "fast" },
      { id: "tr-2", x: 728, y: 103, radius: 7.0, points: 4, phase: "slow" },
      { id: "tr-3", x: 660, y: 180, radius: 8.5, points: 5, phase: "base" },
      { id: "tr-4", x: 719, y: 170, radius: 11.5, points: 5, phase: "slow" },
      { id: "tr-5", x: 780, y: 128, radius: 10.5, points: 4, phase: "base" },
      { id: "tr-6", x: 836, y: 85, radius: 10.5, points: 5, phase: "fast" },
      { id: "tr-7", x: 879, y: 98, radius: 10.0, points: 5, phase: "slow" },
      { id: "tr-8", x: 908, y: 115, radius: 6.5, points: 4, phase: "base" },
      { id: "tr-9", x: 814, y: 196, radius: 9.0, points: 4, phase: "fast" },
      { id: "tr-10", x: 899, y: 218, radius: 8.5, points: 4, phase: "slow" },
      { id: "tr-11", x: 922, y: 248, radius: 6.5, points: 4, phase: "fast" },
      { id: "tr-12", x: 924, y: 268, radius: 8.5, points: 4, phase: "base" },
    ],
    edges: [
      { id: "tr-e1", from: "tr-1", to: "tr-2" },
      { id: "tr-e2", from: "tr-2", to: "tr-4" },
      { id: "tr-e3", from: "tr-3", to: "tr-4" },
      { id: "tr-e4", from: "tr-4", to: "tr-5" },
      { id: "tr-e5", from: "tr-5", to: "tr-6" },
      { id: "tr-e6", from: "tr-6", to: "tr-7" },
      { id: "tr-e7", from: "tr-7", to: "tr-8" },
      { id: "tr-e8", from: "tr-5", to: "tr-9" },
      { id: "tr-e9", from: "tr-9", to: "tr-10" },
      { id: "tr-e10", from: "tr-10", to: "tr-11" },
      { id: "tr-e11", from: "tr-11", to: "tr-12" },
    ],
  },
  {
    id: "dawn-antennas",
    corner: "bottom-right",
    stars: [
      { id: "br-1", x: 768, y: 396, radius: 12.0, points: 4, phase: "slow" },
      { id: "br-2", x: 816, y: 373, radius: 8.0, points: 4, phase: "fast" },
      { id: "br-3", x: 834, y: 439, radius: 9.0, points: 4, phase: "base" },
      { id: "br-4", x: 919, y: 459, radius: 10.5, points: 4, phase: "slow" },
      { id: "br-5", x: 895, y: 511, radius: 10.0, points: 5, phase: "base" },
      { id: "br-6", x: 818, y: 487, radius: 7.5, points: 4, phase: "fast" },
    ],
    edges: [
      { id: "br-e1", from: "br-1", to: "br-3" },
      { id: "br-e2", from: "br-2", to: "br-3" },
      { id: "br-e3", from: "br-3", to: "br-4" },
      { id: "br-e4", from: "br-4", to: "br-5" },
      { id: "br-e5", from: "br-5", to: "br-6" },
      { id: "br-e6", from: "br-6", to: "br-3" },
    ],
  },
];

function fmtCoord(value: number): string {
  return Number(value.toFixed(2)).toString();
}

export function buildStarGlyphPath(x: number, y: number, radius: number, points: StarGlyphPoints): string {
  const r = Math.max(0.5, Number.isFinite(radius) ? radius : 1);
  if (points === 4) {
    const inner = r * 0.22;
    const top = `${fmtCoord(x)} ${fmtCoord(y - r)}`;
    const right = `${fmtCoord(x + r)} ${fmtCoord(y)}`;
    const bottom = `${fmtCoord(x)} ${fmtCoord(y + r)}`;
    const left = `${fmtCoord(x - r)} ${fmtCoord(y)}`;
    return [
      `M ${top}`,
      `Q ${fmtCoord(x + inner)} ${fmtCoord(y - inner)} ${right}`,
      `Q ${fmtCoord(x + inner)} ${fmtCoord(y + inner)} ${bottom}`,
      `Q ${fmtCoord(x - inner)} ${fmtCoord(y + inner)} ${left}`,
      `Q ${fmtCoord(x - inner)} ${fmtCoord(y - inner)} ${top}`,
      "Z",
    ].join(" ");
  }

  const inner = r * 0.42;
  const commands: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const dist = i % 2 === 0 ? r : inner;
    const px = x + Math.cos(angle) * dist;
    const py = y + Math.sin(angle) * dist;
    commands.push(`${i === 0 ? "M" : "L"} ${fmtCoord(px)} ${fmtCoord(py)}`);
  }
  commands.push("Z");
  return commands.join(" ");
}

export function resolveConstellationSegments(constellation: ConstellationSpec): readonly {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}[] {
  const starById = new Map(constellation.stars.map((star) => [star.id, star]));
  const segments: {
    readonly id: string;
    readonly x1: number;
    readonly y1: number;
    readonly x2: number;
    readonly y2: number;
  }[] = [];

  for (const edge of constellation.edges) {
    const fromStar = starById.get(edge.from);
    const toStar = starById.get(edge.to);
    if (fromStar !== undefined && toStar !== undefined) {
      segments.push({
        id: edge.id,
        x1: fromStar.x,
        y1: fromStar.y,
        x2: toStar.x,
        y2: toStar.y,
      });
    }
  }
  return segments;
}
