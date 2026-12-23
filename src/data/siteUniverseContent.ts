import type { UniverseTab } from "../domain/siteContent";

export const SITE_UNIVERSE_TABS: readonly UniverseTab[] = [
  {
    id: "whatIDo",
    title: {
      fr: "Ce que je bricole",
      en: "What I Tinker With",
    },
    items: {
      fr: [
        "3D & avatars/shaders VRChat",
        "Mods & builds Minecraft",
        "Dev logiciel, vibe coding & infra Linux",
        "Graphisme & UI mignonnes",
        "Lives VTuber cosy-chaotiques",
      ],
      en: [
        "3D & VRChat avatars/shaders",
        "Minecraft mods & builds",
        "Software dev, vibe coding & Linux infra",
        "Graphic design & cute UIs",
        "Cozy-chaotic VTuber streams",
      ],
    },
  },
  {
    id: "scienceOmnivore",
    title: {
      fr: "Curiosité encyclopédique",
      en: "Science Omnivore",
    },
    items: {
      fr: [
        "Maths, IA & astrophysique",
        "Chimie, biologie, géologie, matériaux & forge",
        "Anthropologie, linguistique & histoire des sciences",
      ],
      en: [
        "Math, AI & astrophysics",
        "Chemistry, biology, geology, materials & blacksmithing",
        "Anthropology, linguistics & history of science",
      ],
    },
  },
  {
    id: "playlist",
    title: {
      fr: "Dans mes oreilles",
      en: "In My Ears",
    },
    items: {
      fr: [
        "Mode étoile douce : chiptune pétillante, mélodies kawaii & cosy",
        "Mode gargouille sous caféine : happy hardcore, psytrance & breakcore",
      ],
      en: [
        "Soft star mode: sparkling chiptune, kawaii & cozy melodies",
        "Caffeinated gargoyle mode: happy hardcore, psytrance & breakcore",
      ],
    },
  },
  {
    id: "likes",
    title: {
      fr: "J'adore",
      en: "Likes",
    },
    items: {
      fr: [
        "Esthétique fat fur / chubby / rondouillette & pastel",
        "Petites étoiles brillantes",
        "Esprit bestiole / gremlin espiègle",
        "Démonter un sujet pour comprendre comment il marche",
        "Gentillesse sincère",
        "Citrons 🍋",
      ],
      en: [
        "Fat fur / chubby / round & pastel aesthetics",
        "Sparkling little stars",
        "Playful critter / gremlin energy",
        "Taking topics apart to see how they really work",
        "Genuine kindness",
        "Lemons 🍋",
      ],
    },
  },
  {
    id: "dislikes",
    title: {
      fr: "J'aime pas",
      en: "Dislikes",
    },
    items: {
      fr: [
        "Arrogance & gatekeeping scientifique ou technique",
        "Violence & drama toxique",
        "Dogmatisme & refus de l'esprit critique",
        "Boîtes noires propriétaires verrouillées",
        "Aliments amers",
      ],
      en: [
        "Arrogance & scientific or technical gatekeeping",
        "Violence & toxic drama",
        "Dogmatism & refusal of critical thinking",
        "Locked-down proprietary black boxes",
        "Bitter foods",
      ],
    },
  },
];
