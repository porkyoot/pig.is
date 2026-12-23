import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { FancyBorder } from "./FancyBorder";

const meta: Meta<typeof FancyBorder> = {
  title: "Atoms/FancyBorder",
  component: FancyBorder,
};

export default meta;
type Story = StoryObj<typeof FancyBorder>;

export const OnCandyButton: Story = {
  render: () => (
    <FancyBorder radius="full" dropGlow colors={["primary", "secondary", "tertiary"]}>
      <Button label="Boop" ariaLabel="Boop" variant="candy" iconName="favorite" />
    </FancyBorder>
  ),
};

export const OnGlassCard: Story = {
  render: () => (
    <FancyBorder radius="extraLarge" display="block" colors={["tertiary", "primary", "secondary"]}>
      <Card variant="glass">
        <Badge label="M3E" tone="primary" variant="glass" />
      </Card>
    </FancyBorder>
  ),
};
