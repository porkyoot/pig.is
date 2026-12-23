import type { Meta, StoryObj } from "@storybook/react-vite";
import { getLocalizedSetupCatalog } from "../../config/siteCatalog";
import { countItemsByCategory, DEFAULT_SETUP_FILTER } from "../../domain/setup";
import { getSetupCopy } from "../../i18n/siteCopy";
import { SetupFilterBar } from "./SetupFilterBar";

const counts = countItemsByCategory(getLocalizedSetupCatalog("en"));

const meta: Meta<typeof SetupFilterBar> = {
  title: "Molecules/SetupFilterBar",
  component: SetupFilterBar,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SetupFilterBar>;

export const DefaultEnglish: Story = {
  args: {
    filter: DEFAULT_SETUP_FILTER,
    categoryCounts: counts,
    copy: getSetupCopy("en"),
    onChange: () => undefined,
  },
};

export const PinkFilterFrench: Story = {
  args: {
    filter: { category: "peripherals", color: "pink", query: "Zen" },
    categoryCounts: counts,
    copy: getSetupCopy("fr"),
    onChange: () => undefined,
  },
};
