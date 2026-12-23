import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArtGalleryShowcase } from "./ArtGalleryShowcase";

const meta: Meta<typeof ArtGalleryShowcase> = {
  title: "Organisms/ArtGalleryShowcase",
  component: ArtGalleryShowcase,
};

export default meta;
type Story = StoryObj<typeof ArtGalleryShowcase>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    artworks: [
      {
        id: "art-etoile-cutepose",
        category: "character-art",
        platform: "furaffinity",
        imageSrc: "/images/etoile/portrait-cutepose.png",
        originalUrl: "https://www.furaffinity.net/user/porkyoot",
        artist: "@porkyoot",
        title: { fr: "Étoile — Cutepose Cosmique", en: "Étoile — Cosmic Cutepose" },
        caption: { fr: "Illustration d'Étoile le Snorklin.", en: "Illustration of Étoile the Snorklin." },
      },
    ],
  },
};
