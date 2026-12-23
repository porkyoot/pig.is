import type { Meta, StoryObj } from "@storybook/react-vite";
import { getSetupCopy } from "../../i18n/siteCopy";
import { SetupSummaryTabs } from "./SetupSummaryTabs";

const meta: Meta<typeof SetupSummaryTabs> = {
  title: "Molecules/SetupSummaryTabs",
  component: SetupSummaryTabs,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SetupSummaryTabs>;

export const DefaultEnglish: Story = {
  args: {
    locale: "en",
    copy: getSetupCopy("en"),
  },
};

export const FrenchSpecs: Story = {
  args: {
    locale: "fr",
    copy: getSetupCopy("fr"),
  },
};
