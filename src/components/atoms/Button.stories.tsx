import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Atoms/Button",
  component: Button,
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Tonal: Story = {
  args: { label: "Explore", ariaLabel: "Explore", variant: "tonal", iconName: "auto_awesome" },
};

export const CandyXp: Story = {
  args: { label: "Start", ariaLabel: "Start", variant: "candy", iconName: "widgets" },
};
