import type { Meta, StoryObj } from "@storybook/react-vite";
import { CharacterRefSheet } from "./CharacterRefSheet";

const meta: Meta<typeof CharacterRefSheet> = {
  title: "Organisms/CharacterRefSheet",
  component: CharacterRefSheet,
};

export default meta;
type Story = StoryObj<typeof CharacterRefSheet>;

export const Default: Story = {
  args: { initialLocale: "en" },
};
