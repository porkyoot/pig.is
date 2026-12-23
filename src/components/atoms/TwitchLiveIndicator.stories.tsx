import type { Meta, StoryObj } from "@storybook/react-vite";
import { TwitchLiveIndicator } from "./TwitchLiveIndicator";

const meta: Meta<typeof TwitchLiveIndicator> = {
  title: "Atoms/TwitchLiveIndicator",
  component: TwitchLiveIndicator,
};

export default meta;
type Story = StoryObj<typeof TwitchLiveIndicator>;

export const Default: Story = {};
