import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileHeroCard } from "./ProfileHeroCard";

const meta: Meta<typeof ProfileHeroCard> = {
  title: "Organisms/ProfileHeroCard",
  component: ProfileHeroCard,
};

export default meta;
type Story = StoryObj<typeof ProfileHeroCard>;

export const Default: Story = {
  args: { locale: "fr" },
};
