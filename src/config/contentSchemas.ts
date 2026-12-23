import { z } from "astro/zod";

export const localizedTextSchema = z.object({
  fr: z.string().min(1),
  en: z.string().min(1),
});

export const brandKeySchema = z.enum([
  "twitch",
  "youtube",
  "tiktok",
  "bluesky",
  "x",
  "telegram",
  "discord",
  "github",
  "gumroad",
  "deviantart",
  "furaffinity",
  "vrchat",
  "steam",
  "minecraft",
  "nintendoSwitch",
]);

const toneSchema = z.enum(["primary", "secondary", "tertiary", "accent"]);

export const gamingShowcaseSchema = z.object({
  id: z.string().min(1),
  anchorId: z.string().min(1),
  presetId: z.enum(["etoile5-cutepose", "etoile5-tpose", "etoile-minecraft-lantern"]),
  tone: toneSchema,
  iconName: z.string().min(1),
  title: localizedTextSchema,
  subtitle: localizedTextSchema,
  modelPath: z.string().min(1),
  fallbackModelPath: z.string().min(1).optional(),
  dreamAddress: z.string().min(1).optional(),
  placeholderNote: localizedTextSchema,
  chips: z.array(
    z.object({
      id: z.string().min(1),
      iconName: z.string().min(1),
      copyValue: z.string().min(1).optional(),
      label: localizedTextSchema,
    }),
  ),
});

export const gamingNintendoSchema = z.object({
  handle: z.string().min(1),
  friendCode: z.string().min(1),
  islandName: z.string().min(1),
  dreamAddress: z.string().min(1),
  nativeFruit: localizedTextSchema,
  statusNote: localizedTextSchema,
});

export const gamingProfilesSchema = z.object({
  profiles: z.array(
    z.object({
      id: z.string().min(1),
      platform: z.string().min(1),
      brandKey: brandKeySchema.optional(),
      iconName: z.string().min(1),
      handle: z.string().min(1),
      copyValue: z.string().min(1),
      url: z.url().optional(),
      note: localizedTextSchema,
    }),
  ),
  playstyleTags: z.array(
    z.object({
      id: z.string().min(1),
      iconName: z.string().min(1),
      tone: toneSchema,
      label: localizedTextSchema,
    }),
  ),
});

export const gamingArchiveSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  platform: z.string().min(1),
  iconName: z.string().min(1),
  tone: toneSchema,
  genre: localizedTextSchema,
  vibe: localizedTextSchema,
});
