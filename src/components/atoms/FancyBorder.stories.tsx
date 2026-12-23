import type { Meta, StoryObj } from "@storybook/react-vite";
import { css } from "../../../styled-system/css";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { FancyBorder } from "./FancyBorder";

const cardPadStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "3",
  padding: "5",
});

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
        <div className={cardPadStyle}>
          <Badge label="M3E" tone="primary" variant="glass" />
        </div>
      </Card>
    </FancyBorder>
  ),
};
