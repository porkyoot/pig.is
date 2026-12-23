import type { Meta, StoryObj } from "@storybook/react-vite";
import { SnoutButton } from "./SnoutButton";

const meta: Meta<typeof SnoutButton> = {
  title: "Molecules/SnoutButton",
  component: SnoutButton,
};

export default meta;
type Story = StoryObj<typeof SnoutButton>;

export const Default: Story = {
  args: { boopAriaLabel: "Boop the snout", boopLabel: "boops" },
};
