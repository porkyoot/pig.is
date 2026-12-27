import type { Meta, StoryObj } from "@storybook/react-vite";
import { CloseButton } from "./CloseButton";

const meta: Meta<typeof CloseButton> = {
  title: "Atoms/CloseButton",
  component: CloseButton,
};

export default meta;
type Story = StoryObj<typeof CloseButton>;

export const Default: Story = {
  args: {
    ariaLabel: "Fermer",
    onClick: () => undefined,
  },
};

export const Compact: Story = {
  args: {
    ariaLabel: "Effacer",
    size: "compact",
    onClick: () => undefined,
  },
};
