import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./Card";

const meta: Meta<typeof Card> = {
  title: "Atoms/Card",
  component: Card,
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Elevated: Story = {
  args: { variant: "elevated", children: "Standard M3E elevated card" },
};

export const FrostedGlass: Story = {
  args: { variant: "glass", children: "Soft frosted glassmorphism card" },
};
