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
        id: "relativistic-black-hole-shader",
        category: "shader",
        isFree: true,
        priceLabel: "$0+ (Free / PWYW)",
        previewImage: "/images/creative/shader-blackhole.svg",
        gumroadUrl: "https://porkyoot.gumroad.com",
        title: {
          fr: "Relativistic Black Hole & Wormhole Shader",
          en: "Relativistic Black Hole & Wormhole Shader",
        },
        summary: {
          fr: "Shader HLSL de relativité générale ultra-optimisé pour Unity/VRChat.",
          en: "Ultra-optimized General Relativity HLSL shader for Unity/VRChat.",
        },
        techTags: ["HLSL", "General Relativity", "VRChat PC"],
      },
      {
        id: "celestial-aurora-water-shaders",
        category: "shader",
        isFree: true,
        priceLabel: "$0+",
        previewImage: "/images/creative/shader-aurora-water.svg",
        gumroadUrl: "https://porkyoot.gumroad.com",
        title: { fr: "Celestial Aurora & Water Shaders", en: "Celestial Aurora & Water Shaders" },
        summary: {
          fr: "Shaders d'aurores célestes et d'eau performants pour VRChat.",
          en: "High-performance celestial aurora and water shaders for VRChat.",
        },
        techTags: ["HLSL", "Vibecode", "VRChat Optimized"],
      },
    ],
  },
};
