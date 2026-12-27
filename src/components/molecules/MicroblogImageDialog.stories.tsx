import type { Meta, StoryObj } from "@storybook/react-vite";
import { MicroblogImageDialog } from "./MicroblogImageDialog";

const meta: Meta<typeof MicroblogImageDialog> = {
  title: "Molecules/MicroblogImageDialog",
  component: MicroblogImageDialog,
  args: {
    locale: "en",
    image: {
      thumb: "/images/etoile/portrait-cutepose.png",
      fullsize: "/images/etoile/portrait-cutepose.png",
      alt: "Étoile posing with starry dragon wings",
      width: 1024,
      height: 1024,
    },
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof MicroblogImageDialog>;

export const Default: Story = {};
