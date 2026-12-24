export type SoftwareIconId =
  | "blender"
  | "krita"
  | "inkscape"
  | "unity"
  | "blockbench"
  | "zen"
  | "discord"
  | "telegram"
  | "protonvpn"
  | "protonmail"
  | "docker"
  | "arch"
  | "hyprland"
  | "fish"
  | "alacritty"
  | "libreoffice"
  | "zotero"
  | "tailscale"
  | "git"
  | "stremio"
  | "flatpak"
  | "wayvr"
  | "envision"
  | "babble"
  | "vrcft"
  | "alcom"
  | "opendeck"
  | "caelestia"
  | "prism";

export const SOFTWARE_ICON_ASSETS: Readonly<Record<SoftwareIconId, string>> = {
  blender: "/icons/software/blender.svg",
  krita: "/icons/software/krita.svg",
  inkscape: "/icons/software/inkscape.svg",
  unity: "/icons/software/unity.svg",
  blockbench: "/icons/software/blockbench.svg",
  zen: "/icons/software/zen.svg",
  discord: "/icons/software/discord.svg",
  telegram: "/icons/software/telegram.svg",
  protonvpn: "/icons/software/protonvpn.svg",
  protonmail: "/icons/software/protonmail.svg",
  docker: "/icons/software/docker.svg",
  arch: "/icons/software/arch.svg",
  hyprland: "/icons/software/hyprland.svg",
  fish: "/icons/software/fish.svg",
  alacritty: "/icons/software/alacritty.svg",
  libreoffice: "/icons/software/libreoffice.svg",
  zotero: "/icons/software/zotero.svg",
  tailscale: "/icons/software/tailscale.svg",
  git: "/icons/software/git.svg",
  stremio: "/icons/software/stremio.svg",
  flatpak: "/icons/software/flatpak.svg",
  wayvr: "/icons/software/wayvr.svg",
  envision: "/icons/software/envision.svg",
  babble: "/icons/software/babble.svg",
  vrcft: "/icons/software/vrcft.svg",
  alcom: "/icons/software/alcom.svg",
  opendeck: "/icons/software/opendeck.svg",
  caelestia: "/icons/software/caelestia.svg",
  prism: "/icons/software/prism.svg",
};

export function resolveSoftwareIconAsset(id: string | undefined): string | undefined {
  if (id === undefined) {
    return undefined;
  }
  return Object.hasOwn(SOFTWARE_ICON_ASSETS, id) ? SOFTWARE_ICON_ASSETS[id as SoftwareIconId] : undefined;
}
