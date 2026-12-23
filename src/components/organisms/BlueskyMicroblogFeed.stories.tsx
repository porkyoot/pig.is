import type { Meta, StoryObj } from "@storybook/react-vite";
import { FALLBACK_BLUESKY_POSTS } from "../../domain/blueskyFeed";
import { BlueskyMicroblogFeed } from "./BlueskyMicroblogFeed";

const meta: Meta<typeof BlueskyMicroblogFeed> = {
  title: "Organisms/BlueskyMicroblogFeed",
  component: BlueskyMicroblogFeed,
};

export default meta;
type Story = StoryObj<typeof BlueskyMicroblogFeed>;

export const French: Story = {
  args: {
    initialPosts: FALLBACK_BLUESKY_POSTS,
    initialLocale: "fr",
  },
};

export const English: Story = {
  args: {
    initialPosts: FALLBACK_BLUESKY_POSTS,
    initialLocale: "en",
  },
};
