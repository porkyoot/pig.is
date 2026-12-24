import type { Meta, StoryObj } from "@storybook/react-vite";
import { SoftwareStackCard } from "./SoftwareStackCard";

const meta: Meta<typeof SoftwareStackCard> = {
  title: "Organisms/SoftwareStackCard",
  component: SoftwareStackCard,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SoftwareStackCard>;

export const Default: Story = {
  args: {
    initialLocale: "en",
    groups: [
      {
        id: "sw-vr",
        iconName: "vrpano",
        tone: "secondary",
        title: { fr: "VR Linux", en: "Linux VR" },
        apps: [
          {
            name: "WayVR",
            source: "pacman",
            note: { fr: "Overlay Wayland VR", en: "Native Wayland VR overlay" },
          },
          {
            name: "Blender",
            source: "flatpak",
            note: { fr: "Modélisation 3D", en: "3D modeling" },
          },
        ],
      },
    ],
  },
};
