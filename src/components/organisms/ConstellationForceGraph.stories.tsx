import type { Meta, StoryObj } from "@storybook/react-vite";
import rawLinks from "../../content/constellation/links.json";
import type { ConstellationEntry } from "../../domain/constellationGraph";
import { ConstellationForceGraph } from "./ConstellationForceGraph";

const SAMPLE_ENTRIES = rawLinks as readonly ConstellationEntry[];

const meta: Meta<typeof ConstellationForceGraph> = {
  title: "Organisms/ConstellationForceGraph",
  component: ConstellationForceGraph,
};

export default meta;
type Story = StoryObj<typeof ConstellationForceGraph>;

export const GraphMode: Story = {
  args: {
    entries: SAMPLE_ENTRIES,
    initialLocale: "fr",
    initialView: "graph",
  },
};

export const AccessibleListMode: Story = {
  args: {
    entries: SAMPLE_ENTRIES,
    initialLocale: "en",
    initialView: "list",
  },
};
