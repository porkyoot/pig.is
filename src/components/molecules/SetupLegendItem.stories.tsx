import type { Meta, StoryObj } from "@storybook/react-vite";
import { SETUP_CATALOG } from "../../data/setupCatalog";
import { getSetupCopy } from "../../i18n/translator";
import { SetupLegendItem } from "./SetupLegendItem";

const meta: Meta<typeof SetupLegendItem> = {
  title: "Molecules/SetupLegendItem",
  component: SetupLegendItem,
};

export default meta;
type Story = StoryObj<typeof SetupLegendItem>;

const firstItem = SETUP_CATALOG[0]!;
const copy = getSetupCopy("en");

export const LegendRow: Story = {
  args: { item: firstItem, copy, index: 1, active: true, mode: "legend", onSelect: () => {} },
};

export const GridCard: Story = {
  args: { item: firstItem, copy, mode: "card", onSelect: () => {} },
};

export const ZoomToast: Story = {
  args: { item: firstItem, copy, mode: "toast", active: true, onSelect: () => {}, onDismiss: () => {} },
};
