import type { LocalizedString } from "../stores/uiStore";

type MarkingCategory = "constellation" | "marking" | "accessory";

export type MarkingDetailItem = {
  readonly id: string;
  readonly category: MarkingCategory;
  readonly iconName: string;
  readonly imageSrc: string;
  readonly label: LocalizedString;
  readonly description: LocalizedString;
};

export type ExpressionItem = {
  readonly id: string;
  readonly imageSrc: string;
  readonly label: LocalizedString;
  readonly note: LocalizedString;
};

export const MARKINGS_AND_ACCESSORIES: readonly MarkingDetailItem[] = [
  {
    id: "constellations-right-arm",
    category: "constellation",
    iconName: "auto_awesome",
    imageSrc: "/images/ref/details/right-arm.png",
    label: { fr: "Bras droit", en: "Right Arm" },
    description: {
      fr: "Constellation bioluminescente cyan sur le bras droit, entourée de petites étoiles dorées et pâles.",
      en: "Bioluminescent cyan constellation on the right arm accented with tiny pale-cyan and gold stars.",
    },
  },
  {
    id: "constellations-left-arm",
    category: "constellation",
    iconName: "auto_awesome",
    imageSrc: "/images/ref/details/left-arm.png",
    label: { fr: "Bras gauche", en: "Left Arm" },
    description: {
      fr: "Constellation étoilée à 4 sommets brillants sur le bras gauche, accompagnée d'une petite étoile dorée.",
      en: "Four-point radiant star constellation across the left arm with a companion golden sparkle.",
    },
  },
  {
    id: "constellations-left-hip",
    category: "constellation",
    iconName: "auto_awesome",
    imageSrc: "/images/ref/details/left-hip.png",
    label: { fr: "Hanche gauche", en: "Left Hip" },
    description: {
      fr: "Constellation façon Grande Ourse lumineuse dessinée sur la hanche gauche.",
      en: "Big Dipper-inspired luminous constellation mapped across the left hip.",
    },
  },
  {
    id: "constellations-right-hip",
    category: "constellation",
    iconName: "auto_awesome",
    imageSrc: "/images/ref/details/right-hip.png",
    label: { fr: "Hanche droite", en: "Right Hip" },
    description: {
      fr: "Constellation d'Orion (sablier + ceinture à 3 étoiles) visible sur le flanc et la hanche droite.",
      en: "Orion-inspired hourglass & three-star belt constellation glowing on the right hip.",
    },
  },
  {
    id: "constellations-ears",
    category: "constellation",
    iconName: "stars",
    imageSrc: "/images/ref/details/ears-back.png",
    label: { fr: "Revers des oreilles (miroir)", en: "Back of Ears (Mirrored)" },
    description: {
      fr: "Constellations symétriques en miroir au dos des longues oreilles de lapin + boucle d'oreille étoile dorée.",
      en: "Mirrored starry patterns on the back of the rabbit ears paired with the golden star earring.",
    },
  },
  {
    id: "constellations-wings",
    category: "constellation",
    iconName: "flare",
    imageSrc: "/images/ref/details/wings.png",
    label: { fr: "Ailes", en: "Wings" },
    description: {
      fr: "Motifs constellés cyan lumineux flottant dans la membrane translucide des ailes de dragon.",
      en: "Bioluminescent cyan constellation webs suspended inside the translucent dragon wings.",
    },
  },
  {
    id: "pawpads-hand",
    category: "marking",
    iconName: "back_hand",
    imageSrc: "/images/ref/details/hand-pawpad.png",
    label: { fr: "Coussinets mains", en: "Hand Pawpad" },
    description: {
      fr: "Coussinets lumineux cyan doux sur les paumes des mains de dragon.",
      en: "Softly glowing cyan paw pads on the palms of the rounded dragon hands.",
    },
  },
  {
    id: "pawpads-foot",
    category: "marking",
    iconName: "pets",
    imageSrc: "/images/ref/details/foot-pawpad.png",
    label: { fr: "Coussinets pattes", en: "Foot Pawpad" },
    description: {
      fr: "Coussinets bioluminescents à 4 doigts sous les pattes arrière.",
      en: "Four-toe bioluminescent paw pads beneath the dragon feet.",
    },
  },
  {
    id: "belly-star",
    category: "marking",
    iconName: "star",
    imageSrc: "/images/ref/details/belly-star.png",
    label: { fr: "Étoile ventrale", en: "Belly Star (Transparent)" },
    description: {
      fr: "Grande étoile lumineuse translucide sur le ventre avec halo cyan bioluminescent.",
      en: "Large translucent belly star marking with a bright cyan bioluminescent glow.",
    },
  },
  {
    id: "led-scarf",
    category: "accessory",
    iconName: "emoji_emotions",
    imageSrc: "/images/ref/details/scarf-led.png",
    label: { fr: "Bandana LED complet", en: "Full LED Bandana" },
    description: {
      fr: "Bandana vert citron complet (noué autour du cou) à 16 expressions animées synchronisées à l'humeur.",
      en: "Complete lime-green neck bandana with 16 animated expressions synced to mood and auto-blinks.",
    },
  },
  {
    id: "earring-ribbon",
    category: "accessory",
    iconName: "workspace_premium",
    imageSrc: "/images/ref/details/ribbon-bell.png",
    label: { fr: "Ruban + Grelot", en: "Ribbon + Bell" },
    description: {
      fr: "Nœud vert attaché à la base de la queue à pointe cœur, surmonté d'un grelot doré rond.",
      en: "Green bow tied at the base of the heart-tipped tail with a round golden jingle bell.",
    },
  },
];

export const EXPRESSION_SHEET_ITEMS: readonly ExpressionItem[] = [
  {
    id: "standard",
    imageSrc: "/images/ref/expressions/01_neutral.png",
    label: { fr: "Standard", en: "Standard" },
    note: {
      fr: "Expression neutre, douce et curieuse.",
      en: "Calm, gentle, and curious baseline expression.",
    },
  },
  {
    id: "smirk",
    imageSrc: "/images/ref/expressions/03_smirk.png",
    label: { fr: "Smirk / Coin de truffe", en: "Smirk" },
    note: { fr: "Sourire en coin signature, espiègle et joueur.", en: "Signature playful sideways smirk." },
  },
  {
    id: "happy",
    imageSrc: "/images/ref/expressions/02_happy.png",
    label: { fr: "Happy", en: "Happy" },
    note: { fr: "Grand sourire radieux et joyeux.", en: "Bright, beaming joyful smile." },
  },
  {
    id: "nerd-derp",
    imageSrc: "/images/ref/expressions/07_xd.png",
    label: { fr: "Nerd / Derp", en: "Nerd / Derp" },
    note: { fr: "Rire goofy et énergie gremlin assumée.", en: "Goofy laugh and full gremlin nerd energy." },
  },
  {
    id: "booped",
    imageSrc: "/images/ref/expressions/09_surprised.png",
    label: { fr: "Booped!", en: "Booped!" },
    note: {
      fr: "Surprise instantanée après un boop de truffe.",
      en: "Instant wide-eyed surprise after a snout boop.",
    },
  },
  {
    id: "sleepy",
    imageSrc: "/images/ref/expressions/05_relaxed.png",
    label: { fr: "Sleepy", en: "Sleepy" },
    note: { fr: "Mode cosy détendu et somnolent.", en: "Cozy relaxed sleepy vibes." },
  },
  {
    id: "excited",
    imageSrc: "/images/ref/expressions/06_wink.png",
    label: { fr: "Excited", en: "Excited" },
    note: {
      fr: "Clin d'œil enthousiaste prêt à lancer un projet.",
      en: "Enthusiastic wink ready for shenanigans.",
    },
  },
  {
    id: "starry-eyed",
    imageSrc: "/images/ref/expressions/04_star_eyes.png",
    label: { fr: "Starry-eyed", en: "Starry-eyed" },
    note: {
      fr: "Étoiles dans les yeux devant une découverte tech ou spatiale.",
      en: "Literal stars in eyes over space or tech finds.",
    },
  },
  {
    id: "pout",
    imageSrc: "/images/ref/expressions/08_zitome.png",
    label: { fr: "Pout", en: "Pout" },
    note: { fr: "Moue boudeuse mi-sérieuse, mi-taquine.", en: "Playful half-serious pouty stare." },
  },
  {
    id: "grumpy",
    imageSrc: "/images/ref/expressions/10_angry_puff.png",
    label: { fr: "Grumpy", en: "Grumpy" },
    note: { fr: "Joues gonflées de petite gargouille râleuse.", en: "Puffed-cheek grumpy pocket gargoyle." },
  },
  {
    id: "blushing",
    imageSrc: "/images/ref/expressions/11_cry.png",
    label: { fr: "Blushing", en: "Blushing" },
    note: {
      fr: "Ému, gêné et très sensible aux compliments.",
      en: "Flustered, emotional, and weak to compliments.",
    },
  },
  {
    id: "dizzy",
    imageSrc: "/images/ref/expressions/12_dizzy.png",
    label: { fr: "Dizzy / Étourdi", en: "Dizzy" },
    note: {
      fr: "Mode étourdi / vertiges après trop de shaders et de bonbons au citron.",
      en: "Full dizzy spin after too many shaders and lemon candies.",
    },
  },
];
