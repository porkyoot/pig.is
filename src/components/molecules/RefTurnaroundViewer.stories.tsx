import type { Meta, StoryObj } from "@storybook/react-vite";
import { RefTurnaroundViewer } from "./RefTurnaroundViewer";

const meta: Meta<typeof RefTurnaroundViewer> = {
  title: "Molecules/RefTurnaroundViewer",
  component: RefTurnaroundViewer,
};

export default meta;
type Story = StoryObj<typeof RefTurnaroundViewer>;

export const French: Story = {
  args: { locale: "fr" },
};

export const English: Story = {
  args: { locale: "en" },
};
