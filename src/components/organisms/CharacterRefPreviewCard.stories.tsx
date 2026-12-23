import type { Meta, StoryObj } from "@storybook/react-vite";
import { CharacterRefPreviewCard } from "./CharacterRefPreviewCard";

const meta: Meta<typeof CharacterRefPreviewCard> = {
  title: "Organisms/CharacterRefPreviewCard",
  component: CharacterRefPreviewCard,
};

export default meta;
type Story = StoryObj<typeof CharacterRefPreviewCard>;

export const Default: Story = {
  args: { locale: "fr" },
};
