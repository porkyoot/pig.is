import type { Meta, StoryObj } from "@storybook/react-vite";
import { RefPaletteCard } from "./RefPaletteCard";

const meta: Meta<typeof RefPaletteCard> = {
  title: "Organisms/RefPaletteCard",
  component: RefPaletteCard,
  args: {
    locale: "en",
  },
};

export default meta;
type Story = StoryObj<typeof RefPaletteCard>;

export const Default: Story = {};
