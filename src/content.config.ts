import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import {
  brandKeySchema,
  creatifArtworkSchema,
  creatifGumroadSchema,
  gamingArchiveSchema,
  gamingNintendoSchema,
  gamingProfilesSchema,
  gamingShowcaseSchema,
  localizedTextSchema,
  techHomelabSchema,
  techIotSchema,
  techProjectSchema,
  techSpaceSchema,
  techYoutubeSchema,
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

const creatifGumroad = defineCollection({
  loader: file("./src/content/creatif/gumroad.yaml"),
  schema: creatifGumroadSchema,
});

const creatifArtwork = defineCollection({
  loader: file("./src/content/creatif/artwork.yaml"),
  schema: creatifArtworkSchema,
});

const techIot = defineCollection({
  loader: glob({ pattern: "iot.yaml", base: "./src/content/tech" }),
  schema: techIotSchema,
});

const techHomelab = defineCollection({
  loader: file("./src/content/tech/homelab.yaml"),
  schema: techHomelabSchema,
});

const techProjects = defineCollection({
  loader: file("./src/content/tech/projects.yaml"),
  schema: techProjectSchema,
});

const techSpace = defineCollection({
  loader: file("./src/content/tech/space_curations.yaml"),
  schema: techSpaceSchema,
});

const techYoutube = defineCollection({
  loader: file("./src/content/tech/youtube_radar.yaml"),
  schema: techYoutubeSchema,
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
  creatifGumroad,
  creatifArtwork,
  techIot,
  techHomelab,
  techProjects,
  techSpace,
  techYoutube,
  setup,
};
