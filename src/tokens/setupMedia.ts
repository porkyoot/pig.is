export const SETUP_MAP_DAY_SRC = "/images/setup/map/setup-iso-day.webp";
export const SETUP_MAP_NIGHT_SRC = "/images/setup/map/setup-iso-night.webp";

export const SETUP_ITEM_IMAGES: Readonly<Record<string, readonly string[]>> = {
  "etoile-neon-sign": [
    "/images/setup/items/etoile-neon-sign-01.png",
    "/images/setup/items/etoile-neon-sign-02.png",
    "/images/setup/items/etoile-neon-sign-03.png",
  ],
  "samsung-4k-flat-monitor": [
    "/images/setup/items/samsung-4k-flat-monitor-01.png",
    "/images/setup/items/samsung-4k-flat-monitor-02.png",
    "/images/setup/items/samsung-4k-flat-monitor-03.png",
  ],
  "samsung-odyssey-g55t-34": [
    "/images/setup/items/samsung-odyssey-g55t-34-01.png",
    "/images/setup/items/samsung-odyssey-g55t-34-02.png",
    "/images/setup/items/samsung-odyssey-g55t-34-03.png",
  ],
  "fifine-sc3-audio-mixer": [
    "/images/setup/items/fifine-sc3-audio-mixer-01.png",
    "/images/setup/items/fifine-sc3-audio-mixer-02.png",
    "/images/setup/items/fifine-sc3-audio-mixer-03.png",
  ],
  "fifine-am8-microphone": [
    "/images/setup/items/fifine-am8-microphone-01.png",
    "/images/setup/items/fifine-am8-microphone-02.png",
    "/images/setup/items/fifine-am8-microphone-03.png",
  ],
  "logitech-mx-master-4": [
    "/images/setup/items/logitech-mx-master-4-01.png",
    "/images/setup/items/logitech-mx-master-4-02.png",
    "/images/setup/items/logitech-mx-master-4-03.png",
  ],
  "joyreken-usb-hub-7port": [
    "/images/setup/items/joyreken-usb-hub-7port-01.png",
    "/images/setup/items/joyreken-usb-hub-7port-02.png",
    "/images/setup/items/joyreken-usb-hub-7port-03.png",
  ],
  "edifier-g2000-pro": [
    "/images/setup/items/edifier-g2000-pro-01.png",
    "/images/setup/items/edifier-g2000-pro-02.png",
    "/images/setup/items/edifier-g2000-pro-03.png",
  ],
  "nothing-headphone-1": [
    "/images/setup/items/nothing-headphone-1-01.png",
    "/images/setup/items/nothing-headphone-1-02.png",
    "/images/setup/items/nothing-headphone-1-03.png",
  ],
  "suptek-monitor-arm": [
    "/images/setup/items/suptek-monitor-arm-01.png",
    "/images/setup/items/suptek-monitor-arm-02.png",
    "/images/setup/items/suptek-monitor-arm-03.png",
  ],
  "worldlift-laptop-vesa-tray": [
    "/images/setup/items/worldlift-laptop-vesa-tray-01.png",
    "/images/setup/items/worldlift-laptop-vesa-tray-02.png",
    "/images/setup/items/worldlift-laptop-vesa-tray-03.png",
  ],
  "ixtech-mic-arm-white": [
    "/images/setup/items/ixtech-mic-arm-white-01.png",
    "/images/setup/items/ixtech-mic-arm-white-02.png",
    "/images/setup/items/ixtech-mic-arm-white-03.png",
  ],
  "cassandra-gamer-desk": [
    "/images/setup/items/cassandra-gamer-desk-01.png",
    "/images/setup/items/cassandra-gamer-desk-02.png",
    "/images/setup/items/cassandra-gamer-desk-03.png",
  ],
  "pbt-keycaps-129": [
    "/images/setup/items/pbt-keycaps-129-01.png",
    "/images/setup/items/pbt-keycaps-129-02.png",
    "/images/setup/items/pbt-keycaps-129-03.png",
  ],
  "exco-mouse-wrist-rest": [
    "/images/setup/items/exco-mouse-wrist-rest-01.png",
    "/images/setup/items/exco-mouse-wrist-rest-02.png",
    "/images/setup/items/exco-mouse-wrist-rest-03.png",
  ],
  "divoom-timegate": [
    "/images/setup/items/divoom-timegate-01.png",
    "/images/setup/items/divoom-timegate-02.png",
    "/images/setup/items/divoom-timegate-03.png",
  ],
  "fifine-d6-stream-controller": [
    "/images/setup/items/fifine-d6-stream-controller-01.png",
    "/images/setup/items/fifine-d6-stream-controller-02.png",
    "/images/setup/items/fifine-d6-stream-controller-03.png",
  ],
  "wobkey-zen-65": [
    "/images/setup/items/wobkey-zen-65-01.png",
    "/images/setup/items/wobkey-zen-65-02.png",
    "/images/setup/items/wobkey-zen-65-03.png",
  ],
  "hp-omen-17-ck2000nf": [
    "/images/setup/items/hp-omen-17-ck2000nf-01.png",
    "/images/setup/items/hp-omen-17-ck2000nf-02.png",
    "/images/setup/items/hp-omen-17-ck2000nf-03.png",
  ],
  "bigscreen-beyond": ["/images/setup/items/bigscreen-beyond-01.webp"],
  "valve-base-stations": [
    "/images/setup/items/valve-base-station-01.webp",
    "/images/setup/items/valve-base-station-02.webp",
  ],
  "valve-index-controllers": [
    "/images/setup/items/valve-index-controllers-01.webp",
    "/images/setup/items/valve-index-controllers-02.webp",
    "/images/setup/items/valve-index-controllers-03.webp",
  ],
  "project-babble-tracker": ["/images/setup/items/project-babble-tracker-01.webp"],
};

export function resolveSetupItemImages(id: string): readonly string[] {
  return SETUP_ITEM_IMAGES[id] ?? [];
}
