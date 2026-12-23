export type CandyHaloTone = "candy" | "mint";

export type CandyStarSwatchId =
  | "pink"
  | "rose"
  | "sky"
  | "cyan"
  | "blue"
  | "green"
  | "gold";

export type CandyStarSwatch = {
  readonly id: CandyStarSwatchId;
  readonly hexLabel: string;
  readonly fillVar: string;
};

export type CandyShapeHost = {
  readonly getAttribute: (name: string) => string | null;
  readonly setAttribute: (name: string, value: string) => void;
  readonly replaceChildren: () => void;
  readonly insertAdjacentHTML: (position: InsertPosition, html: string) => void;
};

const COOKIE_PATH =
  "M 50.00 3.00 C 54.94 3.00, 57.74 11.32, 63.34 13.35 C 68.93 15.39, 76.43 10.82, 80.21 14.00 C 84.00 17.17, 80.80 25.34, 83.77 30.50 C 86.75 35.66, 95.43 36.97, 96.29 41.84 C 97.14 46.70, 89.44 50.91, 88.41 56.77 C 87.37 62.64, 93.17 69.22, 90.70 73.50 C 88.23 77.78, 79.63 76.05, 75.07 79.88 C 70.51 83.70, 70.72 92.48, 66.07 94.17 C 61.43 95.86, 55.95 89.00, 50.00 89.00 C 44.05 89.00, 38.57 95.86, 33.93 94.17 C 29.28 92.48, 29.49 83.70, 24.93 79.88 C 20.37 76.05, 11.77 77.78, 9.30 73.50 C 6.83 69.22, 12.63 62.64, 11.59 56.77 C 10.56 50.91, 2.86 46.70, 3.71 41.84 C 4.57 36.97, 13.25 35.66, 16.23 30.50 C 19.20 25.34, 16.00 17.17, 19.79 14.00 C 23.57 10.82, 31.07 15.39, 36.66 13.35 C 42.26 11.32, 45.06 3.00, 50.00 3.00 Z";

const STAR_PATH =
  "M50 10 L61 36 L89 39 L67 57 L74 85 L50 70 L26 85 L33 57 L11 39 L39 36 Z";

export const CANDY_XP_STAR_SWATCHES: readonly CandyStarSwatch[] = [
  { id: "pink", hexLabel: "#F49EC3", fillVar: "var(--candy-swatch-pink)" },
  { id: "rose", hexLabel: "#C64976", fillVar: "var(--candy-swatch-rose)" },
  { id: "cyan", hexLabel: "#A8F4FF", fillVar: "var(--candy-swatch-cyan)" },
  { id: "blue", hexLabel: "#267FD4", fillVar: "var(--candy-swatch-blue)" },
  { id: "green", hexLabel: "#75C968", fillVar: "var(--candy-swatch-green)" },
  { id: "gold", hexLabel: "#FFC438", fillVar: "var(--candy-swatch-gold)" },
];

type HaloGradientStops = {
  readonly start: string;
  readonly mid: string;
  readonly end: string;
};

const HALO_STOPS: Readonly<Record<CandyHaloTone, HaloGradientStops>> = {
  candy: {
    start: "var(--candy-swatch-rose)",
    mid: "var(--candy-swatch-pink)",
    end: "var(--candy-swatch-blue)",
  },
  mint: {
    start: "var(--candy-swatch-green)",
    mid: "var(--candy-swatch-cyan)",
    end: "var(--candy-swatch-blue)",
  },
};

export function resolveCandyStarSwatch(id: CandyStarSwatchId): CandyStarSwatch {
  const match = CANDY_XP_STAR_SWATCHES.find((swatch) => swatch.id === id);
  return match ?? CANDY_XP_STAR_SWATCHES[0]!;
}

export function buildCookieBadgeSvg(tone: CandyHaloTone, gradientId: string): string {
  const stops = HALO_STOPS[tone];
  return [
    `<svg viewBox="0 0 100 100" class="candy-shape-svg" aria-hidden="true" focusable="false">`,
    `<defs><linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">`,
    `<stop offset="0%" stop-color="${stops.start}" />`,
    `<stop offset="55%" stop-color="${stops.mid}" />`,
    `<stop offset="100%" stop-color="${stops.end}" />`,
    `</linearGradient></defs>`,
    `<path d="${COOKIE_PATH}" fill="url(#${gradientId})" stroke="var(--candy-cookie-stroke)" stroke-width="3.5" />`,
    `</svg>`,
  ].join("");
}

export function buildStarSwatchSvg(swatch: CandyStarSwatch, compact: boolean): string {
  const strokeWidth = compact ? "8" : "7";
  return [
    `<svg viewBox="0 0 100 100" class="candy-shape-svg candy-star-drop" aria-hidden="true" focusable="false">`,
    `<path d="${STAR_PATH}" fill="${swatch.fillVar}" stroke="var(--candy-star-stroke)" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round" />`,
    `</svg>`,
  ].join("");
}

export function syncCandyShapeHost(host: CandyShapeHost | null, markup: string): void {
  if (host === null) {
    return;
  }
  if (host.getAttribute("data-candy-svg") === markup) {
    return;
  }
  host.setAttribute("data-candy-svg", markup);
  host.replaceChildren();
  host.insertAdjacentHTML("afterbegin", markup);
}
