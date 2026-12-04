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
export const Open: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "New category" }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog", {
      name: "New category",
    });
    await waitFor(() => expect(dialog).toBeVisible());
  },
};
