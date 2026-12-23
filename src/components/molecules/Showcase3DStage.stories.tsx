import type { Meta, StoryObj } from "@storybook/react-vite";
import { Showcase3DStage } from "./Showcase3DStage";

const meta: Meta<typeof Showcase3DStage> = {
  title: "Molecules/Showcase3DStage",
  component: Showcase3DStage,
};

export default meta;
type Story = StoryObj<typeof Showcase3DStage>;

export const CuteposeModel: Story = {
  args: {
    modelId: "etoile5-cutepose",
    ariaLabel: "3D avatar viewer",
    orbitHintLabel: "Drag to rotate",
  },
};
