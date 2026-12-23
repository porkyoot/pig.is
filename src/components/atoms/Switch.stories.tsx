import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { AnimationDecorator } from "./AnimationDecorator";
import { Switch } from "./Switch";

const meta: Meta<typeof Switch> = {
  title: "Atoms/Switch",
  component: Switch,
};

export default meta;
type Story = StoryObj<typeof Switch>;

export const Standard: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return <Switch checked={checked} ariaLabel="Standard switch" onChange={setChecked} />;
  },
};

export const ThemeFancySwitch: Story = {
  render: () => {
    const [dark, setDark] = useState(false);
    return (
      <Switch
        checked={dark}
        size="large"
        ariaLabel="Toggle theme"
        background={<AnimationDecorator preset="celestial-sky" active={dark} />}
        handleContent={<AnimationDecorator preset="celestial-orb" active={dark} />}
        onChange={setDark}
      />
    );
  },
};

export const LanguageFancySwitch: Story = {
  render: () => {
    const [isFrench, setIsFrench] = useState(true);
    return (
      <Switch
        checked={isFrench}
        size="large"
        ariaLabel="Switch language"
        background={<AnimationDecorator preset="channel-map" active={isFrench} />}
        handleContent={<AnimationDecorator preset="locale-flag-orb" active={isFrench} speed="fast" />}
        transitionHandleContent={<AnimationDecorator preset="channel-plane" active={isFrench} speed="fast" />}
        onChange={setIsFrench}
      />
    );
  },
};
