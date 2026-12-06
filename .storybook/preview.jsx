import "../src/styles/index.css";
import { mswLoader } from "msw-storybook-addon/csf3";
import { getChannel, useGlobals } from "storybook/preview-api";
import { ThemePreview } from "./ThemePreview";

getChannel().on("playFunctionThrewException", (error) => {
  document.body.dataset.storybookPlayStatus = "error";
  document.body.dataset.storybookPlayError = error.message.split("\n")[0];
});

getChannel().on("storyFinished", ({ storyId, status }) => {
  if (document.body.dataset.storybookPlayStatus !== "error") {
    document.body.dataset.storybookPlayStatus = status;
  }
  document.body.dataset.storybookPlayComplete = storyId;
});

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
