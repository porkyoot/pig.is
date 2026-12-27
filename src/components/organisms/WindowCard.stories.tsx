import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../atoms/Badge";
import { WindowCard } from "./WindowCard";

const meta: Meta<typeof WindowCard> = {
  title: "Organisms/WindowCard",
  component: WindowCard,
};

export default meta;
type Story = StoryObj<typeof WindowCard>;

export const Default: Story = {
  args: {
    title: "color_palette.gpl",
    subtitle: "Palette officielle 7 couleurs · WindowCard M3E",
    iconName: "star",
    tone: "primary",
    trailing: <Badge label="ONLINE" tone="tertiary" variant="glass" pulsing />,
    children: "WindowCard organism extending M3E glass Card.",
  },
};
