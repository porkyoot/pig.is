import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentedChip } from "./SegmentedChip";

const meta: Meta<typeof SegmentedChip> = {
  title: "Molecules/SegmentedChip",
  component: SegmentedChip,
};

export default meta;
type Story = StoryObj<typeof SegmentedChip>;

export const DefaultPink: Story = {
  args: {
    iconName: "memory",
    leftLabel: "OS",
    rightLabel: "CachyOS · Hyprland",
    tone: "pink",
  },
};

export const CustomTwoTone: Story = {
  args: {
    iconName: "palette",
    leftLabel: "Palette",
    rightLabel: "7 étoiles (.gpl)",
    tone: "lavender",
    rightTone: "gold",
  },
};

export const InteractiveAction: Story = {
  args: {
    iconName: "content_copy",
    leftLabel: "Handle",
    rightLabel: "@porkyoot",
    tone: "cyan",
    tooltip: "Copier le handle @porkyoot",
    onClick: () => undefined,
  },
};
