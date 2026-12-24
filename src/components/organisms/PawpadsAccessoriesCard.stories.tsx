import type { Meta, StoryObj } from "@storybook/react-vite";
import { PawpadsAccessoriesCard } from "./PawpadsAccessoriesCard";

const meta: Meta<typeof PawpadsAccessoriesCard> = {
  title: "Organisms/PawpadsAccessoriesCard",
  component: PawpadsAccessoriesCard,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof PawpadsAccessoriesCard>;

export const Default: Story = {
  args: { locale: "en" },
};
