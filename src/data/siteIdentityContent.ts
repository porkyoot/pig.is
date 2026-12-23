import {
  formatShortUrl,
  type LocalizedList,
  type LocalizedText,
  type PlatformLink,
  type SiteBios,
  type SiteIdentity,
  type SiteLinkGroups,
} from "../domain/siteContent";

const SITE_DOMAIN = "pig.is";

function createLink(params: {
  readonly id: string;
  readonly name: LocalizedText;
  readonly slug: `/${string}`;
  readonly targetUrl: string;
  readonly iconId: string;
}): PlatformLink {
  return {
    id: params.id,
    name: params.name,
    slug: params.slug,
    shortUrl: formatShortUrl(SITE_DOMAIN, params.slug),
    targetUrl: params.targetUrl,
    iconId: params.iconId,
  };
}

export const SITE_IDENTITY: SiteIdentity = {
  name: "Étoile",
  handle: "@porkyute",
  domain: SITE_DOMAIN,
  timeZone: "Europe/Paris",
  streamSchedule: {
    fr: "Lives spontanés soirs & week-ends — alertes sur Discord & Telegram",
    en: "Spontaneous evening & weekend streams — pings on Discord & Telegram",
  },
  badges: [
    {
      id: "languages",
      emoji: "🇫🇷🇬🇧",
      label: { fr: "Français • English", en: "French • English" },
    },
    {
      id: "pronouns",
      emoji: "✨♠️",
      label: { fr: "Non-binaire • Ace (iel/il)", en: "Non-binary • Ace (they/he)" },
    },
    {
      id: "aesthetic",
      emoji: "🐷⭐",
      label: { fr: "Fat Fur • Mignon & Stellaire", en: "Fat Fur • Cute & Stellar" },
    },
    {
      id: "vibe",
      emoji: "👾🪨",
      label: { fr: "Gargouille • Gremlin chaotique", en: "Gargoyle • Chaotic Gremlin" },
    },
    {
      id: "science",
      emoji: "🎓🔬",
      label: {
        fr: "Docteur en IA • Omnivore des sciences",
        en: "AI PhD • Science Omnivore",
      },
    },
    {
      id: "tech",
      emoji: "💻🛠️",
      label: {
        fr: "Prof d'info • Dev, Infra & 3D",
        en: "CS Lecturer • Dev, Infra & 3D",
      },
    },
  ],
};

export const SITE_BIOS: SiteBios = {
  short: {
    fr: "Gargouille stellaire rondouillette & chaotique | Docteur en IA & prof d'info | Omnivore des sciences, 3D, dev, VRC & MC | FR/EN • iel/il • Ace 🍋",
    en: "Chubby chaotic star-gargoyle | AI PhD & CS lecturer | Science omnivore, 3D, dev, VRChat & Minecraft VTuber | EN/FR • they/he • Ace 🍋",
  },
  medium: {
    fr: "Moi c'est Étoile ! Mi-peluche stellaire bien rondouillette, mi-petite gargouille joueuse toujours prête à faire des bêtises. Dans la « vraie » vie, j'ai un doctorat en IA et j'enseigne l'informatique dans le supérieur ; ici, je laisse parler la créature curieuse de tout. En live sur VRChat, Minecraft ou en Just Chatting (FR/EN), on bricole de la 3D et du code, on s'amuse sans se prendre au sérieux et on part régulièrement dans des tunnels passionnés sur tous les champs du savoir !",
    en: "Hi, I'm Étoile! Half chubby cosmic plushie, half playful little gargoyle gremlin up to harmless mischief. Offline, I hold a PhD in AI and teach computer science in higher ed; online, I let the endlessly curious creature loose. Across VRChat, Minecraft, and Just Chatting streams (EN/FR), expect cozy chaos, 3D & code tinkering, and sudden deep-dive tangents into almost every field of human knowledge!",
  },
};

export const SITE_ASK_ME_ABOUT: {
  readonly title: LocalizedText;
  readonly topics: LocalizedList;
} = {
  title: {
    fr: "Lance-moi sur…",
    en: "Ask Me About…",
  },
  topics: {
    fr: [
      "⚒️ La forge, la métallurgie & les matériaux",
      "🪨 Géologie, chimie & biologie",
      "🗣️ Linguistique & histoire des sciences",
      "🧮 Maths, IA & comment ça marche vraiment",
      "👾 Shaders 3D, Vibe Code & Infra",
      "🎵 Chiptune toute douce vs Breakcore chaotique",
      "🍋 Pourquoi les citrons > tout",
    ],
    en: [
      "⚒️ Blacksmithing, metallurgy & materials",
      "🪨 Geology, chemistry & biology",
      "🗣️ Linguistics & history of science",
      "🧮 Math, AI & how it actually works",
      "👾 3D Shaders, Vibe Coding & Infra",
      "🎵 Cozy Chiptune vs Chaotic Breakcore",
      "🍋 Why lemons > everything",
    ],
  },
};

export const SITE_LINKS: SiteLinkGroups = {
  onAir: {
    title: { fr: "En live & Vidéos", en: "On Air & Videos" },
    formatTags: ["VRChat", "Minecraft", "Just Chatting VTuber"],
    links: [
      createLink({
        id: "twitch",
        name: { fr: "Twitch", en: "Twitch" },
        slug: "/twitch",
        targetUrl: "https://twitch.tv/porkyute",
        iconId: "twitch",
      }),
      createLink({
        id: "youtube",
        name: { fr: "YouTube", en: "YouTube" },
        slug: "/youtube",
        targetUrl: "https://youtube.com/@porkyute",
        iconId: "youtube",
      }),
      createLink({
        id: "tiktok",
        name: { fr: "TikTok", en: "TikTok" },
        slug: "/tiktok",
        targetUrl: "https://tiktok.com/@porkyute",
        iconId: "tiktok",
      }),
    ],
  },
  community: {
    title: { fr: "Communauté & Alertes", en: "Community & Pings" },
    links: [
      createLink({
        id: "discord",
        name: { fr: "Discord", en: "Discord" },
        slug: "/discord",
        targetUrl: "https://discord.gg/porkyute",
        iconId: "discord",
      }),
      createLink({
        id: "telegram",
        name: { fr: "Telegram", en: "Telegram" },
        slug: "/telegram",
        targetUrl: "https://t.me/porkyute",
        iconId: "telegram",
      }),
    ],
    secondaryAction: createLink({
      id: "stickers",
      name: { fr: "Pack de Stickers Telegram", en: "Telegram Sticker Pack" },
      slug: "/stickers",
      targetUrl: "https://t.me/addstickers/porkyute",
      iconId: "telegram",
    }),
  },
  socials: {
    title: { fr: "Réseaux & Profils", en: "Socials & Profiles" },
    links: [
      createLink({
        id: "bsky",
        name: { fr: "Bluesky", en: "Bluesky" },
        slug: "/bsky",
        targetUrl: "https://bsky.app/profile/porkyute.bsky.social",
        iconId: "bluesky",
      }),
      createLink({
        id: "twitter",
        name: { fr: "Twitter / X", en: "Twitter / X" },
        slug: "/twitter",
        targetUrl: "https://x.com/porkyute",
        iconId: "x",
      }),
      createLink({
        id: "fa",
        name: { fr: "Fur Affinity", en: "Fur Affinity" },
        slug: "/fa",
        targetUrl: "https://furaffinity.net/user/porkyute",
        iconId: "furaffinity",
      }),
      createLink({
        id: "vrchat",
        name: { fr: "Profil VRChat", en: "VRChat Profile" },
        slug: "/vrchat",
        targetUrl: "https://vrchat.com/home/user/porkyute",
        iconId: "vrchat",
      }),
    ],
  },
};
