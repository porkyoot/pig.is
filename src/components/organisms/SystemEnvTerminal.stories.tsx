import type { Meta, StoryObj } from "@storybook/react-vite";
import { SystemEnvTerminal } from "./SystemEnvTerminal";

const meta: Meta<typeof SystemEnvTerminal> = {
  title: "Organisms/SystemEnvTerminal",
  component: SystemEnvTerminal,
};

export default meta;
type Story = StoryObj<typeof SystemEnvTerminal>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    prompt: "[etoile@caelestia ~]$ ",
    command: "systeminfo",
    entries: [
      { id: "sys-os", key: "OS", value: { fr: "CachyOS (Arch Linux)", en: "CachyOS (Arch Linux)" } },
      {
        id: "sys-wm",
        key: "WM / Shell",
        value: { fr: "Custom Hyprland + Caelestia Shell", en: "Custom Hyprland + Caelestia Shell" },
      },
      {
        id: "sys-theme",
        key: "Theme",
        value: {
          fr: "Solarized Dark (unifié sur toutes les applications)",
          en: "Solarized Dark (unified across all apps)",
        },
      },
    ],
  },
};
