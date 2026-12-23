import type { Meta, StoryObj } from "@storybook/react-vite";
import { UniversePassionsCard } from "./UniversePassionsCard";

const meta: Meta<typeof UniversePassionsCard> = {
  title: "Organisms/UniversePassionsCard",
  component: UniversePassionsCard,
};

export default meta;
type Story = StoryObj<typeof UniversePassionsCard>;

export const Default: Story = {
  args: { locale: "en" },
};
