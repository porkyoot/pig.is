import { defineRecipe } from "@pandacss/dev";

export const setupHotspotSlotRecipe = defineRecipe({
  className: "setup-hotspot-slot",
  base: {
    position: "absolute",
    transform: "translate(-50%, -50%)",
    zIndex: "hotspot",
  },
  variants: {
    active: {
      true: { zIndex: "hotspotActive" },
      false: {},
    },
    slot: {
      etoileSign: { left: "44.5%", top: "21.0%" },
      flatMonitor: { left: "31.1%", top: "40.5%" },
      curvedMonitor: { left: "48.9%", top: "36.8%" },
      mixer: { left: "30.2%", top: "58.8%" },
      mic: { left: "41.6%", top: "53.8%" },
      mouse: { left: "57.4%", top: "55.6%" },
      hub: { left: "39.2%", top: "48.6%" },
      speakers: { left: "59.2%", top: "46.8%" },
      headphones: { left: "38.2%", top: "62.2%" },
      monitorArm: { left: "23.1%", top: "53.0%" },
      laptopTray: { left: "70.5%", top: "52.4%" },
      micArm: { left: "35.4%", top: "55.2%" },
      keycaps: { left: "45.7%", top: "57.6%" },
      wristRest: { left: "61.4%", top: "60.0%" },
      timegate: { left: "47.4%", top: "49.4%" },
      streamDeck: { left: "65.4%", top: "55.0%" },
      keyboard: { left: "51.9%", top: "59.0%" },
      desk: { left: "70.7%", top: "68.5%" },
      laptop: { left: "69.7%", top: "41.5%" },
    },
  },
  defaultVariants: {
    active: false,
  },
});

export const setupMapLayoutRecipe = defineRecipe({
  className: "setup-map-layout",
  base: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "6",
    alignItems: "start",
    "@media (min-width: 64rem)": {
      gridTemplateColumns: "1.8fr 1fr",
    },
  },
});
