import type { Meta, StoryObj } from "@storybook/react-vite";
import { SharePageFab } from "./SharePageFab";

const meta: Meta<typeof SharePageFab> = {
  title: "Molecules/SharePageFab",
  component: SharePageFab,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SharePageFab>;

export const Default: Story = {
  args: {
    initialLocale: "en",
  },
};
