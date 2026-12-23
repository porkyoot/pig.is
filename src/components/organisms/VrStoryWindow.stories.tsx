import type { Meta, StoryObj } from "@storybook/react-vite";
import { VrStoryWindow } from "./VrStoryWindow";

const meta: Meta<typeof VrStoryWindow> = {
  title: "Organisms/VrStoryWindow",
  component: VrStoryWindow,
};

export default meta;
type Story = StoryObj<typeof VrStoryWindow>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    narrative: {
      fr: "Incarner Étoile en VR et streamer nativement sous Linux avec WayVR et Project Babble.",
      en: "Embodying Étoile in VR and streaming natively on Linux with WayVR and Project Babble.",
    },
    items: [
      {
        id: "vr-headset",
        iconName: "visibility",
        category: { fr: "Casque VR", en: "Headset" },
        title: "Bigscreen Beyond 1",
        detail: { fr: "Casque micro-OLED ultra-léger.", en: "Ultra-light micro-OLED headset." },
      },
      {
        id: "vr-linux-env",
        iconName: "view_in_ar",
        category: { fr: "Environnement VR Linux", en: "Linux VR Environment" },
        title: "WayVR sous Linux",
        detail: { fr: "Overlay Wayland natif.", en: "Native Wayland VR overlay." },
      },
    ],
  },
};
