import type { Meta, StoryObj } from "@storybook/react-vite";
import { MicroblogPostCard } from "./MicroblogPostCard";

const meta: Meta<typeof MicroblogPostCard> = {
  title: "Molecules/MicroblogPostCard",
  component: MicroblogPostCard,
  args: {
    locale: "en",
    now: null,
    onZoomImage: () => undefined,
    item: {
      id: "posse-demo",
      slug: "2026-12-27T16-30-00-posse-launch",
      source: "posse",
      permalink: "/posts/2026-12-27T16-30-00-posse-launch/",
      canonicalUrl: "https://pig.is/posts/2026-12-27T16-30-00-posse-launch/",
      authorName: "Étoile",
      textEn: "POSSE microblogging is now live on pig.is!",
      textFr: "Le microblog POSSE de pig.is est en ligne !",
      createdAt: "2026-12-27T16:30:00Z",
      tags: ["etoileart", "pigis"],
      images: [
        {
          thumb: "/images/etoile/portrait-cutepose.png",
          fullsize: "/images/etoile/portrait-cutepose.png",
          alt: "Étoile posing cheerfully",
          width: 1024,
          height: 1024,
        },
      ],
      syndication: {
        bluesky: {
          url: "https://bsky.app/profile/porkyoot.bsky.social",
          postedAt: "2026-12-27T16:31:00Z",
        },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MicroblogPostCard>;

export const Default: Story = {};
