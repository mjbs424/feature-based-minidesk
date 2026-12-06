import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ToDoCompletionSummary } from "@/features/to-do/components/ToDoCompletionSummary";
import { ToDoApiPreview } from "./ToDoApiPreview";
import { installToDoStoryApi, storyApiError } from "./to-do-story-api";
import { desktopLightGlobals, mobileDarkGlobals } from "../story-globals";

let respond: (state: "loading" | "error") => void;

function ToDoCompletionSummaryPreview() {
  return (
    <ToDoApiPreview>
      <ToDoCompletionSummary />
    </ToDoApiPreview>
  );
}

const meta = {
  title: "To-do/ToDoCompletionSummary",
  component: ToDoCompletionSummaryPreview,
  parameters: { layout: "centered" },
  beforeEach: ({ msw }) => {
    const api = installToDoStoryApi(msw);
    respond = (state) =>
      api.respond("GET", "/tasks/summary", () =>
        state === "loading" ? new Promise<Response>(() => undefined) : storyApiError(),
      );
  },
} satisfies Meta<typeof ToDoCompletionSummaryPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: desktopLightGlobals,
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText("3 of 8")).toBeVisible();
  },
};

export const MobileDark: Story = {
  globals: mobileDarkGlobals,
  play: DesktopLight.play,
};

export const Loading: Story = { beforeEach: () => respond("loading") };
export const Error: Story = { beforeEach: () => respond("error") };
