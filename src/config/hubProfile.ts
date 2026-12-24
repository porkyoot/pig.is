import type { LocalizedString } from "../stores/uiStore";
import type { CuteEmojiId } from "../tokens/emojiPack";

type ProfileChipTone = "primary" | "secondary" | "tertiary" | "accent";

export type ProfileChipItem = {
  readonly id: string;
  readonly emojis: readonly CuteEmojiId[];
  readonly tone: ProfileChipTone;
  readonly label: LocalizedString;
};

export const HUB_PROFILE_DATA = {
  name: "Étoile",
  handle: "@porkyoot",
  domain: "pig.is",
  portraitSrc: "/images/etoile/profile-avatar.webp",
  portraitAlt: {
    fr: "Illustration d'Étoile le Snorklin stellaire",
    en: "Illustration of Étoile the cosmic Snorklin",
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
  pronounBadges: [
    {
      id: "pronouns",
      emojis: ["speechPronouns"],
      tone: "primary",
      label: { fr: "iel / il", en: "they/them · he/him" },
    },
    {
      id: "langs",
      emojis: ["flagFr", "flagGb"],
      tone: "secondary",
      label: { fr: "FR / EN", en: "FR / EN" },
    },
    {
      id: "gargoyle",
      emojis: ["gargoyle"],
      tone: "accent",
      label: { fr: "Dr / Gargouille", en: "Dr / Gargoyle" },
    },
  ] satisfies readonly ProfileChipItem[],
  identityBadges: [
    {
      id: "snorklin",
      emojis: ["pig"],
      tone: "secondary",
      label: { fr: "Snorklin", en: "Snorklin" },
    },
    {
      id: "fatfur",
      emojis: ["sparkles"],
      tone: "primary",
      label: { fr: "Fat Fur", en: "Fat Fur" },
    },
    {
      id: "queer",
      emojis: ["flagPride"],
      tone: "tertiary",
      label: { fr: "Queer", en: "Queer" },
    },
    {
      id: "ace",
      emojis: ["flagAce"],
      tone: "tertiary",
      label: { fr: "Ace", en: "Ace" },
    },
    {
      id: "nb",
      emojis: ["flagNb"],
      tone: "tertiary",
      label: { fr: "NB", en: "NB" },
    },
    {
      id: "phd",
      emojis: ["gradCap"],
      tone: "accent",
      label: { fr: "Docteur en IA", en: "AI PhD" },
    },
    {
      id: "lecturer",
      emojis: ["teacher"],
      tone: "accent",
      label: { fr: "Enseignant", en: "Lecturer" },
    },
  ] satisfies readonly ProfileChipItem[],
  bio: {
    en: "✨ Chaotic, chubby & full of pixels 👾 · Nerd gremlin 🍋 · Playful menace 💫. Snorklin on the outside (🐷 pig · 🐉 dragon · 🐰 bunny), pocket gargoyle at heart 🪨💖.",
    fr: "✨ Rondouillet, chaotique & bourré de pixels 👾 · Gremlin nerd 🍋 · Menace joueuse 💫. Snorklin d'apparence (🐷 cochon · 🐉 dragon · 🐰 lapin), bestiôle-gargouille dans l'âme 🪨💖.",
  } satisfies LocalizedString,
} as const;
