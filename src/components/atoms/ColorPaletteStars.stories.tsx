import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorPaletteStars } from "./ColorPaletteStars";

const meta: Meta<typeof ColorPaletteStars> = {
  title: "Atoms/ColorPaletteStars",
  component: ColorPaletteStars,
};

export default meta;
type Story = StoryObj<typeof ColorPaletteStars>;

export const LabeledNoOverlap: Story = {
  args: { ariaLabel: "Character palette", variant: "labeled" },
};

export const CompactOverlap: Story = {
  args: { ariaLabel: "Compact character palette", variant: "compact" },
};
