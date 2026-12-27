import { z } from "astro/zod";
import { localizedTextSchema } from "./contentSchemas";

const toneSchema = z.enum(["primary", "secondary", "tertiary", "accent"]);

export const setupGearSchema = z.object({
  id: z.string().min(1),
  index: z.number().int().positive(),
  productName: z.string().min(1),
  brand: z.string().min(1),
  colorCategory: z.enum(["white", "pink-gold", "black", "grey"]),
  functionalCategory: z.enum(["compute-display", "audio-stream", "input-deco"]),
  featuresList: z.array(z.string().min(1)).min(1),
  productUrl: z.url(),
  localImage: z
    .string()
    .min(1)
    .refine((val) => val.startsWith("/"), { message: "Setup gear images must be local paths" }),
  hotspotSlot: z.string().min(1),
  hotspot: z.object({
    x: z.number(),
    y: z.number(),
  }),
});

export const setupVrSystemSchema = z.object({
  vrItems: z.array(
    z.object({
      id: z.string().min(1),
      iconName: z.string().min(1),
      category: localizedTextSchema,
      title: z.string().min(1),
      detail: localizedTextSchema,
    }),
  ),
  vrNarrative: localizedTextSchema,
  terminalPrompt: z.string().min(1),
  terminalCommand: z.string().min(1),
  systemEntries: z.array(
    z.object({
      id: z.string().min(1),
      key: z.string().min(1),
      iconName: z.string().min(1).optional(),
      value: localizedTextSchema,
    }),
  ),
  softwareGroups: z
    .array(
      z.object({
        id: z.string().min(1),
        iconName: z.string().min(1),
        tone: toneSchema,
        title: localizedTextSchema,
        apps: z.array(
          z.object({
            name: z.string().min(1),
            icon: z.string().min(1).optional(),
            url: z.url().optional(),
            source: z.enum(["flatpak", "pacman"]),
            note: localizedTextSchema,
          }),
        ),
      }),
    )
    .optional(),
});
