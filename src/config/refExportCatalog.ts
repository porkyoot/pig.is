import type { LocalizedString } from "../stores/uiStore";
import {
  EXPRESSION_SHEET_ITEMS,
  type ExpressionItem,
  MARKINGS_AND_ACCESSORIES,
  type MarkingDetailItem,
} from "./refExpressionsCatalog";
import {
  ANATOMY_ANNOTATIONS,
  buildRefsheetDownloadPath,
  buildRefsheetFilename,
  OFFICIAL_PALETTE,
  REF_CREDITS,
  REF_EXPORT_DOWNLOADS,
  TURNAROUND_POSES,
} from "./refSheetCatalog";

const KEY_EXPRESSION_IDS = [
  "smirk",
  "happy",
  "starry-eyed",
  "excited",
  "nerd-derp",
  "booped",
  "grumpy",
  "blushing",
  "dizzy",
] as const;

function swatchHex(id: (typeof OFFICIAL_PALETTE)[number]["swatchId"]): string {
  return OFFICIAL_PALETTE.find((s) => s.swatchId === id)?.hex ?? "";
}

const HEX_ROSE = swatchHex("rose");
const HEX_GREEN = swatchHex("green");
const HEX_GOLD = swatchHex("gold");
const HEX_CYAN = swatchHex("cyan");

export const REF_EXPORT_COPY = {
  pageTitle: {
    fr: "Étoile — Fiche de Référence Artiste (16:9)",
    en: "Étoile — Artist Reference Sheet (16:9)",
  },
  pronouns: { fr: "iel / il", en: "they / he" },
  speciesLine: {
    fr: "Snorklin (Cochon × Dragon × Lapin) · @porkyoot · #EtoileArt · pig.is/ref",
    en: "Snorklin (Pig × Dragon × Rabbit) · @porkyoot · #EtoileArt · pig.is/ref",
  },
  paletteHeading: { fr: "Palette plate (pipette)", en: "Flat Palette (Eyedropper)" },
  turnaroundHeading: { fr: "Turnaround & Silhouette", en: "Turnaround & Silhouette" },
  turnaroundMeta: {
    fr: "4 vues alignées · Face · Profil · Dos · Gargoyle",
    en: "4 aligned views · Front · Profile · Back · Gargoyle",
  },
  anatomyHeading: { fr: "Repères anatomiques", en: "Anatomy Key" },
  constellationsHeading: {
    fr: `Constellations bioluminescentes (${HEX_CYAN})`,
    en: `Bioluminescent Constellations (${HEX_CYAN})`,
  },
  markingsHeading: {
    fr: "Coussinets, Étoile ventrale & Accessoires",
    en: "Pawpads, Belly Star & Accessories",
  },
  expressionsHeading: {
    fr: "9 Expressions clés (Visage & Bandana)",
    en: "9 Key Expressions (Face & Bandana)",
  },
  ruleChubby: {
    fr: "Proportions chubby / bien rondes toujours !",
    en: "Always chubby / plump proportions!",
  },
  ruleSfw: {
    fr: "SFW uniquement · fun & chaotique",
    en: "SFW only · wholesome & chaotic",
  },
  creditPill: {
    fr: `Base ${REF_CREDITS.baseAvatarName} + 3D DIY (@porkyoot)`,
    en: `Base ${REF_CREDITS.baseAvatarName} + DIY 3D (@porkyoot)`,
  },
  accessoryScarfNote: {
    fr: `Vert ${HEX_GREEN} · 16 visages LED réactifs`,
    en: `Lime ${HEX_GREEN} · 16 reactive LED faces`,
  },
  accessoryRibbonNote: {
    fr: `Nœud ${HEX_GREEN} + grelot doré ${HEX_GOLD}`,
    en: `Bow ${HEX_GREEN} + golden bell ${HEX_GOLD}`,
  },
  bellyStarShort: {
    fr: "Étoile ventrale",
    en: "Belly Star",
  },
} as const satisfies Record<string, LocalizedString>;

export const CONCISE_SWATCH_LABELS: Readonly<Record<string, LocalizedString>> = {
  pink: { fr: "Corps", en: "Body" },
  rose: { fr: "Truffe", en: "Snout" },
  sky: { fr: "Cheveux", en: "Hair Top" },
  blue: { fr: "Pointes", en: "Hair Tip" },
  green: { fr: "Bandana", en: "Scarf" },
  gold: { fr: "Or / Grelot", en: "Gold / Bell" },
  cyan: { fr: "Lueur cyan", en: "Cyan Glow" },
};

export const CONCISE_ANATOMY_NOTES: Readonly<Record<string, LocalizedString>> = {
  snout: {
    fr: `Museau rond rose framboise (${HEX_ROSE}), très expressif.`,
    en: `Rounded raspberry pig snout (${HEX_ROSE}), very expressive.`,
  },
  ears: {
    fr: "Longues oreilles tombantes + constellations miroir au dos & boucle étoile.",
    en: "Long floppy ears + mirrored back constellations & gold star earring.",
  },
  wings: {
    fr: "Membrane aurore translucide + nervures cyan & 4 étoiles aux pointes.",
    en: "Translucent aurora membrane + cyan veins & 4 glowing wingtip stars.",
  },
  belly: {
    fr: "Grande étoile cyan translucide au centre du ventre.",
    en: "Large translucent cyan star glowing softly on the belly.",
  },
  scarf: {
    fr: `Bandana vert citron (${HEX_GREEN}) synchronisé aux émotions.`,
    en: `Lime bandana (${HEX_GREEN}) synced to Étoile's expressions.`,
  },
  tail: {
    fr: `Queue ronde à pointe cœur (${HEX_ROSE}) + ruban vert & grelot doré.`,
    en: `Plump heart-tipped tail (${HEX_ROSE}) + green bow & gold jingle bell.`,
  },
  paws: {
    fr: "Corps bien rondouillet (chubby) + griffes & coussinets cyan lumineux.",
    en: "Faithfully chubby body + dragon claws & glowing cyan pawpads.",
  },
};

export function getExportConstellations(): readonly MarkingDetailItem[] {
  return MARKINGS_AND_ACCESSORIES.filter((item) => item.category === "constellation");
}

export function getExportMarkings(): readonly MarkingDetailItem[] {
  return MARKINGS_AND_ACCESSORIES.filter((item) => item.category === "marking");
}

export function getExportAccessories(): readonly MarkingDetailItem[] {
  return MARKINGS_AND_ACCESSORIES.filter((item) => item.category === "accessory");
}

export function getExportKeyExpressions(): readonly ExpressionItem[] {
  return KEY_EXPRESSION_IDS.map((id) => {
    const found = EXPRESSION_SHEET_ITEMS.find((item) => item.id === id);
    if (found === undefined) {
      throw new Error(`Missing key expression '${id}' in EXPRESSION_SHEET_ITEMS`);
    }
    return found;
  });
}

export {
  ANATOMY_ANNOTATIONS,
  buildRefsheetDownloadPath,
  buildRefsheetFilename,
  OFFICIAL_PALETTE,
  REF_EXPORT_DOWNLOADS,
  TURNAROUND_POSES,
};
