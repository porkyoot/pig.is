import type { Meta, StoryObj } from "@storybook/react-vite";
import rawLinks from "../../content/constellation/links.json";
import type { ConstellationEntry } from "../../domain/constellationGraph";
import { ConstellationCanvasStage } from "./ConstellationCanvasStage";

const SAMPLE_ENTRIES = rawLinks as readonly ConstellationEntry[];

const meta: Meta<typeof ConstellationCanvasStage> = {
  title: "Molecules/ConstellationCanvasStage",
  component: ConstellationCanvasStage,
};

export default meta;
type Story = StoryObj<typeof ConstellationCanvasStage>;

export const DarkMode: Story = {
  args: {
    entries: SAMPLE_ENTRIES,
    locale: "fr",
    theme: "dark",
    onSelectNode: () => undefined,
  },
};

export const LightMode: Story = {
  args: {
    entries: SAMPLE_ENTRIES,
    locale: "en",
    theme: "light",
    onSelectNode: () => undefined,
  },
};
