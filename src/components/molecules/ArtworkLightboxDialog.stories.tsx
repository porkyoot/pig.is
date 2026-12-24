import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArtworkLightboxDialog } from "./ArtworkLightboxDialog";

const meta: Meta<typeof ArtworkLightboxDialog> = {
  title: "Molecules/ArtworkLightboxDialog",
  component: ArtworkLightboxDialog,
  args: {
    item: undefined,
    index: 0,
    total: 1,
    locale: "en",
    onStep: () => undefined,
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof ArtworkLightboxDialog>;

export const Closed: Story = {};
