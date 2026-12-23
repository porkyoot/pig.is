import type { LocalizedString } from "../stores/uiStore";

type ProfileChipTone = "primary" | "secondary" | "tertiary" | "accent";

export type ProfileChipItem = {
  readonly id: string;
  readonly iconName: string;
  readonly tone: ProfileChipTone;
  readonly label: LocalizedString;
};

export const HUB_PROFILE_DATA = {
  name: "Étoile",
  handle: "@porkyoot",
  domain: "pig.is",
  portraitSrc: "/images/etoile/portrait-cutepose.png",
  portraitAlt: {
    fr: "Illustration d'Étoile le Snorklyn stellaire",
    en: "Illustration of Étoile the cosmic Snorklyn",
  } satisfies LocalizedString,
  snoutCta: {
    fr: "BOOP MA TRUFFE !",
    en: "BOOP MY SNOUT!",
  } satisfies LocalizedString,
  snoutAria: {
    fr: "Booper la truffe d'Étoile",
    en: "Boop Étoile's snout",
  } satisfies LocalizedString,
  snoutCountUnit: {
    fr: "boops",
    en: "boops",
  } satisfies LocalizedString,
  copiedLabel: {
    fr: "copié !",
    en: "copied!",
  } satisfies LocalizedString,
  copyHandleAria: {
    fr: "Copier le pseudo @porkyoot",
    en: "Copy @porkyoot handle",
  } satisfies LocalizedString,
  copyDomainAria: {
    fr: "Copier le domaine pig.is",
    en: "Copy pig.is domain",
  } satisfies LocalizedString,
  pronounBadges: [
    {
      id: "pronouns",
      iconName: "badge",
      tone: "primary",
      label: { fr: "iel / il", en: "they/them · he/him" },
    },
    {
      id: "title-gargoyle",
      iconName: "auto_awesome",
      tone: "accent",
      label: { fr: "Dr / Gargouille", en: "Dr / Gargoyle" },
    },
  ] satisfies readonly ProfileChipItem[],
  identityBadges: [
    {
      id: "species",
      iconName: "pets",
      tone: "secondary",
      label: { fr: "Snorklyn · Bestiôle", en: "Snorklyn · Critter" },
    },
    {
      id: "fatfur",
      iconName: "star",
      tone: "primary",
      label: { fr: "Fat Fur FR/EN", en: "Fat Fur FR/EN" },
    },
    {
      id: "queer",
      iconName: "favorite",
      tone: "tertiary",
      label: { fr: "Queer Ace/NB", en: "Queer Ace/NB" },
    },
    {
      id: "phd",
      iconName: "school",
      tone: "accent",
      label: { fr: "Docteur en IA & Enseignant", en: "AI PhD & Lecturer" },
    },
  ] satisfies readonly ProfileChipItem[],
  bio: {
    en: "Chaotic, chubby & full of pixels · Nerd gremlin · Playful menace. Snorklyn on the outside (pig · dragon · bunny), pocket gargoyle at heart.",
    fr: "Rondouillet, chaotique & bourré de pixels · Gremlin nerd · Menace joueuse. Snorklyn d'apparence (cochon · dragon · lapin), bestiôle-gargouille dans l'âme.",
  } satisfies LocalizedString,
} as const;
