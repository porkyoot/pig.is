import type { Preview } from "@storybook/react-vite";
import { type ComponentType, useEffect } from "react";
import "../styles/theme-entry";

function StorybookThemeDecorator({
  StoryComponent,
  theme,
  vibe,
}: {
  readonly StoryComponent: ComponentType;
  readonly theme: "light" | "dark";
  readonly vibe: "cozy" | "gremlin";
}) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.vibe = vibe;
  }, [theme, vibe]);

  return <StoryComponent />;
}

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
        icon: "starhollow",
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
      return <StorybookThemeDecorator StoryComponent={Story} theme={theme} vibe={vibe} />;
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
      test: "error",
    },
  },
};

export default preview;
