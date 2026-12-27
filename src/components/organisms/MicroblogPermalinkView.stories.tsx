import type { Meta, StoryObj } from "@storybook/react-vite";
import { MicroblogPermalinkView } from "./MicroblogPermalinkView";

const meta: Meta<typeof MicroblogPermalinkView> = {
  title: "Organisms/MicroblogPermalinkView",
  component: MicroblogPermalinkView,
  args: {
    initialLocale: "en",
    item: {
      id: "posse-launch",
      slug: "2026-12-27T16-30-00-posse-launch",
      source: "posse",
      permalink: "/posts/2026-12-27T16-30-00-posse-launch/",
      canonicalUrl: "https://pig.is/posts/2026-12-27T16-30-00-posse-launch/",
      authorName: "Étoile",
      title: "POSSE microblogging is live on pig.is",
      textEn: "POSSE microblogging is now live on pig.is!",
      textFr: "Le microblog POSSE de pig.is est en ligne !",
      createdAt: "2026-12-27T16:30:00Z",
      tags: ["etoileart"],
      images: [],
    },
  },
};

export default meta;
type Story = StoryObj<typeof MicroblogPermalinkView>;

export const Default: Story = {};
