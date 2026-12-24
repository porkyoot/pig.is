import type { Meta, StoryObj } from "@storybook/react-vite";
import { MinecraftMapCard } from "./MinecraftMapCard";

const meta: Meta<typeof MinecraftMapCard> = {
  title: "Organisms/MinecraftMapCard",
  component: MinecraftMapCard,
  args: {
    initialLocale: "en",
    mapConfig: {
      embedUrl: "https://map.fluff.care/#world:381:80:110:136:0.51:0.95:0:0:perspective",
      coordsLabel: "world · X:381 Y:80 Z:110",
      serverLabel: "map.fluff.care",
      note: {
        fr: "Explorer mon coin en 3D sur la carte BlueMap en direct.",
        en: "Explore my base in 3D on the live BlueMap world viewer.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MinecraftMapCard>;

export const Default: Story = {};
