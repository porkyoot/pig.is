import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentedChoice } from "./SegmentedChoice";

const meta: Meta<typeof SegmentedChoice> = {
  title: "Atoms/SegmentedChoice",
  component: SegmentedChoice,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SegmentedChoice>;

export const TwoWayViewToggle: Story = {
  args: {
    ariaLabel: "Setup view mode",
    value: "grid",
    options: [
      { value: "grid", label: "Bento Grid" },
      { value: "map", label: "Interactive Desk Map" },
    ],
    onChange: () => undefined,
  },
};
