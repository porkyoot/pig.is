import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import {
  brandKeySchema,
  gamingArchiveSchema,
  gamingNintendoSchema,
  gamingProfilesSchema,
  gamingShowcaseSchema,
  localizedTextSchema,
} from "./config/contentSchemas";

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
    label: localizedTextSchema,
    handle: z.string().min(1).optional(),
    url: linkHrefSchema.optional(),
    copyText: z.string().min(1).optional(),
    brandKey: brandKeySchema.optional(),
    parentHub: z.string().min(1).optional(),
    secondaryHubs: z.array(z.string().min(1)).optional(),
    secondaryUrl: linkHrefSchema.optional(),
    hubTone: z.enum(["streaming", "perso", "gaming", "creatif"]).optional(),
    group: z.enum(["streaming", "perso", "gaming", "creatif"]),
    description: localizedTextSchema.optional(),
  }),
});

const gamingShowcases = defineCollection({
  loader: file("./src/content/gaming/showcases.yaml"),
  schema: gamingShowcaseSchema,
});

const gamingNintendo = defineCollection({
  loader: glob({ pattern: "nintendo.yaml", base: "./src/content/gaming" }),
  schema: gamingNintendoSchema,
});

const gamingProfiles = defineCollection({
  loader: glob({ pattern: "profiles.yaml", base: "./src/content/gaming" }),
  schema: gamingProfilesSchema,
});

const gamingArchive = defineCollection({
  loader: file("./src/content/gaming/games.yaml"),
  schema: gamingArchiveSchema,
});

const creatif = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/creatif" }),
  schema: z.object({
    title: localizedTextSchema,
    gumroadAssets: z.array(
      z.object({
        id: z.string().min(1),
        title: localizedTextSchema,
        category: z.enum(["shader", "animation-pack", "prop-3d"]),
        price: z.string().min(1),
        url: z.url(),
        brandKey: brandKeySchema,
        summary: localizedTextSchema,
      }),
    ),
    gallery2d: z.array(
      z.object({
        id: z.string().min(1),
        title: localizedTextSchema,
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
    title: localizedTextSchema,
    iotProjects: z.array(
      z.object({
        id: z.string().min(1),
        name: localizedTextSchema,
        hardware: z.string().min(1),
        summary: localizedTextSchema,
      }),
    ),
    homelabServices: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        role: localizedTextSchema,
        status: z.enum(["online", "wip", "planned"]),
      }),
    ),
    githubRepos: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        url: z.url(),
        brandKey: brandKeySchema,
        description: localizedTextSchema,
      }),
    ),
    spaceFinds: z.array(
      z.object({
        id: z.string().min(1),
        mission: z.enum(["JWST", "Roman", "Other"]),
        title: localizedTextSchema,
        summary: localizedTextSchema,
      }),
    ),
    youtubeRadar: z.array(
      z.object({
        id: z.string().min(1),
        channel: z.string().min(1),
        brandKey: brandKeySchema,
        url: z.url(),
        topic: localizedTextSchema,
      }),
    ),
  }),
});

const setup = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/setup" }),
  schema: z.object({
    section: z.enum(["desk", "vr-linux"]),
    title: localizedTextSchema,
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
          label: localizedTextSchema,
          value: z.string().min(1),
        }),
      )
      .optional(),
  }),
});

export const collections = {
  pages,
  constellation,
  gamingShowcases,
  gamingNintendo,
  gamingProfiles,
  gamingArchive,
  creatif,
  tech,
  setup,
};
