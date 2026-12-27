import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionPill } from "./ActionPill";

const meta: Meta<typeof ActionPill> = {
  title: "Atoms/ActionPill",
  component: ActionPill,
};

export default meta;
type Story = StoryObj<typeof ActionPill>;

export const CopyHandle: Story = {
  args: {
    actionKind: "copy",
    label: "@porkyoot",
    ariaLabel: "Copier le pseudo @porkyoot",
    onClick: () => undefined,
  },
};

export const OpenBluesky: Story = {
  args: {
    actionKind: "open",
    label: "#etoileart",
    ariaLabel: "Ouvrir #etoileart sur Bluesky",
    brandKey: "bluesky",
    href: "https://bsky.app/hashtag/etoileart",
    target: "_blank",
  },
};
