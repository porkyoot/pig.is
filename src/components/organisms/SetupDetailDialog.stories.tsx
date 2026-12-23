import type { Meta, StoryObj } from "@storybook/react-vite";
import { getLocalizedSetupCatalog } from "../../config/siteCatalog";
import { getSetupCopy } from "../../i18n/siteCopy";
import { SetupDetailDialog } from "./SetupDetailDialog";

const zen65 = getLocalizedSetupCatalog("en").find((item) => item.id === "wobkey-zen-65");
if (zen65 === undefined) {
  throw new Error("Missing wobkey-zen-65 in localized setup catalog");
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
