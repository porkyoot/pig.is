import type { Meta, StoryObj } from "@storybook/react-vite";
import { SETUP_CATALOG } from "../../data/setupCatalog";
import { DEFAULT_SETUP_FILTER, countItemsByCategory } from "../../domain/setup";
import { getSetupCopy } from "../../i18n/translator";
import { SetupFilterBar } from "./SetupFilterBar";

const counts = countItemsByCategory(SETUP_CATALOG);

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
