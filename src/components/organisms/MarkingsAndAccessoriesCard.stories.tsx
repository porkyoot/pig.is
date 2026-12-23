import type { Meta, StoryObj } from "@storybook/react-vite";
import { MarkingsAndAccessoriesCard } from "./MarkingsAndAccessoriesCard";

const meta: Meta<typeof MarkingsAndAccessoriesCard> = {
  title: "Organisms/MarkingsAndAccessoriesCard",
  component: MarkingsAndAccessoriesCard,
};

export default meta;
type Story = StoryObj<typeof MarkingsAndAccessoriesCard>;

export const French: Story = { args: { locale: "fr" } };
export const English: Story = { args: { locale: "en" } };
