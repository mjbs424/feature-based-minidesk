import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { ToDoAdd } from "@/features/to-do/components/ToDoAdd";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";

let api: ToDoStoryApi;
const meta = {
  title: "To-do/Add task",
  component: ToDoAdd,
  tags: ["to-do-coverage"],
  parameters: {
    docs: {
      description: {
        component:
          "Opens the task creation sheet. The trigger is a render function, so use the story states and Interactions panel to inspect opening, validation, submission, failures, and pending behavior.",
      },
    },
  },
  argTypes: {
    trigger: { control: false, description: "Render the button that opens the creation sheet." },
  },
  args: { trigger: (open) => <Button onClick={open}>Add task</Button> },
  decorators: [
    (Story, context) => (
      <ToDoStoryProviders toastDuration={context.parameters.toastDuration}>
        <Story />
      </ToDoStoryProviders>
    ),
  ],
  beforeEach: ({ msw }) => {
    api = installToDoStoryApi(msw);
  },
} satisfies Meta<typeof ToDoAdd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole("button", { name: "Add task" }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog", {
      name: "Add task",
    });
    await expect(
      await within(dialog).findByRole("textbox", { name: "Title" }, { timeout: 10_000 }),
    ).toBeVisible();
  },
};

async function openAdd(canvasElement: HTMLElement) {
  await userEvent.click(await within(canvasElement).findByRole("button", { name: "Add task" }));
  const body = within(canvasElement.ownerDocument.body);
  const dialog = within(await body.findByRole("dialog", { name: "Add task" }, { timeout: 10_000 }));
  await dialog.findByRole("textbox", { name: "Title" }, { timeout: 10_000 });
  await waitFor(
    () => expect(dialog.getByRole("combobox", { name: "Category" })).toHaveTextContent("Other"),
    { timeout: 10_000 },
  );
  return { body, dialog };
}

async function submitTakenTitle(canvasElement: HTMLElement) {
  const { body, dialog } = await openAdd(canvasElement);
  await userEvent.type(dialog.getByRole("textbox", { name: "Title" }), "Taken title");
  await userEvent.click(dialog.getByRole("button", { name: "Add task" }));
  await expect(await dialog.findByText("Choose another title.")).toBeVisible();
  return { body, dialog };
}

export const CancelAndReopen: Story = {
  play: async ({ canvasElement }) => {
    const { body, dialog } = await openAdd(canvasElement);
    await userEvent.type(dialog.getByRole("textbox", { name: "Title" }), "Discard this draft");
    await userEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Add task" })).not.toBeInTheDocument(),
    );
    await expect(api.requests.filter((request) => request.method === "POST")).toHaveLength(0);
    const reopened = await openAdd(canvasElement);
    await expect(reopened.dialog.getByRole("textbox", { name: "Title" })).toHaveValue("");
  },
};

export const CloseWithEscape: Story = {
  play: async ({ canvasElement }) => {
    const { body } = await openAdd(canvasElement);
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Add task" })).not.toBeInTheDocument(),
    );
  },
};

export const EmptyTitleValidation: Story = {
  play: async ({ canvasElement }) => {
    const { dialog } = await openAdd(canvasElement);
    await userEvent.click(dialog.getByRole("button", { name: "Add task" }));
    await expect(await dialog.findByText("Enter a title.")).toBeVisible();
    await expect(api.requests.filter((request) => request.method === "POST")).toHaveLength(0);
  },
};

export const Created: Story = {
  play: async ({ canvasElement }) => {
    toast.dismiss();
    await waitFor(() =>
      expect(within(canvasElement.ownerDocument.body).queryAllByText("Task created")).toHaveLength(
        0,
      ),
    );
    const { body, dialog } = await openAdd(canvasElement);
    await userEvent.type(
      dialog.getByRole("textbox", { name: "Title" }),
      "Review release checklist",
    );
    await userEvent.click(dialog.getByRole("button", { name: "Add task" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Add task" })).not.toBeInTheDocument(),
    );
    const request = api.requests.find(
      (item) => item.method === "POST" && new URL(item.url).pathname.endsWith("/tasks"),
    );
    await expect(request).toBeDefined();
    await expect(await request!.json()).toEqual({
      title: "Review release checklist",
      notes: null,
      categoryId: "other",
      dueDate: null,
      startTime: null,
      endTime: null,
    });
    await expect(body.getByText("Task created")).toBeVisible();
  },
};

export const ServerFieldError: Story = {
  beforeEach: () => {
    api.respond("POST", "/tasks", () =>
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
    const { body, dialog } = await submitTakenTitle(canvasElement);
    await expect(body.getByRole("dialog", { name: "Add task" })).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Title" })).toHaveValue("Taken title");
  },
};

export const ServerErrorClearsOnReopen: Story = {
  beforeEach: ServerFieldError.beforeEach,
  play: async ({ canvasElement }) => {
    const { body, dialog } = await submitTakenTitle(canvasElement);
    await userEvent.click(dialog.getByRole("button", { name: "Close" }));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Add task" })).not.toBeInTheDocument(),
    );
    const reopened = await openAdd(canvasElement);
    await expect(reopened.dialog.queryByText("Choose another title.")).not.toBeInTheDocument();
  },
};

export const ServiceUnavailable: Story = {
  parameters: { toastDuration: Infinity },
  beforeEach: () => {
    api.respond("POST", "/tasks", () => storyApiError());
  },
  play: async ({ canvasElement }) => {
    toast.dismiss();
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).queryByText(/temporarily unavailable/i),
      ).not.toBeInTheDocument(),
    );
    const { body, dialog } = await openAdd(canvasElement);
    await userEvent.type(await dialog.findByRole("textbox", { name: "Title" }), "Keep my draft");
    await userEvent.click(dialog.getByRole("button", { name: "Add task" }));
    await waitFor(() => expect(body.getByText(/temporarily unavailable/i)).toBeVisible());
    await expect(body.getByRole("dialog", { name: "Add task" })).toBeVisible();
    await expect(dialog.getByRole("textbox", { name: "Title" })).toHaveValue("Keep my draft");
    await expect(dialog.queryByRole("alert")).not.toBeInTheDocument();
  },
};

export const PendingCreateCannotDismiss: Story = {
  play: async ({ canvasElement }) => {
    let finish!: (response: Response) => void;
    const deferredResponse = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    api.respond("POST", "/tasks", () => deferredResponse);
    const { body, dialog } = await openAdd(canvasElement);
    try {
      await userEvent.type(await dialog.findByRole("textbox", { name: "Title" }), "New task");
      await userEvent.click(dialog.getByRole("button", { name: "Add task" }));
      await waitFor(() => expect(dialog.getByRole("button", { name: "Adding…" })).toBeDisabled());
      await userEvent.click(dialog.getByRole("button", { name: "Close" }));
      await userEvent.keyboard("{Escape}");
      await expect(body.getByRole("dialog", { name: "Add task" })).toBeVisible();
    } finally {
      finish(Response.json(storyTask));
    }
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Add task" })).not.toBeInTheDocument(),
    );
  },
};
