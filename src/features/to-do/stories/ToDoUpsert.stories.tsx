import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { taskQueryKey } from "../services/to-do.hooks";
import type { Task } from "@/shared/api/generated/types.gen";
import { ApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import { storyCategories, storyTask } from "./fixtures/to-do-story-fixtures";
import { ToDoUpsert } from "../components/ToDoUpsert";
import type { TaskDraft } from "../schemas/to-do.schema";

const storyTaskDraft: TaskDraft = {
  title: storyTask.title,
  notes: storyTask.notes ?? "",
  categoryId: storyTask.categoryId,
  dueDate: storyTask.dueDate ?? "",
  startTime: storyTask.startTime ?? "",
  endTime: storyTask.endTime ?? "",
};

function ToDoUpsertPreview({ task, error }: { task?: Task; error?: ApiError }) {
  const formId = "task-upsert-story-form";
  const [queryClient] = useState(() => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData([...taskQueryKey, "categories"], { items: storyCategories });
    return client;
  });
  return (
    <QueryClientProvider client={queryClient}>
      <div
        style={{ height: "min(48rem,90dvh)" }}
        className="mx-auto flex max-w-xl flex-col rounded-xl border border-border bg-popover text-popover-foreground"
      >
        <header className="px-6 pt-6">
          <h2 className="text-2xl font-bold">{task ? "Edit task" : "Add task"}</h2>
        </header>
        <ToDoUpsert
          formId={formId}
          defaultValues={task ? storyTaskDraft : undefined}
          error={error}
          onSubmit={() => undefined}
          onReady={() => undefined}
        />
        <footer className="border-t border-border p-4 text-right">
          <Button type="submit" form={formId}>
            {task ? "Save changes" : "Add task"}
          </Button>
        </footer>
      </div>
    </QueryClientProvider>
  );
}

const meta = {
  title: "To-do/Task upsert form",
  component: ToDoUpsertPreview,
  args: {},
  parameters: { layout: "centered" },
} satisfies Meta<typeof ToDoUpsertPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Add: Story = {};
export const Edit: Story = { args: { task: storyTask } };
export const ServerError: Story = {
  args: {
    error: new ApiError("VALIDATION_ERROR", "Review the marked fields.", 422, {
      title: "This title is unavailable.",
    }),
  },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
