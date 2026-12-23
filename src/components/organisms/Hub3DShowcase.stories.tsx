import type { Meta, StoryObj } from "@storybook/react-vite";
import { Hub3DShowcase } from "./Hub3DShowcase";

const meta: Meta<typeof Hub3DShowcase> = {
  title: "Organisms/Hub3DShowcase",
  component: Hub3DShowcase,
};

export default meta;
type Story = StoryObj<typeof Hub3DShowcase>;

export const Default: Story = {
  args: { initialLocale: "en", defaultModelId: "etoile5-cutepose" },
};
