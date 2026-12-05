import "../src/styles/index.css";
import { mswLoader } from "msw-storybook-addon/csf3";
import { useGlobals } from "storybook/preview-api";
import { ThemePreview } from "./ThemePreview";

const preview = {
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: ["light", "dark"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  loaders: [mswLoader()],
  afterEach(context) {
    document.body.dataset.storybookPlayComplete = context.id;
  },
  decorators: [
    (Story, context) => {
      const [, updateGlobals] = useGlobals();
      const theme = context.globals.theme === "dark" ? "dark" : "light";
      return (
        <ThemePreview
          Story={Story}
          theme={theme}
          onThemeChange={() => updateGlobals({ theme: theme === "dark" ? "light" : "dark" })}
        />
      );
    },
  ],
  parameters: {
    a11y: { test: "error" },
    viewport: {
      options: {
        mobile: { name: "Mobile", styles: { width: "390px", height: "844px" } },
        desktop: { name: "Desktop", styles: { width: "1440px", height: "900px" } },
      },
    },
  },
};

export default preview;
