import type { Meta, StoryObj } from "@storybook/react-vite";
import { SETUP_CATALOG } from "../../data/setupCatalog";
import { getSetupCopy } from "../../i18n/translator";
import { SetupDetailDialog } from "./SetupDetailDialog";

const zen65 = SETUP_CATALOG.find((item) => item.id === "wobkey-zen-65");
if (zen65 === undefined) {
  throw new Error("Missing wobkey-zen-65 in SETUP_CATALOG");
}

const meta: Meta<typeof SetupDetailDialog> = {
  title: "Organisms/SetupDetailDialog",
  component: SetupDetailDialog,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SetupDetailDialog>;

export const WobkeyZen65Modal: Story = {
  args: {
    item: zen65,
    copy: getSetupCopy("en"),
    onClose: () => undefined,
  },
};
