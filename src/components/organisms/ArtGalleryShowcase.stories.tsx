import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArtGalleryShowcase } from "./ArtGalleryShowcase";

const GALLERY_STORY_ARTWORKS = [
  {
    id: "gallery-v3-porkyoot",
    category: "character-art" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v3-porkyoot.webp",
    artist: "@FairyRolls",
    title: { fr: "Étoile v3 — Ailes Constellées", en: "Étoile v3 — Starry Wings Lounge" },
    caption: { fr: "Illustration v3 d'Étoile.", en: "Étoile v3 illustration." },
  },
  {
    id: "gallery-v2-porkyoot",
    category: "character-art" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v2-porkyoot.webp",
    artist: "@Zaaru",
    title: { fr: "Étoile v2 — Portrait Nuit Étoilée", en: "Étoile v2 — Starry Night Portrait" },
    caption: { fr: "Portrait v2 d'Étoile.", en: "Étoile v2 portrait." },
  },
  {
    id: "gallery-v1-etoile-fruit",
    category: "character-art" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v1-etoile-fruit.webp",
    artist: "@GhostBellies",
    title: { fr: "Étoile & Myrtilles (v1)", en: "Étoile & Berries (v1)" },
    caption: { fr: "Illustration signée GHOST!.", en: "Illustration signed GHOST!." },
  },
  {
    id: "gallery-v1-ref-chubby",
    category: "character-art" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v1-art-01.webp",
    artist: "@GhostBellies",
    title: { fr: "Planche Ref Étoile v1", en: "Étoile v1 Reference Sheet" },
    caption: { fr: "Planche ref v1.", en: "Original v1 reference sheet." },
  },
  {
    id: "gallery-v2-chibi-apose",
    category: "character-art" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v2-art-04.webp",
    artist: "@porkyoot",
    title: { fr: "Étoile Chibi A-Pose (v2)", en: "Étoile Chibi A-Pose (v2)" },
    caption: { fr: "Croquis chibi A-pose.", en: "Chibi A-pose illustration." },
  },
  {
    id: "gallery-v1-vrc-beach",
    category: "vrchat-screenshots" as const,
    platform: "vrchat" as const,
    imageSrc: "/images/creative/gallery/v1-art-02.webp",
    artist: "@porkyoot (VRChat Screenshot)",
    title: { fr: "VRChat — Plage Vaporwave", en: "VRChat — Vaporwave Beach Wave" },
    caption: { fr: "Capture VRChat.", en: "VRChat screenshot." },
  },
  {
    id: "gallery-v1-vrc-snout",
    category: "vrchat-screenshots" as const,
    platform: "vrchat" as const,
    imageSrc: "/images/creative/gallery/v1-art-03.webp",
    artist: "@porkyoot (VRChat Screenshot)",
    title: { fr: "VRChat — Boop en Gros Plan", en: "VRChat — Close-Up Snout Boop" },
    caption: { fr: "Capture VRChat gros plan.", en: "Close-up VRChat screenshot." },
  },
  {
    id: "gallery-v2-emote-fire",
    category: "friends-fanart" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v2-art-03.webp",
    artist: "@Vennessaarts",
    title: { fr: "Emote Chaos Gremlin", en: "Chaos Fire Gremlin Emote" },
    caption: { fr: "Emote chaos flammes.", en: "Chaos fire emote." },
  },
  {
    id: "gallery-v2-emote-nerd",
    category: "friends-fanart" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v2-art-05.webp",
    artist: "@Vennessaarts",
    title: { fr: "Emote Nerd Lunettes", en: "Nerd Glasses Emote" },
    caption: { fr: "Emote nerd.", en: "Nerd emote." },
  },
  {
    id: "gallery-v2-emote-grin",
    category: "friends-fanart" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v2-art-02.webp",
    artist: "@Vennessaarts",
    title: { fr: "Emote Sourire Crocs", en: "Happy Fang Grin Emote" },
    caption: { fr: "Emote sourire.", en: "Happy fang grin emote." },
  },
  {
    id: "gallery-v2-emote-stare",
    category: "friends-fanart" as const,
    platform: "gallery" as const,
    imageSrc: "/images/creative/gallery/v2-art-01.webp",
    artist: "@Vennessaarts",
    title: { fr: "Emote Regard Intense", en: "Wide-Eyed Reaction Emote" },
    caption: { fr: "Emote regard.", en: "Wide-eyed reaction emote." },
  },
  {
    id: "art-etoile-cutepose",
    category: "character-art" as const,
    platform: "furaffinity" as const,
    imageSrc: "/images/etoile/portrait-cutepose.png",
    originalUrl: "https://www.furaffinity.net/user/porkyoot",
    artist: "@porkyoot",
    title: { fr: "Étoile — Cutepose Cosmique", en: "Étoile — Cosmic Cutepose" },
    caption: { fr: "Illustration d'Étoile le Snorklin.", en: "Illustration of Étoile the Snorklin." },
  },
];

const meta: Meta<typeof ArtGalleryShowcase> = {
  title: "Organisms/ArtGalleryShowcase",
  component: ArtGalleryShowcase,
};

export default meta;
type Story = StoryObj<typeof ArtGalleryShowcase>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    artworks: GALLERY_STORY_ARTWORKS,
  },
};
