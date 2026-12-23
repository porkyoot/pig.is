import type { Meta, StoryObj } from "@storybook/react-vite";
import { getLocalizedSetupCatalog, SETUP_MAP_DAY_SRC, SETUP_MAP_NIGHT_SRC } from "../../config/siteCatalog";
import { getSetupCopy } from "../../i18n/siteCopy";
import { SetupPhotoMap } from "./SetupPhotoMap";

const items = getLocalizedSetupCatalog("en");

const meta: Meta<typeof SetupPhotoMap> = {
  title: "Organisms/SetupPhotoMap",
  component: SetupPhotoMap,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SetupPhotoMap>;

export const InteractiveDeskMapDay: Story = {
  args: {
    mapSrc: SETUP_MAP_DAY_SRC,
    items,
    copy: getSetupCopy("en"),
    onInspect: () => undefined,
  },
};

export const InteractiveDeskMapNight: Story = {
  args: {
    mapSrc: SETUP_MAP_NIGHT_SRC,
    items,
    copy: getSetupCopy("en"),
    onInspect: () => undefined,
  },
};
