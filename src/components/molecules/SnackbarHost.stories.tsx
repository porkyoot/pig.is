import type { Meta, StoryObj } from "@storybook/react-vite";
import { SnackbarHost } from "./SnackbarHost";

const meta: Meta<typeof SnackbarHost> = {
  title: "Molecules/SnackbarHost",
  component: SnackbarHost,
};

export default meta;
type Story = StoryObj<typeof SnackbarHost>;

export const CopySuccess: Story = {
  args: {
    initialLocale: "fr",
    inDialog: true,
    previewMessage: {
      text: "Copié : @porkyoot",
      iconName: "content_copy",
      tone: "success",
      durationMs: 2800,
    },
  },
};

export const LinkOpening: Story = {
  args: {
    initialLocale: "fr",
    inDialog: true,
    previewMessage: {
      text: "Ouverture : Steam",
      iconName: "open_in_new",
      tone: "info",
      durationMs: 2800,
    },
  },
};
