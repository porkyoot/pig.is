import type { SetupSubTab } from "../domain/siteContent";

export const SITE_SETUP_TABS: readonly SetupSubTab[] = [
  {
    id: "pcAndDisplays",
    title: {
      fr: "PC & 3 Écrans",
      en: "PC & 3 Displays",
    },
    summary: {
      fr: "Station de travail portable musclée sur bureau rose à triple écran (écran laptop + 2 moniteurs externes).",
      en: "High-powered laptop workstation on a pink triple-display desk (laptop screen + 2 external monitors).",
    },
    specs: [
      {
        id: "machine",
        label: { fr: "Machine", en: "Laptop" },
        value: { fr: "HP Omen 17", en: "HP Omen 17" },
      },
      {
        id: "cpu",
        label: { fr: "Processeur", en: "CPU" },
        value: { fr: "Intel Core i9 (13e gén.)", en: "Intel Core i9 (13th Gen)" },
      },
      {
        id: "gpu",
        label: { fr: "Carte graphique", en: "GPU" },
        value: {
          fr: "NVIDIA GeForce RTX 4090 Laptop GPU",
          en: "NVIDIA GeForce RTX 4090 Laptop GPU",
        },
      },
      {
        id: "ram",
        label: { fr: "Mémoire vive", en: "Memory" },
        value: { fr: "32 Go DDR5", en: "32 GB DDR5" },
      },
      {
        id: "storage",
        label: { fr: "Stockage", en: "Storage" },
        value: { fr: "SSD 2 To Samsung 990", en: "2 TB Samsung 990 SSD" },
      },
      {
        id: "desk",
        label: { fr: "Poste & Écrans", en: "Desk & Displays" },
        value: {
          fr: "Bureau rose à triple écran (écran laptop + 2 moniteurs externes)",
          en: "Pink triple-screen desk (laptop screen + 2 external monitors)",
        },
      },
    ],
    hasGallerySlot: true,
    galleryPlaceholder: {
      fr: "Galerie photo du bureau rose triple écran",
      en: "Pink triple-screen desk photo gallery",
    },
  },
  {
    id: "vrAudioWorkflow",
    title: {
      fr: "VR, Audio & Workflow",
      en: "VR, Audio & Workflow",
    },
    summary: {
      fr: "Périphériques immersifs, chaîne audio de stream et environnement Linux / 3D / code.",
      en: "Immersive VR gear, streaming audio chain, and Linux / 3D / coding workflow.",
    },
    specs: [
      {
        id: "vrHeadset",
        label: { fr: "Casque VR & contrôleurs", en: "VR Headset & Controllers" },
        value: { fr: "À renseigner", en: "To be updated" },
        editable: true,
      },
      {
        id: "vtuberTracking",
        label: { fr: "Suivi facial / logiciel VTuber", en: "Facial Tracking / VTuber Software" },
        value: { fr: "À renseigner", en: "To be updated" },
        editable: true,
      },
      {
        id: "audioChain",
        label: { fr: "Micro & audio", en: "Microphone & Audio" },
        value: { fr: "À renseigner", en: "To be updated" },
        editable: true,
      },
      {
        id: "linuxWorkflow",
        label: { fr: "Environnement Linux & outils 3D/code", en: "Linux Environment & 3D/Code Tools" },
        value: { fr: "À renseigner", en: "To be updated" },
        editable: true,
      },
    ],
    hasGallerySlot: false,
  },
];
