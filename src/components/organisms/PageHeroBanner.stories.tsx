import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeroBanner } from "./PageHeroBanner";

const meta: Meta<typeof PageHeroBanner> = {
  title: "Organisms/PageHeroBanner",
  component: PageHeroBanner,
};

export default meta;
type Story = StoryObj<typeof PageHeroBanner>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    title: { fr: "ÉTOILE'S CREATIVE WORKSHOP & ASSETS", en: "ÉTOILE'S CREATIVE WORKSHOP & ASSETS" },
    subtitle: {
      fr: "Shaders HLSL, packs VFX & galerie 2D par @porkyoot",
      en: "HLSL shaders, VFX packs & 2D gallery by @porkyoot",
    },
    badgeLabel: { fr: "Vibecode", en: "Vibecode" },
    badgeTone: "accent",
  },
};
