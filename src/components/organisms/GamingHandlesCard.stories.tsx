import type { Meta, StoryObj } from "@storybook/react-vite";
import { GamingHandlesCard } from "./GamingHandlesCard";

const meta: Meta<typeof GamingHandlesCard> = {
  title: "Organisms/GamingHandlesCard",
  component: GamingHandlesCard,
};

export default meta;
type Story = StoryObj<typeof GamingHandlesCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    profiles: [
      {
        id: "vrchat",
        platform: "VRChat",
        brandKey: "vrchat",
        iconName: "vrpano",
        handle: "Porc Cute",
        copyValue: "Porc Cute",
        url: "https://vrchat.com",
        note: { fr: "Social VR & avatars DIY", en: "Social VR & DIY avatars" },
      },
      {
        id: "minecraft",
        platform: "Minecraft",
        iconName: "deployed_code",
        handle: "Porc Cute",
        copyValue: "Porc Cute",
        note: { fr: "Java Fabric / Quilt", en: "Java Fabric / Quilt" },
      },
    ],
    playstyleTags: [
      {
        id: "cozy-sandbox",
        iconName: "cottage",
        tone: "tertiary",
        label: { fr: "Cozy Sandbox", en: "Cozy Sandbox" },
      },
      {
        id: "social-vr",
        iconName: "vrpano",
        tone: "secondary",
        label: { fr: "Social VR", en: "Social VR" },
      },
    ],
  },
};
