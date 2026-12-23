import type { Meta, StoryObj } from "@storybook/react-vite";
import { GithubCodeCard } from "./GithubCodeCard";

const meta: Meta<typeof GithubCodeCard> = {
  title: "Organisms/GithubCodeCard",
  component: GithubCodeCard,
};

export default meta;
type Story = StoryObj<typeof GithubCodeCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    projects: [
      {
        id: "repo-pig-is",
        repoName: "pig.is",
        url: "https://github.com/porkyoot/pig.is",
        languages: ["TypeScript", "Astro"],
        fallbackStars: 12,
        fallbackUpdated: "2026-12-23",
        stars: 12,
        updatedAt: "2026-12-23",
        summary: { fr: "Site personnel Candy XP.", en: "Candy XP personal site." },
      },
    ],
  },
};
