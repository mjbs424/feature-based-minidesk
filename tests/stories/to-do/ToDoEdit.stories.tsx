import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ToDoEdit } from "@/features/to-do/components/ToDoEdit";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";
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
  beforeEach: ({ msw }) => {
    api = installToDoStoryApi(msw);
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
    const body = await cancelLoadedEditor(canvasElement);
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Edit task" }));
    await expect(
      await body.findByRole("textbox", { name: "Title" }, { timeout: 10000 }),
    ).toHaveValue(storyTask.title);
  },
};
export const Save: Story = {
  play: async ({ canvasElement }) => {
    const body = await openLoadedEditor(canvasElement);
    await editTitle(body, "Updated task title");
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
    const { body, confirmation } = await openDeleteConfirmation(canvasElement);
    const sheet = canvasElement.ownerDocument.querySelector<HTMLElement>(
      "[data-slot=sheet-content]",
    );
    const backdrop = canvasElement.ownerDocument.querySelector<HTMLElement>(
      "[data-slot=alert-dialog-overlay]",
    );
    await expect(backdrop).toBeInTheDocument();
    await waitFor(() => expect(backdrop).toBeVisible());
    await waitFor(() =>
      expect(sheet!.getBoundingClientRect().right).toBeLessThanOrEqual(
        canvasElement.ownerDocument.defaultView!.innerWidth + 1,
      ),
    );
    const bounds = sheet!
      .querySelector<HTMLElement>("[data-slot=sheet-close]")!
      .getBoundingClientRect();
    await expect(
      canvasElement.ownerDocument.elementFromPoint(
        bounds.left + bounds.width / 2,
        bounds.top + bounds.height / 2,
      ),
    ).toBe(backdrop);
    await expect(getComputedStyle(backdrop!).backdropFilter).toContain("blur(");
    await userEvent.click(within(confirmation).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(body.getByText("Task deleted")).toBeVisible());
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
    await expect(api.requests.some((request) => request.method === "DELETE")).toBe(true);
  },
};

export const DeleteBackdropDoesNotDismiss: Story = {
  play: async ({ canvasElement }) => {
    const { confirmation } = await openDeleteConfirmation(canvasElement);
    const backdrop = canvasElement.ownerDocument.querySelector<HTMLElement>(
      "[data-slot=alert-dialog-overlay]",
    );
    await userEvent.click(backdrop!);
    await waitFor(() => expect(confirmation).toBeVisible());
    await expect(
      canvasElement.ownerDocument.querySelector("[data-slot=sheet-content]"),
    ).toBeInTheDocument();
    await expect(api.requests.some((request) => request.method === "DELETE")).toBe(false);
  },
};

export const PendingDeleteCannotDismiss: Story = {
  play: async ({ canvasElement }) => {
    let finish!: (response: Response) => void;
    api.respond(
      "DELETE",
      "/tasks/" + storyTask.id,
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    const { body, confirmation } = await openDeleteConfirmation(canvasElement);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Delete" }));
    await waitFor(() =>
      expect(within(confirmation).getByRole("button", { name: "Delete" })).toBeDisabled(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(confirmation).toBeVisible());
    const backdrop = canvasElement.ownerDocument.querySelector<HTMLElement>(
      "[data-slot=alert-dialog-overlay]",
    );
    await userEvent.click(backdrop!);
    await waitFor(() => expect(confirmation).toBeVisible());
    const previousDeletedToastCount = body.queryAllByText("Task deleted").length;
    finish(new Response(null, { status: 204 }));
    await waitFor(() => expect(confirmation).not.toBeInTheDocument());
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(body.getAllByText("Task deleted").length).toBeGreaterThan(previousDeletedToastCount),
    );
  },
};

export const PreserveDraftAfterCategoryAndConflict: Story = {
  play: async ({ canvasElement }) => {
    const body = await openLoadedEditor(canvasElement);
    const title = await editTitle(body, "Unsaved draft");
    const refreshed = { ...storyTask, title: "Changed on server", version: 2 };
    let finishRead!: (response: Response) => void;
    api.respond(
      "GET",
      "/tasks/" + storyTask.id,
      () =>
        new Promise<Response>((resolve) => {
          finishRead = resolve;
        }),
    );
    api.respond("POST", "/task-categories", () =>
      Response.json({ id: "new", label: "New", isDefault: false }),
    );
    await userEvent.click(body.getByRole("button", { name: "New category" }));
    const dialog = within(await body.findByRole("dialog", { name: "New category" }));
    await userEvent.type(dialog.getByRole("textbox", { name: "Name" }), "New");
    await userEvent.click(dialog.getByRole("button", { name: "Create category" }));
    await waitFor(() => expect(typeof finishRead).toBe("function"));
    await expect(title).toBeInTheDocument();
    await expect(title).toHaveValue("Unsaved draft");
    await expect(api.requests.some((request) => request.method === "PATCH")).toBe(false);
    finishRead(Response.json(refreshed));
    api.respond("GET", "/tasks/" + storyTask.id, () => Response.json(refreshed));
    api.respond("PATCH", "/tasks/" + storyTask.id, () =>
      Response.json({ error: { code: "CONFLICT", message: "Conflict" } }, { status: 409 }),
    );
    await waitFor(() => expect(body.getByRole("button", { name: "Save changes" })).toBeEnabled());
    await expect(body.getByRole("textbox", { name: "Title" })).toBe(title);
    await userEvent.click(body.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(body.getByText(/changed elsewhere/)).toBeVisible());
    await expect(body.getByRole("textbox", { name: "Title" })).toBe(title);
    await expect(body.getByRole("textbox", { name: "Title" })).toHaveValue("Unsaved draft");
    await expect(
      api.requests.find((request) => request.method === "PATCH")!.headers.get("If-Match"),
    ).toBe('"1"');
  },
};

export const PendingSaveCannotDismiss: Story = {
  play: async ({ canvasElement }) => {
    let finish!: (response: Response) => void;
    api.respond(
      "PATCH",
      "/tasks/" + storyTask.id,
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    const body = await submitEditor(canvasElement);
    await waitFor(() => expect(body.getByRole("button", { name: "Saving…" })).toBeDisabled());
    await userEvent.click(body.getByRole("button", { name: "Close" }));
    await userEvent.keyboard("{Escape}");
    await expect(body.getByRole("dialog", { name: "Edit task" })).toBeVisible();
    finish(Response.json({ ...storyTask, version: 2 }));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
  },
};

async function openEditor(canvasElement: HTMLElement) {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "Edit task" }));
  const body = within(canvasElement.ownerDocument.body);
  await waitFor(() => expect(body.getByRole("dialog", { name: "Edit task" })).toBeVisible());
  return body;
}

export const ReopenReadsLatestVersion: Story = {
  play: async ({ canvasElement }) => {
    const body = await cancelLoadedEditor(canvasElement);
    let finish!: (response: Response) => void;
    api.respond(
      "GET",
      "/tasks/" + storyTask.id,
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    await openEditor(canvasElement);
    await expect(await body.findByRole("status", { name: "Loading task details" })).toBeVisible();
    await expect(body.queryByRole("textbox", { name: "Title" })).not.toBeInTheDocument();
    finish(Response.json({ ...storyTask, title: "Latest server title", version: 2 }));
    await expect(await body.findByRole("textbox", { name: "Title" })).toHaveValue(
      "Latest server title",
    );
    api.respond("GET", "/tasks/" + storyTask.id, () => Response.json({ ...storyTask, version: 2 }));
    await userEvent.click(body.getByRole("button", { name: "Save changes" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
    );
    await expect(
      api.requests.find((request) => request.method === "PATCH")!.headers.get("If-Match"),
    ).toBe('"2"');
  },
};

async function openLoadedEditor(canvasElement: HTMLElement) {
  const body = await openEditor(canvasElement);
  await body.findByRole("textbox", { name: "Title" }, { timeout: 10000 });
  return body;
}

async function openDeleteConfirmation(canvasElement: HTMLElement) {
  const body = await openLoadedEditor(canvasElement);
  await userEvent.click(body.getByRole("button", { name: "Delete" }));
  const confirmation = await body.findByRole("alertdialog", { name: "Delete this task?" });
  return { body, confirmation };
}

async function submitEditor(canvasElement: HTMLElement) {
  const body = await openLoadedEditor(canvasElement);
  await userEvent.click(body.getByRole("button", { name: "Save changes" }));
  return body;
}

async function editTitle(body: ReturnType<typeof within>, value: string) {
  const title = body.getByRole("textbox", { name: "Title" });
  await userEvent.clear(title);
  await userEvent.type(title, value);
  return title;
}

async function cancelLoadedEditor(canvasElement: HTMLElement) {
  const body = await openLoadedEditor(canvasElement);
  await userEvent.click(body.getByRole("button", { name: "Cancel" }));
  await waitFor(() =>
    expect(body.queryByRole("dialog", { name: "Edit task" })).not.toBeInTheDocument(),
  );
  return body;
}
