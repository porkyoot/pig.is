import type { Meta, StoryObj } from "@storybook/react-vite";
import { NintendoSwitchConnectCard } from "./NintendoSwitchConnectCard";

const meta: Meta<typeof NintendoSwitchConnectCard> = {
  title: "Organisms/NintendoSwitchConnectCard",
  component: NintendoSwitchConnectCard,
};

export default meta;
type Story = StoryObj<typeof NintendoSwitchConnectCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    data: {
      handle: "Porc Cute",
      friendCode: "SW-0000-0000-0000",
      islandName: "Snorklyn",
      dreamAddress: "DA-0000-0000-0000",
      nativeFruit: { fr: "Pêches & Citrons cosmiques", en: "Peaches & Cosmic Lemons" },
      statusNote: {
        fr: "Soirées Mario Kart, visites d'île ACNH & co-op chill !",
        en: "Mario Kart nights, ACNH island tours & chill co-op!",
      },
    },
  },
};
