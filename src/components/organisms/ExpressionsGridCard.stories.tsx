import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExpressionsGridCard } from "./ExpressionsGridCard";

const meta: Meta<typeof ExpressionsGridCard> = {
  title: "Organisms/ExpressionsGridCard",
  component: ExpressionsGridCard,
};

export default meta;
type Story = StoryObj<typeof ExpressionsGridCard>;

export const French: Story = { args: { locale: "fr" } };
export const English: Story = { args: { locale: "en" } };
