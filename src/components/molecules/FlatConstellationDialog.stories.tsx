import type { Meta, StoryObj } from "@storybook/react-vite";
import { MARKINGS_AND_ACCESSORIES } from "../../config/refExpressionsCatalog";
import { FlatConstellationDialog } from "./FlatConstellationDialog";

const meta: Meta<typeof FlatConstellationDialog> = {
  title: "Molecules/FlatConstellationDialog",
  component: FlatConstellationDialog,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof FlatConstellationDialog>;

export const Closed: Story = {
  args: {
    item: null,
    locale: "en",
    onClose: () => {},
  },
};

export const BellyStar: Story = {
  args: {
    item: MARKINGS_AND_ACCESSORIES.find((i) => i.id === "belly-star") ?? null,
    locale: "en",
    onClose: () => {},
  },
};
