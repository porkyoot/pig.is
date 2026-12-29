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
  "soundcloud",
  "minecraft",
  "nintendoSwitch",
]);

const toneSchema = z.enum(["primary", "secondary", "tertiary", "accent"]);

export const gamingShowcaseSchema = z.object({
  id: z.string().min(1),
  anchorId: z.string().min(1),
  presetId: z.enum(["etoile5-cutepose", "etoile5-tpose", "etoile-minecraft-lantern", "etoile-acnh"]),
  tone: toneSchema,
  iconName: z.string().min(1),
  title: localizedTextSchema,
  subtitle: localizedTextSchema,
  modelPath: z.string().min(1),
  fallbackModelPath: z.string().min(1).optional(),
  dreamAddress: z.string().min(1).optional(),
  comingSoon: z.boolean().optional(),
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
  creatorId: z.string().min(1).optional(),
  nativeFruit: localizedTextSchema,
  statusNote: localizedTextSchema,
  villagers: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        iconPath: z.string().min(1),
      }),
    )
    .optional(),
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
  minecraftMap: z
    .object({
      embedUrl: z.url(),
      coordsLabel: z.string().min(1),
      serverLabel: z.string().min(1),
      note: localizedTextSchema,
    })
    .optional(),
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

export const creativeGumroadSchema = z.object({
  id: z.string().min(1),
  category: z.enum(["shader", "animation-vfx", "props-3d"]),
  isFree: z.boolean(),
  priceLabel: z.string().min(1),
  previewImage: z.string().min(1),
  previewVideoUrl: z.string().min(1).optional(),
  gumroadUrl: z.url(),
  title: localizedTextSchema,
  summary: localizedTextSchema,
  techTags: z.array(z.string().min(1)).min(1),
});

export const creativeArtworkSchema = z.object({
  id: z.string().min(1),
  category: z.enum(["character-art", "vrchat-screenshots", "friends-fanart", "logos-badges"]),
  version: z.enum(["v1", "v2", "v3", "v4"]).optional(),
  platform: z.enum(["furaffinity", "deviantart", "gallery", "vrchat"]),
  imageSrc: z.string().min(1),
  originalUrl: z.url().optional(),
  artist: z.string().min(1),
  title: localizedTextSchema,
  caption: localizedTextSchema,
});

export const techIotSchema = z.object({
  boardTitle: localizedTextSchema,
  boardSubtitle: localizedTextSchema,
  boardImage: z.string().min(1),
  sensors: z.array(
    z.object({
      id: z.string().min(1),
      iconName: z.string().min(1),
      label: localizedTextSchema,
      value: localizedTextSchema,
      interactive: z.boolean(),
    }),
  ),
});

export const techHomelabSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  image: z.string().min(1),
  status: z.string().min(1),
  role: localizedTextSchema,
});

export const techProjectSchema = z.object({
  id: z.string().min(1),
  repoName: z.string().min(1),
  url: z.url(),
  languages: z.array(z.string().min(1)).min(1),
  fallbackStars: z.number().int().nonnegative(),
  fallbackUpdated: z.string().min(1),
  summary: localizedTextSchema,
});

export const techSpaceSchema = z.object({
  id: z.string().min(1),
  observatory: z.string().min(1),
  image: z.string().min(1),
  officialUrl: z.url(),
  credit: z.string().min(1),
  title: localizedTextSchema,
  commentary: localizedTextSchema,
  tags: z.array(z.string().min(1)).min(1),
});

export const techYoutubeSchema = z.object({
  id: z.string().min(1),
  url: z.url(),
  videoId: z.string().min(1),
  tag: z.string().min(1),
  fallbackChannel: z.string().min(1),
  fallbackTitle: z.string().min(1),
  fallbackThumbnail: z.string().min(1),
  note: localizedTextSchema,
});

export const techRssFeedSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  lang: z.enum(["fr", "en"]),
  feedUrl: z.url(),
  siteUrl: z.url(),
  category: z.string().min(1),
  iconName: z.string().min(1),
  tone: toneSchema,
  maxItems: z.number().int().positive(),
  fallbackTitle: z.string().min(1),
});
