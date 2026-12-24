import type { Meta, StoryObj } from "@storybook/react-vite";
import { TechRssFeedCard } from "./TechRssFeedCard";

const meta: Meta<typeof TechRssFeedCard> = {
  title: "Organisms/TechRssFeedCard",
  component: TechRssFeedCard,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TechRssFeedCard>;

export const Default: Story = {
  args: {
    initialLocale: "en",
    sources: [
      {
        id: "anton-petrov",
        name: "Anton Petrov",
        feedUrl: "https://www.youtube.com/feeds/videos.xml?channel_id=UCciQ8wFcVoIIMi-lfu8-cjQ",
        siteUrl: "https://www.youtube.com/@whatdamath",
        category: "Space",
        iconName: "rocket_launch",
        tone: "primary",
        maxItems: 4,
        fallbackTitle: "Space News",
      },
    ],
    entries: [
      {
        id: "sample-1",
        sourceId: "anton-petrov",
        sourceName: "Anton Petrov",
        category: "Space",
        iconName: "rocket_launch",
        tone: "primary",
        title: "New Exoplanet Atmosphere Finding",
        url: "https://www.youtube.com/@whatdamath",
        publishedAt: "2026-12-20",
        summary: "Deep dive into recent JWST spectroscopy.",
      },
    ],
  },
};
