import type { CharacterSwatchId } from "../domain/siteContent";

export type CharacterPaletteToken = {
  readonly id: CharacterSwatchId;
  readonly hex: string;
  readonly swatchVar: string;
};

/* Official Étoile Character Ref Sheet palette (independent from UI semantic tokens) */
export const CHARACTER_PALETTE_TOKENS: readonly CharacterPaletteToken[] = [
  { id: "bodyPink", hex: "#F49EC3", swatchVar: "var(--candy-swatch-pink)" },
  { id: "snoutRaspberry", hex: "#C64976", swatchVar: "var(--candy-swatch-rose)" },
  { id: "hairSky", hex: "#3BB5E8", swatchVar: "var(--candy-swatch-sky)" },
  { id: "hairCobalt", hex: "#267FD4", swatchVar: "var(--candy-swatch-blue)" },
  { id: "bandanaGreen", hex: "#75C968", swatchVar: "var(--candy-swatch-green)" },
  { id: "starGold", hex: "#FFC438", swatchVar: "var(--candy-swatch-gold)" },
  { id: "bellyGlow", hex: "#A8F4FF", swatchVar: "var(--candy-swatch-cyan)" },
];
