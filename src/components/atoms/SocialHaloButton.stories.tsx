import type { Meta, StoryObj } from "@storybook/react-vite";
import { SocialHaloButton } from "./SocialHaloButton";

const meta: Meta<typeof SocialHaloButton> = {
  title: "Atoms/SocialHaloButton",
  component: SocialHaloButton,
};

export default meta;
type Story = StoryObj<typeof SocialHaloButton>;

export const CandyGradient: Story = {
  args: { label: "Twitch", iconName: "live_tv", gradient: "candy", shape: "12-sided-cookie" },
};

export const AuroraGradient: Story = {
  args: { label: "Bluesky", iconName: "cloud", gradient: "aurora", shape: "sunny" },
};
