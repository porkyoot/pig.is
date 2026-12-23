import type { Meta, StoryObj } from "@storybook/react-vite";
import { getRefCopy } from "../../i18n/refCopy";
import { RefTurnaroundViewer } from "./RefTurnaroundViewer";

const meta: Meta<typeof RefTurnaroundViewer> = {
  title: "Molecules/RefTurnaroundViewer",
  component: RefTurnaroundViewer,
};

export default meta;
type Story = StoryObj<typeof RefTurnaroundViewer>;

export const Default: Story = {
  args: { locale: "en", copy: getRefCopy("en") },
};
