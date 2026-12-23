import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_NIGHT_SKY_FEATURES } from "../../domain/nightSky";
import { NightSkyControls } from "./NightSkyControls";

const meta: Meta<typeof NightSkyControls> = {
  title: "Organisms/NightSkyControls",
  component: NightSkyControls,
};

export default meta;
type Story = StoryObj<typeof NightSkyControls>;

export const NightPanel: Story = {
  args: {
    locale: "fr",
    mode: "night",
    features: DEFAULT_NIGHT_SKY_FEATURES,
    onModeChange: () => undefined,
    onProgressOverrideChange: () => undefined,
    onFeatureToggle: () => undefined,
  },
};

export const MorningPanel: Story = {
  args: {
    ...NightPanel.args,
    mode: "morning",
  },
};
