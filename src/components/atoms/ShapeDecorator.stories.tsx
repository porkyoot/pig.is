import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "./Icon";
import { ShapeDecorator } from "./ShapeDecorator";

const meta: Meta<typeof ShapeDecorator> = {
  title: "Atoms/ShapeDecorator",
  component: ShapeDecorator,
};

export default meta;
type Story = StoryObj<typeof ShapeDecorator>;

export const Cookie: Story = {
  render: () => (
    <ShapeDecorator name="12-sided-cookie" size="md" tone="candy">
      <Icon name="star" size="lg" filled />
    </ShapeDecorator>
  ),
};

export const WithFancyBorder: Story = {
  render: () => (
    <ShapeDecorator name="12-sided-cookie" size="md" tone="candy" border="fancy">
      <Icon name="auto_awesome" size="lg" filled />
    </ShapeDecorator>
  ),
};

export const Oval: Story = {
  args: { name: "oval", size: "md", tone: "surface" },
};
