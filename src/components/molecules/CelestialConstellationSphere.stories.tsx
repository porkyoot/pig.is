import type { Meta, StoryObj } from "@storybook/react-vite";
import { MARKINGS_AND_ACCESSORIES } from "../../config/refExpressionsCatalog";
import { CelestialConstellationSphere } from "./CelestialConstellationSphere";

const SKY_ITEMS = MARKINGS_AND_ACCESSORIES.filter(
  (item) => item.category === "constellation" || item.id === "belly-star",
);

const meta: Meta<typeof CelestialConstellationSphere> = {
  title: "Molecules/CelestialConstellationSphere",
  component: CelestialConstellationSphere,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CelestialConstellationSphere>;

export const Default: Story = {
  args: {
    items: SKY_ITEMS,
    locale: "en",
  },
};
