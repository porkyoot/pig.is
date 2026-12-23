import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_NIGHT_SKY_FEATURES } from "../../domain/nightSky";
import { CelestialCanvasLayer } from "./CelestialCanvasLayer";

const meta: Meta<typeof CelestialCanvasLayer> = {
  title: "Molecules/CelestialCanvasLayer",
  component: CelestialCanvasLayer,
};

export default meta;
type Story = StoryObj<typeof CelestialCanvasLayer>;

export const Default: Story = {
  args: {
    morningProgress: 0,
    features: DEFAULT_NIGHT_SKY_FEATURES,
    starDensity: 1,
    meteorFrequency: 1,
    meteorAngleDeg: 215,
    parallaxX: 0,
    parallaxY: 0,
    reducedMotion: false,
    className: "night-sky__layer",
  },
};
