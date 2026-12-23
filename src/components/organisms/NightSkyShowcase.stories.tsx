import type { Meta, StoryObj } from "@storybook/react-vite";
import { NightSkyShowcase } from "./NightSkyShowcase";

const meta: Meta<typeof NightSkyShowcase> = {
  title: "Organisms/NightSkyShowcase",
  component: NightSkyShowcase,
};

export default meta;
type Story = StoryObj<typeof NightSkyShowcase>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    initialMode: "night",
  },
};
