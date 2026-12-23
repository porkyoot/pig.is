import type { Meta, StoryObj } from "@storybook/react-vite";
import { YoutubeRadarCard } from "./YoutubeRadarCard";

const meta: Meta<typeof YoutubeRadarCard> = {
  title: "Organisms/YoutubeRadarCard",
  component: YoutubeRadarCard,
};

export default meta;
type Story = StoryObj<typeof YoutubeRadarCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    videos: [
      {
        id: "yt-anton",
        url: "https://www.youtube.com/watch?v=9P6rdqiybaw",
        videoId: "9P6rdqiybaw",
        tag: "Astrophysics & Space",
        channel: "Anton Petrov",
        title: "Daily Astrophysics & JWST Discoveries",
        thumbnailUrl: "/images/tech/youtube-science-thumb.svg",
        note: { fr: "Veille astrophysique quotidienne.", en: "Daily astrophysics watch." },
      },
    ],
  },
};
