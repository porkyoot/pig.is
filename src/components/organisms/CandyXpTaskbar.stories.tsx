import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../atoms/Badge";
import { CandyXpTaskbar } from "./CandyXpTaskbar";

const meta: Meta<typeof CandyXpTaskbar> = {
  title: "Organisms/CandyXpTaskbar",
  component: CandyXpTaskbar,
};

export default meta;
type Story = StoryObj<typeof CandyXpTaskbar>;

const SAMPLE_ITEMS = [
  { id: "home", label: "Home", iconName: "home", href: "/" },
  { id: "ref", label: "Ref Sheet", iconName: "palette", href: "/ref/" },
  { id: "setup", label: "Setup", iconName: "desk", separator: true },
];

export const FloatingVistaOrb: Story = {
  args: {
    ariaLabel: "Primary taskbar",
    startAriaLabel: "Jump to top",
    placement: "floating",
    orientation: "horizontal",
    mode: "compact",
    activeId: "home",
    clockLabel: "21:42",
    traySlot: <Badge label="LIVE" tone="tertiary" variant="glass" pulsing />,
    items: SAMPLE_ITEMS,
  },
};

export const HorizontalExpanded: Story = {
  args: {
    ariaLabel: "Expanded horizontal taskbar",
    startAriaLabel: "Jump to top",
    placement: "floating",
    orientation: "horizontal",
    mode: "expanded",
    activeId: "home",
    clockLabel: "21:42",
    traySlot: <Badge label="LIVE" tone="tertiary" variant="glass" pulsing />,
    items: SAMPLE_ITEMS,
  },
};

export const VerticalVistaOrb: Story = {
  args: {
    ariaLabel: "Vertical taskbar",
    startAriaLabel: "Jump to top",
    placement: "floating",
    orientation: "vertical",
    mode: "compact",
    activeId: "home",
    clockLabel: "21:42",
    traySlot: <Badge label="LIVE" tone="tertiary" variant="glass" pulsing />,
    items: SAMPLE_ITEMS,
  },
};
