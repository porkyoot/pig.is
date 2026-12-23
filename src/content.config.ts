import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pages = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./content", generateId: ({ entry }) => entry }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    locale: z.enum(["en", "fr"]),
    pageKey: z.enum(["about"]),
  }),
});

export const collections = { pages };
