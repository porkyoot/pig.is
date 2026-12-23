import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteTaskbar } from "./SiteTaskbar";

const meta: Meta<typeof SiteTaskbar> = {
  title: "Organisms/SiteTaskbar",
  component: SiteTaskbar,
};

export default meta;
type Story = StoryObj<typeof SiteTaskbar>;

export const DefaultHub: Story = {
  args: {
    activeRoute: "home",
    initialLocale: "fr",
  },
};
