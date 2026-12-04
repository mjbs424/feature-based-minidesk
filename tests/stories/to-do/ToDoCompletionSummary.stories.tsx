import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoCompletionSummary } from "@/features/to-do/components/ToDoCompletionSummary";
import { ToDoApiPreview } from "./ToDoApiPreview";
import { installToDoStoryApi, storyApiError } from "./to-do-story-api";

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
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const Loading: Story = { beforeEach: () => respond("loading") };
export const Error: Story = { beforeEach: () => respond("error") };
