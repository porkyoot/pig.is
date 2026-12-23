import type { Meta, StoryObj } from "@storybook/react-vite";
import { NightSky } from "./NightSky";

const meta: Meta<typeof NightSky> = {
  title: "Organisms/NightSky",
  component: NightSky,
};

export default meta;
type Story = StoryObj<typeof NightSky>;

export const NightMode: Story = {
  args: {
    mode: "night",
    backdrop: "absolute",
  },
};

export const MorningDawn: Story = {
  args: {
    mode: "morning",
    backdrop: "absolute",
  },
};

export const MidTransition: Story = {
  args: {
    mode: "night",
    morningProgressOverride: 0.5,
    backdrop: "absolute",
  },
};
