import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_NIGHT_SKY_FEATURES } from "../../domain/nightSky";
import { AuroraSkyWebGLLayer } from "./AuroraSkyWebGLLayer";

const meta: Meta<typeof AuroraSkyWebGLLayer> = {
  title: "Molecules/AuroraSkyWebGLLayer",
  component: AuroraSkyWebGLLayer,
};

export default meta;
type Story = StoryObj<typeof AuroraSkyWebGLLayer>;

export const NightAurora: Story = {
  args: {
    morningProgress: 0,
    features: DEFAULT_NIGHT_SKY_FEATURES,
    auroraIntensity: 1,
    parallaxX: 0,
    parallaxY: 0,
    reducedMotion: false,
    isTransitioningMorning: false,
    className: "night-sky__layer",
  },
};

export const MorningOpalescent: Story = {
  args: {
    ...NightAurora.args,
    morningProgress: 1,
  },
};
