import type { LocalizedString } from "../stores/uiStore";
import { CANDY_XP_STAR_SWATCHES, type CandyStarSwatchId } from "../tokens/candyShapes";

export type TurnaroundPoseId = "front" | "side" | "back" | "gargoyle";
export type AnatomyPinId = "snout" | "ears" | "wings" | "belly" | "scarf" | "tail" | "paws";

type TurnaroundPoseItem = {
  readonly id: TurnaroundPoseId;
  readonly iconName: string;
  readonly imageSrc: string;
  readonly visiblePins: readonly AnatomyPinId[];
  readonly label: LocalizedString;
  readonly description: LocalizedString;
};

export type AnatomyAnnotationItem = {
  readonly id: AnatomyPinId;
  readonly number: string;
  readonly iconName: string;
  readonly swatchId: CandyStarSwatchId;
  readonly defaultPose: TurnaroundPoseId;
  readonly label: LocalizedString;
  readonly detail: LocalizedString;
};

type OfficialPaletteEntry = {
  readonly swatchId: CandyStarSwatchId;
  readonly hex: string;
  readonly label: LocalizedString;
};

type FanartRuleItem = {
  readonly id: string;
  readonly iconName: string;
  readonly text: LocalizedString;
};

export const REF_BANNER_COPY = {
  title: "ÉTOILE · OFFICIAL REFERENCE SHEET",
  subtitle: {
    fr: "Le Snorklin (hybride Cochon × Dragon × Lapin) · Dr / Gargouille · @porkyoot",
    en: "The Snorklin (Pig × Dragon × Rabbit hybrid) · Dr / Gargoyle · @porkyoot",
  } satisfies LocalizedString,
} as const;

export function buildRefsheetFilename(locale: "fr" | "en", format: "png" | "pdf"): string {
  return [`etoile-refsheet-${locale}`, format].join(".");
}

export function buildRefsheetDownloadPath(locale: "fr" | "en", format: "png" | "pdf"): string {
  return `/downloads/${buildRefsheetFilename(locale, format)}`;
}

export const REF_EXPORT_DOWNLOADS = {
  fr: {
    png: buildRefsheetDownloadPath("fr", "png"),
    pdf: buildRefsheetDownloadPath("fr", "pdf"),
  },
  en: {
    png: buildRefsheetDownloadPath("en", "png"),
    pdf: buildRefsheetDownloadPath("en", "pdf"),
  },
} as const;

export const TURNAROUND_POSES: readonly TurnaroundPoseItem[] = [
  {
    id: "front",
    iconName: "accessibility_new",
    imageSrc: "/images/ref/turnaround/front.png",
    visiblePins: ["snout", "ears", "wings", "belly", "scarf", "paws"],
    label: { fr: "Face", en: "Front" },
    description: {
      fr: "Vue de face en A-Pose : proportions rondouillettes, truffe, foulard LED vert et étoile ventrale lumineuse.",
      en: "Front A-Pose showing chubby proportions, pig snout, reactive green LED scarf, and glowing tummy star.",
    },
  },
  {
    id: "side",
    iconName: "swipe_right_alt",
    imageSrc: "/images/ref/turnaround/side.png",
    visiblePins: ["snout", "ears", "wings", "belly", "scarf", "tail", "paws"],
    label: { fr: "Profil / Side", en: "Profile / Side" },
    description: {
      fr: "Silhouette de profil (T-Pose) : museau rond, longues oreilles de lapin, ailes translucides, constellation de hanche et queue de dragon.",
      en: "Side T-Pose silhouette highlighting snout, long rabbit ears, translucent starry wings, hip constellation, and dragon tail.",
    },
  },
  {
    id: "back",
    iconName: "waving_hand",
    imageSrc: "/images/ref/turnaround/back.png",
    visiblePins: ["ears", "wings", "tail", "paws"],
    label: { fr: "Dos", en: "Back" },
    description: {
      fr: "Vue de dos (Waving) : grandes ailes étoilées, revers d'oreilles constellés, ruban vert et grelot doré sur la queue.",
      en: "Back waving view showcasing starry wings, mirrored ear constellations, green tail bow, and golden bell.",
    },
  },
  {
    id: "gargoyle",
    iconName: "auto_awesome",
    imageSrc: "/images/ref/turnaround/gargoyle.png",
    visiblePins: ["snout", "ears", "wings", "belly", "scarf", "paws"],
    label: { fr: "Gargoyle", en: "Gargoyle" },
    description: {
      fr: "Pose Gargoyle accroupie : ailes étoilées déployées, sourire espiègle sur le foulard vert et pattes de dragon potelées.",
      en: "Perched Gargoyle crouch pose showing spread starry wings, mischievous green scarf, and chubby dragon paws.",
    },
  },
];

export const ANATOMY_ANNOTATIONS: readonly AnatomyAnnotationItem[] = [
  {
    id: "snout",
    number: "1",
    iconName: "mood",
    swatchId: "rose",
    defaultPose: "front",
    label: { fr: "Truffe de cochon", en: "Pig Snout" },
    detail: {
      fr: "Museau rond rose framboise, très expressif et toujours prêt pour un boop.",
      en: "Rounded raspberry pig snout, expressive and always boopable.",
    },
  },
  {
    id: "ears",
    number: "2",
    iconName: "hearing",
    swatchId: "pink",
    defaultPose: "front",
    label: { fr: "Longues oreilles de lapin", en: "Rabbit Ears" },
    detail: {
      fr: "Longues oreilles tombantes roses avec constellations en miroir au dos et boucle d'oreille étoile dorée.",
      en: "Long floppy pink rabbit ears with mirrored back constellations and a golden star earring.",
    },
  },
  {
    id: "wings",
    number: "3",
    iconName: "flare",
    swatchId: "cyan",
    defaultPose: "back",
    label: { fr: "Ailes de dragon translucides", en: "Translucent Starry Wings" },
    detail: {
      fr: "Ailes translucides teintées d'aurores pastel et parsemées de constellations bioluminescentes cyan.",
      en: "Translucent aurora-tinted dragon wings dusted with bioluminescent cyan constellations.",
    },
  },
  {
    id: "belly",
    number: "4",
    iconName: "star",
    swatchId: "sky",
    defaultPose: "front",
    label: { fr: "Étoile ventrale lumineuse", en: "Glowing Tummy Star" },
    detail: {
      fr: "Grande étoile lumineuse cyan au centre du ventre, translucide sur le pelage.",
      en: "Luminous cyan tummy star glowing softly across the belly.",
    },
  },
  {
    id: "scarf",
    number: "5",
    iconName: "checkroom",
    swatchId: "green",
    defaultPose: "front",
    label: { fr: "Foulard vert réactif", en: "Reactive Green Scarf" },
    detail: {
      fr: "Foulard / bandana vert citron à 16 expressions animées qui réagissent dynamiquement aux émotions d'Étoile.",
      en: "Lime-green LED scarf with 16 animated face expressions synced to Étoile's mood.",
    },
  },
  {
    id: "tail",
    number: "6",
    iconName: "celebration",
    swatchId: "gold",
    defaultPose: "side",
    label: { fr: "Queue de dragon, ruban & grelot", en: "Dragon Tail, Bow & Bell" },
    detail: {
      fr: "Queue de dragon ronde à pointe en cœur ornée d'un nœud vert et d'un grelot doré.",
      en: "Plump heart-tipped dragon tail tied with a green bow and a golden jingle bell.",
    },
  },
  {
    id: "paws",
    number: "7",
    iconName: "pets",
    swatchId: "blue",
    defaultPose: "front",
    label: { fr: "Pattes de dragon & proportions rondouillettes", en: "Chubby Dragon Paws & Proportions" },
    detail: {
      fr: "Silhouette généreusement rondouillette (chubby/fat fur) avec mains et pattes griffues aux coussinets lumineux.",
      en: "Faithfully chubby/fat-fur proportions with rounded clawed dragon hands and glowing paw pads.",
    },
  },
];

const PALETTE_LABELS: Readonly<Record<CandyStarSwatchId, LocalizedString>> = {
  pink: { fr: "Corps", en: "Body" },
  rose: { fr: "Truffe", en: "Snout" },
  sky: { fr: "Cheveux", en: "Hair Base" },
  blue: { fr: "Dégradé cheveux", en: "Hair Gradient" },
  green: { fr: "Foulard réactif", en: "Reactive Scarf" },
  gold: { fr: "Étoile dorée", en: "Belly Star & Earring" },
  cyan: { fr: "Lueur & Constellations", en: "Wing & Paw Glow" },
};

export const OFFICIAL_PALETTE: readonly OfficialPaletteEntry[] = CANDY_XP_STAR_SWATCHES.map((swatch) => ({
  swatchId: swatch.id,
  hex: swatch.hexLabel,
  label: PALETTE_LABELS[swatch.id],
}));

export const FANART_GUIDELINES: readonly FanartRuleItem[] = [
  {
    id: "chubby",
    iconName: "favorite",
    text: {
      fr: "Proportions toujours rondouillettes / chubby — dessine Étoile aussi rond et gros que tu veux ! (ventre doux, pattes potelées, silhouette bien moelleuse).",
      en: "Always keep chubby / plump proportions — feel free to draw Étoile as fat as you want! (soft belly, rounded paws, plush silhouette).",
    },
  },
  {
    id: "playful",
    iconName: "auto_awesome",
    text: {
      fr: "Esprit bienveillant, chaotique & joueur chaleureusement bienvenu (SFW, zéro NSFW).",
      en: "Wholesome, chaotic & playful vibes warmly welcomed (SFW only, no NSFW).",
    },
  },
  {
    id: "share",
    iconName: "alternate_email",
    text: {
      fr: "Partage tes créations en mentionnant @porkyoot ou le tag #EtoileArt !",
      en: "Share your fanart by tagging @porkyoot or using #EtoileArt!",
    },
  },
];

export const REF_CREDITS = {
  baseAvatarName: "AmaamaDaifukuDragons v1.0.3",
  defaultBoothUrl: "https://booth.pm/en/items/7793252",
  diyCredit: {
    fr: "Modèles et modifications 3D faits maison (DIY) par Étoile (@porkyoot), basés sur des avatars japonais (Booth), avec assistance technique / vibecode (rigging, hybridation, textures & shaders).",
    en: "Homemade (DIY) 3D models and modifications by Étoile (@porkyoot), based on Japanese avatars (Booth), crafted with technical assistance / vibecode (rigging, hybridization, textures & shaders).",
  } satisfies LocalizedString,
} as const;
