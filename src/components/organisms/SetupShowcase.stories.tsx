import type { Meta, StoryObj } from "@storybook/react-vite";
import { SETUP_CATALOG } from "../../data/setupCatalog";
import { SetupShowcase } from "./SetupShowcase";

const meta: Meta<typeof SetupShowcase> = {
  title: "Organisms/SetupShowcase",
  component: SetupShowcase,
};

export default meta;
type Story = StoryObj<typeof SetupShowcase>;

export const GridOnly: Story = {
  args: { items: SETUP_CATALOG, locale: "en" },
};
