import type { Meta, StoryObj } from "@storybook/react-vite";
import { css } from "../../../styled-system/css";
import { AnimationDecorator } from "./AnimationDecorator";

const widePillStyle = css({
  width: "switchTrackLg",
  height: "switchHeightLg",
  borderRadius: "full",
  overflow: "hidden",
});

const orbFrameStyle = css({
  width: "thumbSm",
  height: "thumbSm",
  padding: "2",
  borderRadius: "full",
  backgroundColor: "surfaceContainerHigh",
});

const galleryStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "4",
  padding: "4",
});

const meta: Meta<typeof AnimationDecorator> = {
  title: "Atoms/AnimationDecorator",
  component: AnimationDecorator,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof AnimationDecorator>;

export const CelestialSkyNight: Story = {
  decorators: [(Story) => <div className={widePillStyle}>{Story()}</div>],
  args: {
    preset: "celestial-sky",
    active: true,
  },
};

export const AuroraWaves: Story = {
  decorators: [(Story) => <div className={widePillStyle}>{Story()}</div>],
  args: {
    preset: "aurora-waves",
    active: true,
    speed: "slow",
  },
};

export const SparkleBurstOrb: Story = {
  decorators: [(Story) => <div className={orbFrameStyle}>{Story()}</div>],
  args: {
    preset: "sparkle-burst",
    active: true,
  },
};

export const AllPresetsGallery: Story = {
  render: () => (
    <div className={galleryStyle}>
      <div className={widePillStyle}>
        <AnimationDecorator preset="celestial-sky" active={false} />
      </div>
      <div className={widePillStyle}>
        <AnimationDecorator preset="celestial-sky" active />
      </div>
      <div className={widePillStyle}>
        <AnimationDecorator preset="aurora-waves" active />
      </div>
      <div className={widePillStyle}>
        <AnimationDecorator preset="channel-map" active />
      </div>
      <div className={widePillStyle}>
        <AnimationDecorator preset="channel-flags" active />
      </div>
      <div className={orbFrameStyle}>
        <AnimationDecorator preset="celestial-orb" active={false} />
      </div>
      <div className={orbFrameStyle}>
        <AnimationDecorator preset="celestial-orb" active />
      </div>
      <div className={orbFrameStyle}>
        <AnimationDecorator preset="sparkle-burst" active />
      </div>
      <div className={orbFrameStyle}>
        <AnimationDecorator preset="radar-pulse" trigger="always" />
      </div>
      <div className={orbFrameStyle}>
        <AnimationDecorator preset="orbital-compass" active />
      </div>
    </div>
  ),
};
