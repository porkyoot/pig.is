import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandIcon } from "./BrandIcon";

const meta: Meta<typeof BrandIcon> = {
  title: "Atoms/BrandIcon",
  component: BrandIcon,
};

export default meta;
type Story = StoryObj<typeof BrandIcon>;

export const Twitch: Story = {
  args: { brandId: "twitch", brand: "Twitch", fallbackIcon: "live_tv" },
};

export const Fallback: Story = {
  args: { brandId: undefined, brand: "Custom", fallbackIcon: "star" },
};
