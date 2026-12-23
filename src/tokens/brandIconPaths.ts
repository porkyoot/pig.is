import { mdiBluetooth, mdiLinux, mdiReact, mdiUsb } from "@mdi/js";
import {
  siAliexpress,
  siBluesky,
  siDiscord,
  siFuraffinity,
  siHp,
  siIntel,
  siNvidia,
  siObsstudio,
  siSamsung,
  siTelegram,
  siTiktok,
  siTwitch,
  siVrchat,
  siX,
  siYoutube,
} from "simple-icons";

/**
 * Official standalone library brand & tech icon paths (`simple-icons` + `@mdi/js`),
 * supplemented ONLY for boutique hardware brands absent from both standalone libraries.
 */
export const LIBRARY_BRAND_PATHS: Readonly<Record<string, string>> = {
  hp: siHp.path,
  aliexpress: siAliexpress.path,
  discord: siDiscord.path,
  nvidia: siNvidia.path,
  intel: siIntel.path,
  samsung: siSamsung.path,
  obs: siObsstudio.path,
  twitch: siTwitch.path,
  youtube: siYoutube.path,
  tiktok: siTiktok.path,
  telegram: siTelegram.path,
  bluesky: siBluesky.path,
  x: siX.path,
  furaffinity: siFuraffinity.path,
  vrchat: siVrchat.path,
  bluetooth: mdiBluetooth,
  usb: mdiUsb,
  linux: mdiLinux,
  react: mdiReact,
};

/**
 * Custom 24x24 vector paths ONLY for setup brands not present in `simple-icons` or `@mdi/js`.
 */
export const FALLBACK_BRAND_PATHS: Readonly<Record<string, string>> = {
  fifine: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-2.5 12.5v-7h5.5m-5.5 3.2h4",
  logitech: "M12 4a8 8 0 1 0 5.66 13.66M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM12 4v3",
  joyreken: "M12 4 4 19h16L12 4Zm0 6v5m-2-2 2-2 2 2",
  edifier: "M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm6 5.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  nothing: "M8 8h.01M12 8h.01M16 8h.01M8 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01",
  suptek: "M5 19h14M8 19v-6l7-6h4m-4-3h5v6h-5V4Z",
  worldlift: "M4 6h16v10H4V6Zm4 14h8m-4-4v4",
  ixtech: "M6 19l5-8 7-4m2.2 0a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0Z",
  exco: "M8 9a1.8 1.8 0 1 0 0-.01M12 7.2a1.8 1.8 0 1 0 0-.01M16 9a1.8 1.8 0 1 0 0-.01M8.2 15.5c0-2 1.7-3.3 3.8-3.3s3.8 1.3 3.8 3.3c0 1.4-1.2 2.4-3.8 2.4s-3.8-1-3.8-2.4Z",
  divoom: "M3.5 7h17v10h-17V7Zm4.2 0v10M12 7v10m4.3-10v10",
  wobkey: "M3.5 7h17v10h-17V7Zm3 3.5h2m2 0h3m2 0h2M8 14h8",
  parisot: "M3 10h18M5 10v9m14-9v9M5 7h14",
};

export const ALL_BRAND_ICON_PATHS: Readonly<Record<string, string>> = {
  ...FALLBACK_BRAND_PATHS,
  ...LIBRARY_BRAND_PATHS,
};
