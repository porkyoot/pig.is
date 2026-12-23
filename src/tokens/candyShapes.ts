export type CandyStarSwatchId = "pink" | "rose" | "sky" | "blue" | "green" | "gold" | "cyan";

export type CandyStarSwatch = {
  readonly id: CandyStarSwatchId;
  readonly hexLabel: string;
  readonly fillVar: string;
};

const SWATCH_BY_ID: Readonly<Record<CandyStarSwatchId, CandyStarSwatch>> = {
  pink: { id: "pink", hexLabel: "#F49EC5", fillVar: "var(--candy-swatch-pink)" },
  rose: { id: "rose", hexLabel: "#C64976", fillVar: "var(--candy-swatch-rose)" },
  sky: { id: "sky", hexLabel: "#58D5E8", fillVar: "var(--candy-swatch-sky)" },
  blue: { id: "blue", hexLabel: "#267FD4", fillVar: "var(--candy-swatch-blue)" },
  green: { id: "green", hexLabel: "#75C960", fillVar: "var(--candy-swatch-green)" },
  gold: { id: "gold", hexLabel: "#FFC438", fillVar: "var(--candy-swatch-gold)" },
  cyan: { id: "cyan", hexLabel: "#A8F4FF", fillVar: "var(--candy-swatch-cyan)" },
};

export const CANDY_STAR_ORDER: readonly CandyStarSwatchId[] = [
  "pink",
  "rose",
  "sky",
  "blue",
  "green",
  "gold",
  "cyan",
];

export const CANDY_XP_STAR_SWATCHES: readonly CandyStarSwatch[] = CANDY_STAR_ORDER.map(
  (id) => SWATCH_BY_ID[id],
);

export function resolveCandyStarSwatch(id: CandyStarSwatchId): CandyStarSwatch {
  return SWATCH_BY_ID[id];
}
