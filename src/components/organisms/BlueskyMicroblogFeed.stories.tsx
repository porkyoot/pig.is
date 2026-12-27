import type { Meta, StoryObj } from "@storybook/react-vite";
import type { MicroblogFeedItem } from "../../domain/microblog";
import { BlueskyMicroblogFeed } from "./BlueskyMicroblogFeed";

const SAMPLE_ITEMS: readonly MicroblogFeedItem[] = [
  {
    id: "posse-launch",
    slug: "2026-12-27t16-30-00-posse-launch",
    source: "posse",
    permalink: "/posts/2026-12-27t16-30-00-posse-launch/",
    canonicalUrl: "https://pig.is/posts/2026-12-27t16-30-00-posse-launch/",
    authorName: "Étoile",
    textEn: "POSSE microblogging is now live on pig.is!",
    textFr: "Le microblog POSSE de pig.is est en ligne !",
    createdAt: "2026-12-27T16:30:00Z",
    tags: ["etoileart", "pigis"],
    images: [],
    syndication: {
      bluesky: {
        url: "https://bsky.app/profile/porkyoot.bsky.social/post/3n5oefp7vcw2a",
        postedAt: "2026-12-27T19:30:35Z",
      },
      discord: { postedAt: "2026-12-27T19:30:35Z" },
      telegram: { url: "https://t.me/c/5762495133/10", postedAt: "2026-12-27T19:40:49Z" },
    },
  },
];

const meta: Meta<typeof BlueskyMicroblogFeed> = {
  title: "Organisms/BlueskyMicroblogFeed",
  component: BlueskyMicroblogFeed,
};

export default meta;
type Story = StoryObj<typeof BlueskyMicroblogFeed>;

export const French: Story = {
  args: {
    initialFeedItems: SAMPLE_ITEMS,
    initialLocale: "fr",
  },
};

export const English: Story = {
  args: {
    initialFeedItems: SAMPLE_ITEMS,
    initialLocale: "en",
  },
};
