import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const localizedText = z.object({
  fr: z.string().min(1),
  en: z.string().min(1),
});

const brandKeySchema = z.enum([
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

const linkHrefSchema = z
  .string()
  .min(1)
  .refine((val) => val.startsWith("https://") || val.startsWith("/"), {
    message: "Link must start with https:// or /",
  });

const pages = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./content", generateId: ({ entry }) => entry }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    locale: z.enum(["en", "fr"]),
    pageKey: z.enum(["about"]),
  }),
});

const constellation = defineCollection({
  loader: file("./src/content/constellation/links.json"),
  schema: z.object({
    id: z.string().min(1),
    kind: z.enum(["hub", "satellite"]),
    label: localizedText,
    handle: z.string().min(1).optional(),
    url: linkHrefSchema.optional(),
    copyText: z.string().min(1).optional(),
    brandKey: brandKeySchema.optional(),
    parentHub: z.string().min(1).optional(),
    secondaryHubs: z.array(z.string().min(1)).optional(),
    secondaryUrl: linkHrefSchema.optional(),
    hubTone: z.enum(["streaming", "perso", "gaming", "creatif"]).optional(),
    group: z.enum(["streaming", "perso", "gaming", "creatif"]),
    description: localizedText.optional(),
  }),
});

const gaming = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/gaming" }),
  schema: z.object({
    title: localizedText,
    showcases3d: z.array(
      z.object({
        id: z.string().min(1),
        label: localizedText,
        modelPath: z.string().min(1),
        platform: z.string().min(1),
        description: localizedText,
      }),
    ),
    profiles: z.array(
      z.object({
        id: z.string().min(1),
        platform: z.string().min(1),
        brandKey: brandKeySchema,
        handle: z.string().min(1),
        friendCode: z.string().min(1).optional(),
        url: z.url().optional(),
      }),
    ),
    streamedGames: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        genre: localizedText,
        vibe: localizedText,
      }),
    ),
  }),
});

const creatif = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/creatif" }),
  schema: z.object({
    title: localizedText,
    gumroadAssets: z.array(
      z.object({
        id: z.string().min(1),
        title: localizedText,
        category: z.enum(["shader", "animation-pack", "prop-3d"]),
        price: z.string().min(1),
        url: z.url(),
        brandKey: brandKeySchema,
        summary: localizedText,
      }),
    ),
    gallery2d: z.array(
      z.object({
        id: z.string().min(1),
        title: localizedText,
        platform: z.enum(["furaffinity", "deviantart"]),
        brandKey: brandKeySchema,
        url: z.url(),
        artist: z.string().min(1).optional(),
      }),
    ),
  }),
});

const tech = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/tech" }),
  schema: z.object({
    title: localizedText,
    iotProjects: z.array(
      z.object({
        id: z.string().min(1),
        name: localizedText,
        hardware: z.string().min(1),
        summary: localizedText,
      }),
    ),
    homelabServices: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        role: localizedText,
        status: z.enum(["online", "wip", "planned"]),
      }),
    ),
    githubRepos: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        url: z.url(),
        brandKey: brandKeySchema,
        description: localizedText,
      }),
    ),
    spaceFinds: z.array(
      z.object({
        id: z.string().min(1),
        mission: z.enum(["JWST", "Roman", "Other"]),
        title: localizedText,
        summary: localizedText,
      }),
    ),
    youtubeRadar: z.array(
      z.object({
        id: z.string().min(1),
        channel: z.string().min(1),
        brandKey: brandKeySchema,
        url: z.url(),
        topic: localizedText,
      }),
    ),
  }),
});

const setup = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/setup" }),
  schema: z.object({
    section: z.enum(["desk", "vr-linux"]),
    title: localizedText,
    items: z
      .array(
        z.object({
          id: z.string().min(1),
          productName: z.string().min(1),
          brand: z.string().min(1),
          mainFeatures: z.string().min(1),
          productUrl: z.url(),
          imageUrl: z.url(),
        }),
      )
      .optional(),
    specs: z
      .array(
        z.object({
          id: z.string().min(1),
          category: z.enum(["vr", "linux", "workstation"]),
          label: localizedText,
          value: z.string().min(1),
        }),
      )
      .optional(),
  }),
});

export const collections = {
  pages,
  constellation,
  gaming,
  creatif,
  tech,
  setup,
};
