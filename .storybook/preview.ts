import type { Preview } from "@storybook/react-vite";
import "../styles/theme-entry";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "M3E color scheme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    vibe: {
      description: "Starry Candy Glass ambiance",
      toolbar: {
        title: "Vibe",
        icon: "sparkles",
        items: [
          { value: "cozy", title: "Cozy" },
          { value: "gremlin", title: "Gremlin" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
    vibe: "cozy",
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === "dark" ? "dark" : "light";
      const vibe = context.globals.vibe === "gremlin" ? "gremlin" : "cozy";
      if (typeof document !== "undefined") {
        document.documentElement.dataset.theme = theme;
        document.documentElement.dataset.vibe = vibe;
      }
      return Story();
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
  },
};

export default preview;
