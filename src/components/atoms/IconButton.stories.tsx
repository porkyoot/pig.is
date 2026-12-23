import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "./IconButton";

const meta: Meta<typeof IconButton> = {
  title: "Atoms/IconButton",
  component: IconButton,
};

export default meta;
type Story = StoryObj<typeof IconButton>;

export const CookieShape: Story = {
  args: {
    iconName: "close",
    ariaLabel: "Close",
    shape: "12-sided-cookie",
    tone: "primary",
    filled: true,
    onClick: () => {},
  },
};
