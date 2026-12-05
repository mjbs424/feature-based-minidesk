import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import type { TaskDraft } from "@/features/to-do/schemas/to-do.schema";
import { ToDoCategoryField } from "@/features/to-do/components/ToDoCategoryField";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { storyCategories } from "../../fixtures/to-do/to-do-story-fixtures";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";
import { retryStoryRequest } from "./to-do-story-interactions";

let api: ToDoStoryApi;
const submitTask = fn();
function ToDoCategoryFieldPreview({
  categoryId = "",
  serverError,
}: {
  categoryId?: string;
  serverError?: string;
}) {
  const form = useForm<TaskDraft>({ defaultValues: { categoryId } });
  const selected = useWatch({ control: form.control, name: "categoryId" });
  return (
    <ToDoStoryProviders>
      <FormProvider {...form}>
        <form
          className="w-80"
          onSubmit={(event) => {
            event.preventDefault();
            submitTask();
          }}
        >
          <ToDoCategoryField serverError={serverError} />
          <output aria-label="Selected category">{selected}</output>
        </form>
      </FormProvider>
    </ToDoStoryProviders>
  );
}

const meta = {
  title: "To-do/Category field",
  component: ToDoCategoryFieldPreview,
  tags: ["to-do-coverage"],
  args: {},
  beforeEach: ({ msw }) => {
    api = installToDoStoryApi(msw);
    submitTask.mockClear();
  },
} satisfies Meta<typeof ToDoCategoryFieldPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Defaults: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("combobox", { name: "Category" })).toHaveTextContent(
      "Other",
    );
    await waitFor(() =>
      expect(canvas.getByLabelText("Selected category")).toHaveTextContent("other"),
    );
  },
};
export const Existing: Story = {
  args: { categoryId: "work" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("combobox", { name: "Category" })).toHaveTextContent(
      "Work",
    );
    await expect(canvas.getByLabelText("Selected category")).toHaveTextContent("work");
  },
};
export const Change: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole("combobox", { name: "Category" });
    await waitFor(() => expect(trigger).toHaveTextContent("Other"));
    await userEvent.click(trigger);
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("option", { name: "Work" }),
    );
    await expect(trigger).toHaveTextContent("Work");
    await expect(canvas.getByLabelText("Selected category")).toHaveTextContent("work");
    await waitFor(
      () =>
        expect(
          within(canvasElement.ownerDocument.body).queryByRole("listbox"),
        ).not.toBeInTheDocument(),
      { timeout: 5000 },
    );
  },
};
export const Loading: Story = {
  beforeEach: () => {
    api.respond("GET", "/task-categories", () => new Promise<Response>(() => undefined));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("status", { name: "Loading categories" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "New category" })).toBeDisabled();
  },
};
export const Retry: Story = {
  beforeEach: () => {
    api.respondInOrder(
      "GET",
      "/task-categories",
      () => storyApiError(),
      () => Response.json({ items: storyCategories }),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = await retryStoryRequest(canvasElement);
    await expect(await canvas.findByRole("combobox", { name: "Category" })).toHaveTextContent(
      "Other",
    );
  },
};
export const NoCategories: Story = {
  beforeEach: () => {
    api.respond("GET", "/task-categories", () => Response.json({ items: [] }));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("combobox", { name: "Category" })).toHaveTextContent(
      "Choose a category",
    );
    await expect(canvas.getByLabelText("Selected category")).toBeEmptyDOMElement();
  },
};
export const FieldError: Story = {
  args: { categoryId: "work", serverError: "Choose an available category." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole("combobox", { name: "Category" });
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAccessibleDescription("Choose an available category.");
  },
};

export const CategorySubmitIsIsolated: Story = {
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const newCategoryButton = await within(canvasElement).findByRole("button", {
      name: "New category",
    });
    await waitFor(() => expect(newCategoryButton).toBeEnabled());
    await userEvent.click(newCategoryButton);
    const dialog = within(await body.findByRole("dialog", { name: "New category" }));
    await userEvent.click(dialog.getByRole("button", { name: "Create category" }));
    await expect(dialog.getByText("Enter a category name.")).toBeVisible();
    await expect(submitTask).not.toHaveBeenCalled();
    let finish!: (response: Response) => void;
    api.respond(
      "POST",
      "/task-categories",
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    const name = dialog.getByRole("textbox", { name: "Name" });
    await userEvent.type(name, "New category");
    await userEvent.click(dialog.getByRole("button", { name: "Create category" }));
    await waitFor(() => expect(dialog.getByRole("button", { name: "Creating…" })).toBeDisabled());
    await userEvent.type(name, " edited");
    await expect(dialog.getByRole("button", { name: "Creating…" })).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await expect(submitTask).not.toHaveBeenCalled();
    finish(Response.json({ id: "new", label: "New category", isDefault: false }));
    await waitFor(
      () => expect(body.queryByRole("dialog", { name: "New category" })).not.toBeInTheDocument(),
      { timeout: 5000 },
    );
    await expect(within(canvasElement).getByLabelText("Selected category")).toHaveTextContent(
      "new",
    );
    await expect(api.requests.filter((request) => request.method === "POST")).toHaveLength(1);
    await expect(submitTask).not.toHaveBeenCalled();
  },
};
