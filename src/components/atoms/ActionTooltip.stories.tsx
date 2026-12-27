import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionTooltip } from "./ActionTooltip";
import { Button } from "./Button";

const meta: Meta<typeof ActionTooltip> = {
  title: "Atoms/ActionTooltip",
  component: ActionTooltip,
};

export default meta;
type Story = StoryObj<typeof ActionTooltip>;

export const TopTooltip: Story = {
  args: {
    text: "Copier le lien de la page",
    placement: "top",
    children: <Button ariaLabel="Partager" iconName="share" variant="candy" />,
  },
};

export const BottomTooltip: Story = {
  args: {
    text: "Basculer le thème clair/sombre",
    placement: "bottom",
    children: <Button ariaLabel="Thème" iconName="dark_mode" variant="tonal" />,
  },
};
