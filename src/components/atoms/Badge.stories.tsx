import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge";

const meta: Meta<typeof Badge> = {
  title: "Atoms/Badge",
  component: Badge,
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Solid: Story = {
  args: { label: "VTuber", tone: "primary", variant: "solid" },
};

export const ColoredGlassPulsing: Story = {
  args: { label: "LIVE", tone: "tertiary", variant: "glass", pulsing: true },
};

export const HotspotGlass: Story = {
  args: {
    label: 1,
    tone: "accent",
    variant: "glass",
    pulsing: true,
    ariaLabel: "Hotspot 1",
    onClick: () => {},
  },
};
