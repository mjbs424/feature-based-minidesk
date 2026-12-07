import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ToDoPage } from "@/features/to-do/ToDoPage";
import type { Task, TaskInput, TaskPatch } from "@/shared/api/generated/types.gen";
import { storyTask } from "../../fixtures/to-do/to-do-story-fixtures";
import { ToDoStoryProviders } from "./ToDoStoryProviders";
import { installToDoStoryApi } from "./to-do-story-api";

const upcomingTask = {
  ...storyTask,
  id: "upcoming-story-task",
  title: "Plan next week",
  dueDate: "2099-12-31",
};

function matchesView(task: Task, view: string | null, today: string) {
  if (view === "all") return true;
  if (view === "completed") return task.isCompleted;
  if (task.isCompleted) return false;
  if (view === "today") return !!task.dueDate && task.dueDate <= today;
  if (view === "upcoming") return !!task.dueDate && task.dueDate > today;
  return false;
}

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
    const today = new Date().toISOString().slice(0, 10);
    const tasks = new Map<string, Task>([
      [storyTask.id, structuredClone(storyTask)],
      [upcomingTask.id, structuredClone(upcomingTask)],
    ]);
    const registerTask = (id: string) => {
      api.respond("GET", `/tasks/${id}`, () => {
        const task = tasks.get(id);
        return task ? Response.json(task) : new Response(null, { status: 404 });
      });
      api.respond("PATCH", `/tasks/${id}`, async (request) => {
        const current = tasks.get(id);
        if (!current) return new Response(null, { status: 404 });
        const patch = (await request.json()) as TaskPatch;
        const isCompleted = patch.isCompleted ?? current.isCompleted;
        const updated = {
          ...current,
          ...patch,
          completedAt:
            isCompleted === current.isCompleted
              ? current.completedAt
              : isCompleted
                ? new Date().toISOString()
                : null,
          isFocusPriority: isCompleted ? false : (patch.isFocusPriority ?? current.isFocusPriority),
          updatedAt: new Date().toISOString(),
          version: current.version + 1,
        };
        tasks.set(id, updated);
        return Response.json(updated);
      });
      api.respond("DELETE", `/tasks/${id}`, () => {
        tasks.delete(id);
        return new Response(null, { status: 204 });
      });
    };
    for (const id of tasks.keys()) registerTask(id);
    api.respond("POST", "/tasks", async (request) => {
      const input = (await request.json()) as TaskInput;
      const created: Task = {
        ...storyTask,
        notes: null,
        categoryId: "other",
        dueDate: null,
        startTime: null,
        endTime: null,
        isFocusPriority: false,
        ...input,
        id: crypto.randomUUID(),
        isCompleted: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1,
      };
      tasks.set(created.id, created);
      registerTask(created.id);
      return Response.json(created, { status: 201 });
    });
    api.respond("GET", "/tasks/summary", () => {
      const all = [...tasks.values()];
      return Response.json({
        today: all.filter((task) => matchesView(task, "today", today)).length,
        upcoming: all.filter((task) => matchesView(task, "upcoming", today)).length,
        completed: all.filter((task) => task.isCompleted).length,
        total: all.length,
      });
    });
    api.respond("GET", "/tasks", (request) => {
      const params = new URL(request.url).searchParams;
      const view = params.get("view") ?? "today";
      const query = params.get("q")?.toLowerCase();
      const categoryId = params.get("categoryId");
      const items = [...tasks.values()].filter(
        (task) =>
          matchesView(task, view, today) &&
          (!query || `${task.title} ${task.notes ?? ""}`.toLowerCase().includes(query)) &&
          (!categoryId || task.categoryId === categoryId),
      );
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
    await expect(
      await within(canvasElement).findByRole("heading", { name: "My tasks" }),
    ).toBeVisible();
    await expect(await within(canvasElement).findByText("Review project plan")).toBeVisible();
    await expect(await within(canvasElement).findByText("Plan next week")).toBeVisible();
  },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByText("Review project plan")).toBeVisible();
  },
};
