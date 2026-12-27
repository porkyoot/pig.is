import { z } from "astro/zod";

const positiveDimension = z.number().int().positive();

const microblogImageSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  width: positiveDimension.optional(),
  height: positiveDimension.optional(),
});

const microblogTargetsSchema = z
  .object({
    bluesky: z.boolean().default(true),
    discord: z.boolean().default(true),
    telegram: z.boolean().default(true),
  })
  .default({ bluesky: true, discord: true, telegram: true });

export const microblogSchema = z.object({
  publishedAt: z.coerce.date(),
  title: z.string().min(1).optional(),
  lang: z.enum(["en", "fr", "bilingual"]).default("en"),
  summaryFr: z.string().min(1).optional(),
  images: z.array(microblogImageSchema).default([]),
  tags: z
    .array(z.string().transform((tag) => tag.trim().replace(/^#+/, "")))
    .transform((list) => list.filter((tag) => tag.length > 0))
    .default([]),
  canonicalPath: z.string().min(1).optional(),
  draft: z.boolean().default(false),
  targets: microblogTargetsSchema,
});
