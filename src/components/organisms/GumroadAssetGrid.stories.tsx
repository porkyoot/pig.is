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
        id: "dark-relativity",
        category: "shader",
        isFree: true,
        priceLabel: "Free / $0+",
        previewImage: "/images/creative/jinxxy-dark-relativity.webp",
        gumroadUrl: "https://jinxxy.com/porkyoot/7SRLP",
        title: { fr: "Dark Relativity Shaders", en: "Dark Relativity Shaders" },
        summary: { fr: "Shaders trou noir & trou de ver.", en: "Black hole & wormhole shaders." },
        techTags: ["VRChat", "Space", "Blackhole", "Wormhole"],
      },
      {
        id: "woter-shader",
        category: "shader",
        isFree: true,
        priceLabel: "Free / $0+",
        previewImage: "/images/creative/jinxxy-woter-shader.webp",
        gumroadUrl: "https://jinxxy.com/porkyoot/6oDWt",
        title: { fr: "Woter Shaders", en: "Woter Shaders" },
        summary: { fr: "Suite de shaders d'eau VRChat.", en: "VRChat water shader suite." },
        techTags: ["VRChat", "Water", "World", "Pool"],
      },
      {
        id: "gg-mad",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$5.00+",
        previewImage: "/images/creative/gumroad-gg-mad.webp",
        gumroadUrl: "https://jinxxy.com/porkyoot/gg-mad",
        title: { fr: "Galaxy Gadget - Mad Pack", en: "Galaxy Gadget - Mad Pack" },
        summary: { fr: "Pack Mad cartoon.", en: "Cartoon Mad pack." },
        techTags: ["Emotes", "Cartoon"],
      },
      {
        id: "gg-bad",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$5.00+",
        previewImage: "/images/creative/gumroad-gg-bad.webp",
        gumroadUrl: "https://jinxxy.com/porkyoot/gg-bad",
        title: { fr: "Galaxy Gadget - Bad Pack", en: "Galaxy Gadget - Bad Pack" },
        summary: { fr: "Pack Bad cartoon.", en: "Cartoon Bad pack." },
        techTags: ["Emotes", "Cartoon"],
      },
      {
        id: "gg-cute",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$5.00+",
        previewImage: "/images/creative/gumroad-gg-cute.webp",
        gumroadUrl: "https://jinxxy.com/porkyoot/QjTf8",
        title: { fr: "Galaxy Gadget - Cute Pack", en: "Galaxy Gadget - Cute Pack" },
        summary: { fr: "Pack Cute cartoon.", en: "Cartoon Cute pack." },
        techTags: ["Emotes", "Cute"],
      },
      {
        id: "gg-special",
        category: "animation-vfx",
        isFree: false,
        priceLabel: "$5.00+",
        previewImage: "/images/creative/gumroad-gg-special.webp",
        gumroadUrl: "https://jinxxy.com/porkyoot/gg-special",
        title: { fr: "Galaxy Gadget - Special Pack", en: "Galaxy Gadget - Special Pack" },
        summary: { fr: "Pack Special cartoon.", en: "Cartoon Special pack." },
        techTags: ["Emotes", "Magic"],
      },
    ],
  },
};
