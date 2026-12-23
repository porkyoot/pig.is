import type { Meta, StoryObj } from "@storybook/react-vite";
import { BILINGUAL_SETUP_CATALOG } from "../../config/siteCatalog";
import { SetupShowcase } from "./SetupShowcase";

const meta: Meta<typeof SetupShowcase> = {
  title: "Organisms/SetupShowcase",
  component: SetupShowcase,
};

export default meta;
type Story = StoryObj<typeof SetupShowcase>;

export const GridView: Story = {
  args: { catalog: BILINGUAL_SETUP_CATALOG, locale: "en", defaultViewMode: "grid" },
};

export const InteractiveMapView: Story = {
  args: { catalog: BILINGUAL_SETUP_CATALOG, locale: "fr", defaultViewMode: "map" },
};
