export type CuteEmojiId =
  | "flagFr"
  | "flagGb"
  | "flagPride"
  | "flagAce"
  | "flagNb"
  | "pig"
  | "dragon"
  | "bunny"
  | "gargoyle"
  | "sparkles"
  | "gradCap"
  | "teacher"
  | "lemon"
  | "pixelAlien"
  | "heartSparkle"
  | "speechPronouns"
  | "comet";

export const CUTE_EMOJI_ASSETS: Readonly<Record<CuteEmojiId, string>> = {
  flagFr: "/icons/emojis/flag-fr.svg",
  flagGb: "/icons/emojis/flag-gb.svg",
  flagPride: "/icons/emojis/flag-pride.svg",
  flagAce: "/icons/emojis/flag-ace.svg",
  flagNb: "/icons/emojis/flag-nb.svg",
  pig: "/icons/emojis/pig.svg",
  dragon: "/icons/emojis/dragon.svg",
  bunny: "/icons/emojis/bunny.svg",
  gargoyle: "/icons/emojis/gargoyle.svg",
  sparkles: "/icons/emojis/sparkles.svg",
  gradCap: "/icons/emojis/grad-cap.svg",
  teacher: "/icons/emojis/teacher.svg",
  lemon: "/icons/emojis/lemon.svg",
  pixelAlien: "/icons/emojis/pixel-alien.svg",
  heartSparkle: "/icons/emojis/heart-sparkle.svg",
  speechPronouns: "/icons/emojis/speech-pronouns.svg",
  comet: "/icons/emojis/comet.svg",
};

const UNICODE_TO_EMOJI_ID: Readonly<Record<string, CuteEmojiId>> = {
  "✨": "sparkles",
  "👾": "pixelAlien",
  "🍋": "lemon",
  "💫": "comet",
  "🐷": "pig",
  "🐉": "dragon",
  "🐰": "bunny",
  "🪨": "gargoyle",
  "💖": "heartSparkle",
};

export type RichTextSegment =
  | { readonly kind: "text"; readonly key: string; readonly value: string }
  | { readonly kind: "emoji"; readonly key: string; readonly id: CuteEmojiId; readonly fallback: string };

const EMOJI_TOKEN_REGEX = /(✨|👾|🍋|💫|🐷|🐉|🐰|🪨|💖)/gu;

export function parseCuteEmojiText(input: string): readonly RichTextSegment[] {
  const parts = input.split(EMOJI_TOKEN_REGEX);
  const out: RichTextSegment[] = [];
  let offset = 0;
  for (const part of parts) {
    if (part.length === 0) {
      continue;
    }
    const mapped = UNICODE_TO_EMOJI_ID[part];
    if (mapped !== undefined) {
      out.push({ kind: "emoji", key: `em-${mapped}-${String(offset)}`, id: mapped, fallback: part });
    } else {
      out.push({ kind: "text", key: `tx-${String(offset)}`, value: part });
    }
    offset += part.length;
  }
  return out;
}
