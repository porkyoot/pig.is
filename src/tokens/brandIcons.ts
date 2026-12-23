import { ALL_BRAND_ICON_PATHS, LIBRARY_BRAND_PATHS } from "./brandIconPaths";

export type BrandIconStyle = "outlined" | "rounded" | "sharp";
export type BrandIconGrade = "low" | "normal" | "high";
export type BrandIconWeight = 200 | 300 | 400 | 500 | 600 | 700;

export type BrandIconHost = {
  readonly getAttribute: (name: string) => string | null;
  readonly setAttribute: (name: string, value: string) => void;
  readonly replaceChildren: () => void;
  readonly insertAdjacentHTML: (position: InsertPosition, html: string) => void;
};

type BrandRenderSpec = {
  readonly name: string;
  readonly styleVariant: BrandIconStyle;
  readonly filled: boolean;
  readonly weight: BrandIconWeight;
  readonly grade: BrandIconGrade;
};

const VARIANT_CAPS: Readonly<Record<BrandIconStyle, { readonly cap: string; readonly join: string }>> = {
  outlined: { cap: "butt", join: "miter" },
  rounded: { cap: "round", join: "round" },
  sharp: { cap: "square", join: "miter" },
};

const WEIGHT_STROKE: Readonly<Record<BrandIconWeight, number>> = {
  200: 1.1,
  300: 1.35,
  400: 1.65,
  500: 1.9,
  600: 2.15,
  700: 2.4,
};

const GRADE_DELTA: Readonly<Record<BrandIconGrade, number>> = {
  low: -0.15,
  normal: 0,
  high: 0.25,
};

export function resolveBrandIconPath(name: string): string | undefined {
  return ALL_BRAND_ICON_PATHS[name];
}

export function isLibraryBrandIcon(name: string): boolean {
  return name in LIBRARY_BRAND_PATHS;
}

function buildBrandSvg(path: string, spec: BrandRenderSpec): string {
  const caps = VARIANT_CAPS[spec.styleVariant];
  const isSolidGlyph = isLibraryBrandIcon(spec.name);
  if (isSolidGlyph || spec.filled) {
    return `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><path d="${path}" /></svg>`;
  }
  const strokeWidth = Math.max(0.8, Math.round((WEIGHT_STROKE[spec.weight] + GRADE_DELTA[spec.grade]) * 100) / 100);
  return `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" aria-hidden="true" focusable="false"><path d="${path}" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="${caps.cap}" stroke-linejoin="${caps.join}" /></svg>`;
}

export function syncBrandIconHost(host: BrandIconHost | null, spec: BrandRenderSpec): void {
  const path = resolveBrandIconPath(spec.name);
  if (host === null || path === undefined) {
    return;
  }
  const svg = buildBrandSvg(path, spec);
  if (host.getAttribute("data-brand-svg") === svg) {
    return;
  }
  host.setAttribute("data-brand-svg", svg);
  host.replaceChildren();
  host.insertAdjacentHTML("afterbegin", svg);
}
