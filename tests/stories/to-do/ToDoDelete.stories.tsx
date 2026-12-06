import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ToDoDelete } from "@/features/to-do/components/ToDoDelete";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi } from "./to-do-story-api";

const deleted = fn();
const meta = {
  title: "To-do/Delete task",
  component: ToDoDelete,
  args: { task: storyTask, onDeleted: deleted },
  decorators: [
    (Story) => (
      <ToDoStoryProviders>
        <Story />
      </ToDoStoryProviders>
    ),
  ],
  beforeEach: ({ msw }) => {
    installToDoStoryApi(msw);
    deleted.mockClear();
  },
  parameters: {
    docs: {
      description: {
        component:
          "Task deletion requires confirmation and keeps the action visible when the request fails.",
      },
    },
  },
} satisfies Meta<typeof ToDoDelete>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Confirmation: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole("button", { name: "Delete" }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole("alertdialog", {
      name: "Delete this task?",
    });
    await waitFor(() => expect(dialog).toBeVisible());
  },
};
