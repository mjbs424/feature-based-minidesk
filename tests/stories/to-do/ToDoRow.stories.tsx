import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { toast } from "sonner";
import { ItemGroup } from "@/shared/ui/item";
import { ToDoRow } from "@/features/to-do/components/ToDoRow";
import { storyCategories, storyTask } from "../../fixtures/to-do/to-do-story-fixtures";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";

const activeStoryTask = { ...storyTask, dueDate: "2099-12-31" };
let api: ToDoStoryApi;
const meta = {
  title: "To-do/Task row",
  component: ToDoRow,
  tags: ["to-do-coverage"],
  args: { task: activeStoryTask, category: storyCategories[1] },
  beforeEach: ({ args, msw }) => {
    api = installToDoStoryApi(msw);
    api.setTask(args.task);
  },
  decorators: [
    (Story) => (
      <ToDoStoryProviders>
        <ItemGroup className="max-w-xl rounded-lg border border-border bg-card px-4">
          <Story />
        </ItemGroup>
      </ToDoStoryProviders>
    ),
  ],
} satisfies Meta<typeof ToDoRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Work")).toBeVisible();
    await expect(canvas.getByText(/09:00–10:00 UTC/)).toBeVisible();
    await expect(canvas.queryByText("Overdue")).not.toBeInTheDocument();
  },
};
export const Completed: Story = {
  args: { task: { ...activeStoryTask, isCompleted: true, completedAt: "2026-11-29T10:00:00Z" } },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("button", {
        name: "Mark " + storyTask.title + " incomplete",
      }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Actions for " + storyTask.title }),
    );
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole("button", {
        name: "Remove priority",
      }),
    ).toBeDisabled();
  },
};
export const Overdue: Story = {
  args: { task: { ...activeStoryTask, dueDate: "2000-01-01" } },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText("Overdue")).toBeVisible();
  },
};
export const WithoutSchedule: Story = {
  args: {
    task: {
      ...activeStoryTask,
      dueDate: null,
      startTime: null,
      endTime: null,
      isFocusPriority: false,
    },
    category: undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("button", { name: "Complete " + storyTask.title });
    await expect(canvas.queryByText("Work")).not.toBeInTheDocument();
    await expect(canvas.queryByText(/UTC/)).not.toBeInTheDocument();
    await expect(canvas.queryByText("Focus priority")).not.toBeInTheDocument();
  },
};
export const DateOnly: Story = {
  args: { task: { ...activeStoryTask, startTime: null, endTime: null } },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText("Dec 31, 2099")).toBeVisible();
  },
};
export const CompleteTask: Story = {
  play: async ({ canvasElement }) => {
    const button = await clickComplete(canvasElement);
    await waitFor(() =>
      expect(api.requests.some((request) => request.method === "PATCH")).toBe(true),
    );
    const request = api.requests.find((request) => request.method === "PATCH")!;
    await expect(await request.json()).toEqual({ isCompleted: true });
    await expect(request.headers.get("If-Match")).toBe('"1"');
    await waitFor(() => expect(button).toBeEnabled());
  },
};
export const RemovePriority: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("button", { name: "Actions for " + storyTask.title }),
    );
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("button", {
        name: "Remove priority",
      }),
    );
    await waitFor(() =>
      expect(api.requests.some((request) => request.method === "PATCH")).toBe(true),
    );
    await expect(await api.requests.find((request) => request.method === "PATCH")!.json()).toEqual({
      isFocusPriority: false,
    });
  },
};
export const UpdateFailure: Story = {
  beforeEach: () => {
    api.respond("PATCH", "/tasks/" + storyTask.id, () => storyApiError());
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    toast.dismiss();
    await waitFor(() =>
      expect(body.queryByText(/temporarily unavailable/i)).not.toBeInTheDocument(),
    );
    const button = await clickComplete(canvasElement);
    await waitFor(() => expect(body.getByText(/temporarily unavailable/i)).toBeVisible());
    await waitFor(() => expect(button).toBeEnabled());
  },
};
export const MobileDark: Story = {
  ...Active,
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

async function clickComplete(canvasElement: HTMLElement) {
  const button = await within(canvasElement).findByRole("button", {
    name: "Complete " + storyTask.title,
  });
  await userEvent.click(button);
  return button;
}
