import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArcadeStreamArchiveCard } from "./ArcadeStreamArchiveCard";

const meta: Meta<typeof ArcadeStreamArchiveCard> = {
  title: "Organisms/ArcadeStreamArchiveCard",
  component: ArcadeStreamArchiveCard,
};

export default meta;
type Story = StoryObj<typeof ArcadeStreamArchiveCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    games: [
      {
        id: "game-vrchat",
        name: "VRChat",
        platform: "PCVR",
        iconName: "vrpano",
        tone: "primary",
        genre: { fr: "Social VR & Mondes", en: "Social VR & Worlds" },
        vibe: { fr: "Explorations cosy & shaders", en: "Cozy explorations & shaders" },
      },
      {
        id: "game-minecraft",
        name: "Minecraft",
        platform: "Java Fabric",
        iconName: "deployed_code",
        tone: "tertiary",
        genre: { fr: "Sandbox & Redstone", en: "Sandbox & Redstone" },
        vibe: { fr: "Constructions chill", en: "Chill builds" },
      },
    ],
  },
};
