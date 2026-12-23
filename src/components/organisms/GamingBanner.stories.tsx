import type { Meta, StoryObj } from "@storybook/react-vite";
import { GamingBanner } from "./GamingBanner";

const meta: Meta<typeof GamingBanner> = {
  title: "Organisms/GamingBanner",
  component: GamingBanner,
};

export default meta;
type Story = StoryObj<typeof GamingBanner>;

export const Default: Story = {
  args: { initialLocale: "fr" },
};
