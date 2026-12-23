import type { Meta, StoryObj } from "@storybook/react-vite";
import { FanartCreditsCard } from "./FanartCreditsCard";

const meta: Meta<typeof FanartCreditsCard> = {
  title: "Organisms/FanartCreditsCard",
  component: FanartCreditsCard,
};

export default meta;
type Story = StoryObj<typeof FanartCreditsCard>;

export const French: Story = { args: { locale: "fr" } };
export const English: Story = { args: { locale: "en" } };
