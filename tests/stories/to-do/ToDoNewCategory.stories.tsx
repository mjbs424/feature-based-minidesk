import { FormProvider, useForm } from "react-hook-form";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import type { TaskDraft } from "@/features/to-do/schemas/to-do.schema";
import { ToDoNewCategory } from "@/features/to-do/components/ToDoNewCategory";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi } from "./to-do-story-api";

function Preview() {
  const form = useForm<TaskDraft>();
  return (
    <ToDoStoryProviders>
      <FormProvider {...form}>
        <ToDoNewCategory />
      </FormProvider>
    </ToDoStoryProviders>
  );
}

const meta = {
  title: "To-do/New category",
  component: Preview,
  beforeEach: ({ msw }) => {
    installToDoStoryApi(msw);
  },
  parameters: {
    docs: {
      description: {
        component:
          "Nested category creation from the task form; submitting it must not submit the parent task.",
      },
    },
  },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;

async function openCategoryDialog(canvasElement: HTMLElement) {
  await userEvent.click(within(canvasElement).getByRole("button", { name: "New category" }));
  return within(canvasElement.ownerDocument.body).findByRole("dialog", { name: "New category" });
}

export const Open: Story = {
  play: async ({ canvasElement }) => {
    const dialog = await openCategoryDialog(canvasElement);
    await waitFor(() => expect(dialog).toBeVisible());
  },
};

export const Created: Story = {
  play: async ({ canvasElement }) => {
    const dialog = await openCategoryDialog(canvasElement);
    await userEvent.type(within(dialog).getByRole("textbox", { name: "Name" }), "Planning");
    await userEvent.click(within(dialog).getByRole("button", { name: "Create category" }));
    await waitFor(() => expect(dialog).not.toBeVisible());
    await expect(
      within(canvasElement.ownerDocument.body).getByText("Category created"),
    ).toBeVisible();
  },
};
