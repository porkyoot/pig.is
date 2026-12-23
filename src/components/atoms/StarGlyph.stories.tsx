import type { Meta, StoryObj } from "@storybook/react-vite";
import { StarGlyph } from "./StarGlyph";

const meta: Meta<typeof StarGlyph> = {
  title: "Atoms/StarGlyph",
  component: StarGlyph,
};

export default meta;
type Story = StoryObj<typeof StarGlyph>;

export const FourPointSparkle: Story = {
  args: { points: 4, size: "lg" },
};

export const FivePointStar: Story = {
  args: { points: 5, size: "lg" },
};
