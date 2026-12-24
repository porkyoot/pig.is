import type { Meta, StoryObj } from "@storybook/react-vite";
import { GumroadAssetGrid } from "./GumroadAssetGrid";

const meta: Meta<typeof GumroadAssetGrid> = {
  title: "Organisms/GumroadAssetGrid",
  component: GumroadAssetGrid,
};

export default meta;
type Story = StoryObj<typeof GumroadAssetGrid>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    assets: [
      {
        id: "gg-all",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$10.70",
        previewImage: "/images/creative/gumroad-gg-all.webp",
        gumroadUrl: "https://porky00t.gumroad.com/l/gg-ALL",
        title: { fr: "Galaxy Gadget — ALL Emotes", en: "Galaxy Gadget — ALL Emotes" },
        summary: { fr: "Bundle complet 4 packs.", en: "Complete 4-pack bundle." },
        techTags: ["VRChat Emotes", "All 4 Packs"],
      },
      {
        id: "gg-mad",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$4.28",
        previewImage: "/images/creative/gumroad-gg-mad.webp",
        gumroadUrl: "https://porky00t.gumroad.com/l/gg-mad",
        title: { fr: "Galaxy Gadget — Mad Pack", en: "Galaxy Gadget — Mad Pack" },
        summary: { fr: "Pack Mad cartoon.", en: "Cartoon Mad pack." },
        techTags: ["VRChat Emotes"],
      },
      {
        id: "gg-bad",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$4.28",
        previewImage: "/images/creative/gumroad-gg-bad.webp",
        gumroadUrl: "https://porky00t.gumroad.com/l/gg-bad",
        title: { fr: "Galaxy Gadget — Bad Pack", en: "Galaxy Gadget — Bad Pack" },
        summary: { fr: "Pack Bad cartoon.", en: "Cartoon Bad pack." },
        techTags: ["VRChat Emotes"],
      },
      {
        id: "gg-cute",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$4.28",
        previewImage: "/images/creative/gumroad-gg-cute.webp",
        gumroadUrl: "https://porky00t.gumroad.com/l/gg-cute",
        title: { fr: "Galaxy Gadget — Cute Pack", en: "Galaxy Gadget — Cute Pack" },
        summary: { fr: "Pack Cute cartoon.", en: "Cartoon Cute pack." },
        techTags: ["VRChat Emotes"],
      },
      {
        id: "gg-special",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$4.28",
        previewImage: "/images/creative/gumroad-gg-special.webp",
        gumroadUrl: "https://porky00t.gumroad.com/l/gg-special",
        title: { fr: "Galaxy Gadget — Special Pack", en: "Galaxy Gadget — Special Pack" },
        summary: { fr: "Pack Special cartoon.", en: "Cartoon Special pack." },
        techTags: ["VRChat Emotes"],
      },
    ],
  },
};
