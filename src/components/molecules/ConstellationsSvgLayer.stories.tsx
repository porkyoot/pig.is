import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_NIGHT_SKY_FEATURES } from "../../domain/nightSky";
import { ConstellationsSvgLayer } from "./ConstellationsSvgLayer";

const meta: Meta<typeof ConstellationsSvgLayer> = {
  title: "Molecules/ConstellationsSvgLayer",
  component: ConstellationsSvgLayer,
};

export default meta;
type Story = StoryObj<typeof ConstellationsSvgLayer>;

export const NightGlow: Story = {
  args: {
    morningProgress: 0,
    features: DEFAULT_NIGHT_SKY_FEATURES,
    parallaxX: 0,
    parallaxY: 0,
    reducedMotion: false,
    className: "night-sky__svgLayer",
  },
};

export const MorningPearl: Story = {
  args: {
    ...NightGlow.args,
    morningProgress: 1,
  },
};
