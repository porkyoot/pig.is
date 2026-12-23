import type { Meta, StoryObj } from "@storybook/react-vite";
import { BentoDecorator } from "./BentoDecorator";
import { Chip } from "./Chip";

const meta: Meta<typeof BentoDecorator> = {
  title: "Atoms/BentoDecorator",
  component: BentoDecorator,
};

export default meta;
type Story = StoryObj<typeof BentoDecorator>;

export const ChipCloud: Story = {
  render: () => (
    <BentoDecorator flow="chips" gap="sm" ariaLabel="Bento chips">
      <Chip label="Astro 7" tone="primary" iconName="rocket_launch" />
      <Chip label="M3E" tone="secondary" iconName="palette" />
      <Chip label="Three.js" tone="tertiary" iconName="view_in_ar" />
    </BentoDecorator>
  ),
};
