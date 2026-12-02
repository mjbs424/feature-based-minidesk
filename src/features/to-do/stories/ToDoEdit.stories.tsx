import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ToDoEdit } from "../components/ToDoEdit";
import { storyTask } from "./fixtures/to-do-story-fixtures";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";

let api: ToDoStoryApi;
const meta = {
  title: "To-do/Edit task",
  component: ToDoEdit,
  tags: ["to-do-coverage"],
  args: { taskId: storyTask.id, onBeforeOpen: fn() },
  decorators: [
    (Story) => (
      <ToDoStoryProviders>
        <Story />
      </ToDoStoryProviders>
    ),
  ],
  beforeEach: () => {
    api = installToDoStoryApi();
    return api.restore;
  },
} satisfies Meta<typeof ToDoEdit>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Loaded: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(api.requests).toHaveLength(0);
    const body = await openEditor(canvasElement);
    await expect(
      await body.findByRole("textbox", { name: "Title" }, { timeout: 10000 }),
    ).toHaveValue(storyTask.title);
    await expect(body.getByRole("textbox", { name: "Notes" })).toHaveValue(storyTask.notes);
    await waitFor(() => expect(body.getByRole("button", { name: "Save changes" })).toBeEnabled());
    await expect(args.onBeforeOpen).toHaveBeenCalledOnce();
  },
};
export const LoadingDetails: Story = {
  beforeEach: () => {
    api.respond("GET", "/tasks/" + storyTask.id, () => new Promise<Response>(() => undefined));
  },
  play: async ({ canvasElement }) => {
    const body = await openEditor(canvasElement);
    await waitFor(() => expect(body.getByRole("dialog", { name: "Edit task" })).toBeVisible());
    await waitFor(() =>
      expect(body.getByRole("status", { name: "Loading task details" })).toBeVisible(),
    );
    await expect(body.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  },
};
export const RetryDetails: Story = {
  beforeEach: () => {
    api.respondInOrder(
      "GET",
      "/tasks/" + storyTask.id,
      () => storyApiError(),
      () => Response.json(storyTask),
    );
  },
  play: async ({ canvasElement }) => {
    const body = await openEditor(canvasElement);
    await userEvent.click(await body.findByRole("button", { name: "Retry" }));
    await expect(
      await body.findByRole("textbox", { name: "Title" }, { timeout: 10000 }),
    ).toHaveValue(storyTask.title);
  },
};
export const CancelAndReopen: Story = {
  args: { onBeforeOpen: undefined },
  play: async ({ canvasElement }) => {
    const body = await openLoadedEditor(canvasElement);
    await userEvent.click(body.getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Edit task" }));
    await expect(
      await body.findByRole("textbox", { name: "Title" }, { timeout: 10000 }),
    ).toHaveValue(storyTask.title);
  },
};
export const Save: Story = {
  play: async ({ canvasElement }) => {
    const body = await openLoadedEditor(canvasElement);
    const title = body.getByRole("textbox", { name: "Title" });
    await userEvent.clear(title);
    await userEvent.type(title, "Updated task title");
    await userEvent.click(body.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(body.getByText("Task updated")).toBeVisible());
    const request = api.requests.find((item) => item.method === "PATCH")!;
    await expect(request.headers.get("If-Match")).toBe('"1"');
    await expect(await request.json()).toMatchObject({
      title: "Updated task title",
      categoryId: "work",
    });
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
  },
};
export const SaveFailure: Story = {
  beforeEach: () => {
    api.respond("PATCH", "/tasks/" + storyTask.id, () => storyApiError());
  },
  play: async ({ canvasElement }) => {
    const body = await submitEditor(canvasElement);
    await waitFor(() => expect(body.getByText(/temporarily unavailable/i)).toBeVisible());
    await expect(body.getByRole("dialog", { name: "Edit task" })).toBeVisible();
    await waitFor(() => expect(body.getByRole("button", { name: "Save changes" })).toBeEnabled());
  },
};
export const FieldFailure: Story = {
  beforeEach: () => {
    api.respond("PATCH", "/tasks/" + storyTask.id, () =>
      Response.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Review the marked fields.",
            fields: { title: "Choose another title." },
          },
        },
        { status: 422 },
      ),
    );
  },
  play: async ({ canvasElement }) => {
    const body = await submitEditor(canvasElement);
    await expect(await body.findByText("Choose another title.")).toBeVisible();
    await expect(body.getByRole("textbox", { name: "Title" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};
export const Delete: Story = {
  play: async ({ canvasElement }) => {
    const body = await openLoadedEditor(canvasElement);
    await userEvent.click(body.getByRole("button", { name: "Delete" }));
    const confirmation = await body.findByRole("alertdialog", { name: "Delete this task?" });
    await userEvent.click(within(confirmation).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(body.getByText("Task deleted")).toBeVisible());
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
    await expect(api.requests.some((request) => request.method === "DELETE")).toBe(true);
  },
};

async function openEditor(canvasElement: HTMLElement) {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Edit task" }));
  const body = within(canvasElement.ownerDocument.body);
  await waitFor(() => expect(body.getByRole("dialog", { name: "Edit task" })).toBeVisible());
  return body;
}

async function openLoadedEditor(canvasElement: HTMLElement) {
  const body = await openEditor(canvasElement);
  await body.findByRole("textbox", { name: "Title" }, { timeout: 10000 });
  return body;
}

async function submitEditor(canvasElement: HTMLElement) {
  const body = await openLoadedEditor(canvasElement);
  await userEvent.click(body.getByRole("button", { name: "Save changes" }));
  return body;
}
