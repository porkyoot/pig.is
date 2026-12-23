export type FancyBorderSemanticColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "primaryContainer"
  | "secondaryContainer"
  | "tertiaryContainer"
  | "error";

export type FancyBorderPalette = "candy" | "mint" | "sunset" | "aurora";
export type FancyBorderThickness = "hairline" | "thick";
export type FancyBorderSpeed = "fast" | "normal" | "slow";

export function resolveFancyBorderPalette(colors?: readonly FancyBorderSemanticColor[]): FancyBorderPalette {
  const first = colors?.[0];
  const second = colors?.[1];
  if (first === "tertiary") {
    return "mint";
  }
  if (first === "secondary") {
    return "aurora";
  }
  if (first === "primary" && second === "tertiary") {
    return "sunset";
  }
  return "candy";
}
