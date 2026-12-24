import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmojiGlyph } from "./EmojiGlyph";

const meta: Meta<typeof EmojiGlyph> = {
  title: "Atoms/EmojiGlyph",
  component: EmojiGlyph,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof EmojiGlyph>;

export const Pig: Story = {
  args: { emoji: "pig", size: "md" },
};

export const AceFlag: Story = {
  args: { emoji: "flagAce", size: "md" },
};
