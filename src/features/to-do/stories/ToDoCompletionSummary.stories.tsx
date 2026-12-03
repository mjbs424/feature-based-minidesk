import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoCompletionSummary } from "../components/ToDoCompletionSummary";
import { ToDoApiPreview } from "./ToDoApiPreview";
import { client } from "@/shared/api/api-client";

function ToDoCompletionSummaryPreview({
  state = "loaded",
}: {
  state?: "loaded" | "loading" | "error";
}) {
  return (
    <ToDoApiPreview state={state} data={{ today: 2, upcoming: 3, completed: 3, total: 8 }}>
      <ToDoCompletionSummary />
    </ToDoApiPreview>
  );
}

const meta = {
  title: "To-do/ToDoCompletionSummary",
  component: ToDoCompletionSummaryPreview,
  parameters: { layout: "centered" },
  beforeEach: () => {
    const previous = client.getConfig();
    const previousFetch = previous.fetch;
    return () => {
      client.setConfig({ ...previous, fetch: previousFetch });
    };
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

export const Loading: Story = { args: { state: "loading" } };
export const Error: Story = { args: { state: "error" } };
