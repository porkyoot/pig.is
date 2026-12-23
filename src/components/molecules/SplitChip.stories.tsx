import type { Meta, StoryObj } from "@storybook/react-vite";
import { SplitChip } from "./SplitChip";

const meta: Meta<typeof SplitChip> = {
  title: "Molecules/SplitChip",
  component: SplitChip,
};

export default meta;
type Story = StoryObj<typeof SplitChip>;

export const IndieWebFooter: Story = {
  args: {
    ariaLabel: "Site footer links",
    tone: "secondary",
    showDividers: true,
    segments: [
      { id: "credits", label: "Made with M3E", iconName: "auto_awesome" },
      { id: "ref", label: "Ref sheet", iconName: "palette", href: "/ref/" },
      { id: "lang", label: "EN", iconName: "translate", href: "/en/" },
    ],
  },
};
