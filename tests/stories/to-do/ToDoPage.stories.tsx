import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ToDoPage } from "@/features/to-do/ToDoPage";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi } from "./to-do-story-api";

const upcomingTask = {
  ...storyTask,
  id: "upcoming-story-task",
  title: "Plan next week",
  dueDate: "2099-12-31",
};

const meta = {
  title: "To-do/Page",
  component: ToDoPage,
  decorators: [
    (Story) => (
      <ToDoStoryProviders>
        <Story />
      </ToDoStoryProviders>
    ),
  ],
  beforeEach: ({ msw }) => {
    const api = installToDoStoryApi(msw);
    api.respond("GET", "/tasks/summary", () =>
      Response.json({ today: 1, upcoming: 1, completed: 0, total: 2 }),
    );
    api.respond("GET", `/tasks/${upcomingTask.id}`, () => Response.json(upcomingTask));
    api.respond("GET", "/tasks", (request) => {
      const view = new URL(request.url).searchParams.get("view");
      const items =
        view === "today"
          ? [api.getTask()]
          : view === "upcoming"
            ? [upcomingTask]
            : view === "all"
              ? [api.getTask(), upcomingTask]
              : [];
      return Response.json({ items, nextCursor: null });
    });
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "Current To-do route composition with its summary, filters and task sections.",
      },
    },
  },
} satisfies Meta<typeof ToDoPage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { name: "My tasks" })).toBeVisible();
    await expect(await within(canvasElement).findByText("Review project plan")).toBeVisible();
    await expect(await within(canvasElement).findByText("Plan next week")).toBeVisible();
  },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
