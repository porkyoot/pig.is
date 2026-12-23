import type { Meta, StoryObj } from "@storybook/react-vite";
import { StreamsCommunityCard } from "./StreamsCommunityCard";

const meta: Meta<typeof StreamsCommunityCard> = {
  title: "Organisms/StreamsCommunityCard",
  component: StreamsCommunityCard,
};

export default meta;
type Story = StoryObj<typeof StreamsCommunityCard>;

export const Default: Story = {
  args: { locale: "en" },
};
