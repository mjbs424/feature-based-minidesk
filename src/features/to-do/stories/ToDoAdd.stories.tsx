import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/shared/ui/button";
import { ToDoAdd } from "../components/ToDoAdd";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi, type ToDoStoryApi } from "./to-do-story-api";
import { storyTask } from "./fixtures/to-do-story-fixtures";

let api: ToDoStoryApi;
const meta = {
  title: "To-do/Add task",
  component: ToDoAdd,
  tags: ["to-do-coverage"],
  args: { trigger: (open) => <Button onClick={open}>Add task</Button> },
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
} satisfies Meta<typeof ToDoAdd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PendingCreateCannotDismiss: Story = {
  play: async ({ canvasElement }) => {
    let finish!: (response: Response) => void;
    api.respond(
      "POST",
      "/tasks",
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Add task" }));
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(await body.findByRole("dialog", { name: "Add task" }));
    await userEvent.type(await dialog.findByRole("textbox", { name: "Title" }), "New task");
    await waitFor(() =>
      expect(dialog.getByRole("combobox", { name: "Category" })).toHaveTextContent("Other"),
    );
    await userEvent.click(dialog.getByRole("button", { name: "Add task" }));
    await waitFor(() => expect(dialog.getByRole("button", { name: "Adding…" })).toBeDisabled());
    await userEvent.click(dialog.getByRole("button", { name: "Close" }));
    await userEvent.keyboard("{Escape}");
    await expect(body.getByRole("dialog", { name: "Add task" })).toBeVisible();
    finish(Response.json(storyTask));
    await waitFor(() =>
      expect(body.queryByRole("dialog", { name: "Add task" })).not.toBeInTheDocument(),
    );
  },
};
