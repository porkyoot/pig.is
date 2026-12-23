import type { Meta, StoryObj } from "@storybook/react-vite";
import rawLinks from "../../content/constellation/links.json";
import type { ConstellationEntry } from "../../domain/constellationGraph";
import { ConstellationListView } from "./ConstellationListView";

const SAMPLE_ENTRIES = rawLinks as readonly ConstellationEntry[];

const meta: Meta<typeof ConstellationListView> = {
  title: "Molecules/ConstellationListView",
  component: ConstellationListView,
};

export default meta;
type Story = StoryObj<typeof ConstellationListView>;

export const French: Story = {
  args: {
    entries: SAMPLE_ENTRIES,
    locale: "fr",
    onCopyText: () => undefined,
  },
};

export const English: Story = {
  args: {
    entries: SAMPLE_ENTRIES,
    locale: "en",
    onCopyText: () => undefined,
  },
};
