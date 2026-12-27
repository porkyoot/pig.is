import type { Meta, StoryObj } from "@storybook/react-vite";
import { MicroblogSyndicationRow } from "./MicroblogSyndicationRow";

const meta: Meta<typeof MicroblogSyndicationRow> = {
  title: "Molecules/MicroblogSyndicationRow",
  component: MicroblogSyndicationRow,
  args: {
    locale: "en",
    syndication: {
      bluesky: { url: "https://bsky.app/profile/porkyoot.bsky.social", postedAt: "2026-12-27T16:31:00Z" },
      discord: { postedAt: "2026-12-27T16:31:01Z" },
      telegram: { url: "https://t.me/porkyoot/1", postedAt: "2026-12-27T16:31:02Z" },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MicroblogSyndicationRow>;

export const Default: Story = {};
