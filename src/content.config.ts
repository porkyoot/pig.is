// Content Collections schema entrypoint — keep synchronized with src/config/contentSchemas.ts
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import {
  brandKeySchema,
  creativeArtworkSchema,
  creativeGumroadSchema,
  gamingArchiveSchema,
  gamingNintendoSchema,
  gamingProfilesSchema,
  gamingShowcaseSchema,
  localizedTextSchema,
  techHomelabSchema,
  techIotSchema,
  techProjectSchema,
  techRssFeedSchema,
  techSpaceSchema,
  techYoutubeSchema,
} from "./config/contentSchemas";
import { microblogSchema } from "./config/microblogSchema";
import { setupGearSchema, setupVrSystemSchema } from "./config/setupSchemas";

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
    hubTone: z.enum(["streaming", "perso", "gaming", "creative"]).optional(),
    group: z.enum(["streaming", "perso", "gaming", "creative"]),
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

const creativeGumroad = defineCollection({
  loader: file("./src/content/creative/gumroad.yaml"),
  schema: creativeGumroadSchema,
});

const creativeArtwork = defineCollection({
  loader: file("./src/content/creative/artwork.yaml"),
  schema: creativeArtworkSchema,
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

const techRssFeeds = defineCollection({
  loader: file("./src/content/tech/rss_feeds.yaml"),
  schema: techRssFeedSchema,
});

const setupGear = defineCollection({
  loader: file("./src/content/setup/gear.json"),
  schema: setupGearSchema,
});

const setupVrSystem = defineCollection({
  loader: glob({ pattern: "vr_system.yaml", base: "./src/content/setup" }),
  schema: setupVrSystemSchema,
});

const microblog = defineCollection({
  loader: glob({ pattern: ["**/*.md", "!**/_*.md"], base: "./src/content/microblog" }),
  schema: microblogSchema,
});

export const collections = {
  pages,
  constellation,
  gamingShowcases,
  gamingNintendo,
  gamingProfiles,
  gamingArchive,
  creativeGumroad,
  creativeArtwork,
  techIot,
  techHomelab,
  techProjects,
  techSpace,
  techYoutube,
  techRssFeeds,
  setupGear,
  setupVrSystem,
  microblog,
};
