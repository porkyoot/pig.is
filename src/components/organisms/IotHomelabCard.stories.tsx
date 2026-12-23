import type { Meta, StoryObj } from "@storybook/react-vite";
import { IotHomelabCard } from "./IotHomelabCard";

const meta: Meta<typeof IotHomelabCard> = {
  title: "Organisms/IotHomelabCard",
  component: IotHomelabCard,
};

export default meta;
type Story = StoryObj<typeof IotHomelabCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    iot: {
      boardTitle: { fr: "ESP32 & Home Assistant", en: "ESP32 & Home Assistant" },
      boardSubtitle: { fr: "Capteurs locaux & ESPHome", en: "Local sensors & ESPHome" },
      boardImage: "/images/tech/esp32-board.svg",
      sensors: [
        {
          id: "zigbee",
          iconName: "sensors",
          label: { fr: "Zigbee Mesh", en: "Zigbee Mesh" },
          value: { fr: "24 nœuds", en: "24 nodes" },
          interactive: false,
        },
        {
          id: "neon",
          iconName: "tungsten",
          label: { fr: "Étoile Neon Sign", en: "Étoile Neon Sign" },
          value: { fr: "ON", en: "ON" },
          interactive: true,
        },
      ],
    },
    services: [
      {
        id: "ha",
        name: "home-assistant",
        image: "ghcr.io/home-assistant/home-assistant:stable",
        status: "Up 18 days",
        role: { fr: "Domotique locale", en: "Local automation" },
      },
    ],
  },
};
