import type { Meta, StoryObj } from "@storybook/react-vite";
import { Chip } from "./Chip";

const meta: Meta<typeof Chip> = {
  title: "Atoms/Chip",
  component: Chip,
};

export default meta;
type Story = StoryObj<typeof Chip>;

export const PillDefault: Story = {
  args: { label: "Audio", iconName: "headphones", count: 4 },
};

export const PillSelected: Story = {
  args: { label: "Pink", tone: "tertiary", selected: true, iconName: "palette", onClick: () => {} },
};
