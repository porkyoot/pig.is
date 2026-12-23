import type { Meta, StoryObj } from "@storybook/react-vite";
import { StorefrontPortalsCard } from "./StorefrontPortalsCard";

const meta: Meta<typeof StorefrontPortalsCard> = {
  title: "Organisms/StorefrontPortalsCard",
  component: StorefrontPortalsCard,
};

export default meta;
type Story = StoryObj<typeof StorefrontPortalsCard>;

export const Default: Story = {
  args: { initialLocale: "fr" },
};
