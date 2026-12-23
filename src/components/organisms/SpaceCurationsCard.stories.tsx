import type { Meta, StoryObj } from "@storybook/react-vite";
import { SpaceCurationsCard } from "./SpaceCurationsCard";

const meta: Meta<typeof SpaceCurationsCard> = {
  title: "Organisms/SpaceCurationsCard",
  component: SpaceCurationsCard,
};

export default meta;
type Story = StoryObj<typeof SpaceCurationsCard>;

export const Default: Story = {
  args: {
    initialLocale: "fr",
    curations: [
      {
        id: "jwst",
        observatory: "James Webb (JWST)",
        image: "/images/tech/jwst-deepfield.svg",
        officialUrl: "https://science.nasa.gov/mission/webb/",
        credit: "NASA, ESA, CSA, STScI",
        title: { fr: "Lentilles gravitationnelles (JWST)", en: "Gravitational Lensing (JWST)" },
        commentary: { fr: "Inspiration pour mon shader HLSL.", en: "Inspiration for my HLSL shader." },
        tags: ["Infrared", "Deep Field"],
      },
      {
        id: "roman",
        observatory: "Nancy Grace Roman Space Telescope",
        image: "/images/tech/roman-widefield.svg",
        officialUrl: "https://roman.gsfc.nasa.gov/",
        credit: "NASA GSFC",
        title: { fr: "Relevé grand champ (Roman)", en: "Wide-Field Survey (Roman)" },
        commentary: { fr: "Champ 100x plus large que Hubble.", en: "100x wider field than Hubble." },
        tags: ["Wide-Field IR", "Exoplanets"],
      },
    ],
  },
};
