import type { Meta, StoryObj } from "@storybook/react-vite";
import { getLocalizedSetupCatalog } from "../../config/siteCatalog";
import { getSetupCopy } from "../../i18n/siteCopy";
import { SetupLegendItem } from "./SetupLegendItem";

const catalog = getLocalizedSetupCatalog("en");
const firstItem = catalog[0];
if (firstItem === undefined) {
  throw new Error("Expected non-empty setup catalog");
}
const copy = getSetupCopy("en");

const meta: Meta<typeof SetupLegendItem> = {
  title: "Molecules/SetupLegendItem",
  component: SetupLegendItem,
};

export default meta;
type Story = StoryObj<typeof SetupLegendItem>;

export const LegendRow: Story = {
  args: { item: firstItem, copy, index: 1, active: true, mode: "legend", onSelect: () => undefined },
};

export const GridCard: Story = {
  args: { item: firstItem, copy, mode: "card", onSelect: () => undefined },
};

export const ZoomToast: Story = {
  args: {
    item: firstItem,
    copy,
    mode: "toast",
    active: true,
    onSelect: () => undefined,
    onDismiss: () => undefined,
  },
};
