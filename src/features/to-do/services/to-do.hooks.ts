import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Task, TaskInput, TaskPatch } from "@/shared/api/generated/types.gen";
import { ApiError } from "@/shared/api/api-error";
import type { TaskDraft } from "../schemas/to-do.schema";
import { taskService } from "./to-do.service";
import type { TaskFilters } from "./to-do.types";

export const taskQueryKey = ["tasks"] as const;

export function useTaskList(filters: Omit<TaskFilters, "cursor">) {
  return useInfiniteQuery({
    queryKey: [...taskQueryKey, "list", filters],
    queryFn: ({ pageParam, signal }) =>
      taskService.list({ ...filters, cursor: pageParam ?? undefined }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    select: (data) => ({
      ...data,
      items: [
        ...new Map(
          data.pages.flatMap((page) => page.items).map((task) => [task.id, task]),
        ).values(),
      ],
    }),
    retry: false,
  });
}

export function useTaskSummary() {
  return useQuery({
    queryKey: [...taskQueryKey, "summary"],
    queryFn: ({ signal }) => taskService.summary(signal),
    retry: false,
  });
}

export function useTaskCategories() {
  return useQuery({
    queryKey: [...taskQueryKey, "categories"],
    queryFn: ({ signal }) => taskService.categories(signal),
    retry: false,
  });
}

export function useTaskDetail(taskId: string | undefined) {
  return useQuery({
    queryKey: [...taskQueryKey, "detail", taskId],
    queryFn: ({ signal }) => taskService.task(taskId!, signal),
    select: (task) => ({
      task,
      defaultValues: {
        version: task.version,
        title: task.title,
        notes: draftText(task.notes),
        categoryId: task.categoryId,
        dueDate: draftText(task.dueDate),
        startTime: draftText(task.startTime),
        endTime: draftText(task.endTime),
      } satisfies TaskDraft,
    }),
    enabled: Boolean(taskId),
    retry: false,
  });
}

function draftText(value: string | null): string {
  return value ?? "";
}

function optionalInput(value: string): string | null {
  return value || null;
}

function taskInputFromDraft(draft: TaskDraft): TaskInput {
  return {
    title: draft.title,
    notes: optionalInput(draft.notes),
    categoryId: draft.categoryId,
    dueDate: optionalInput(draft.dueDate),
    startTime: optionalInput(draft.startTime),
    endTime: optionalInput(draft.endTime),
  };
}

function useTaskMutation<TData, TVariables>(mutationFn: (variables: TVariables) => Promise<TData>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taskQueryKey }),
    onError: (error: unknown) => {
      if (error instanceof ApiError && (error.code === "CONFLICT" || error.code === "NOT_FOUND")) {
        return queryClient.invalidateQueries({ queryKey: taskQueryKey });
      }
    },
  });
}

export function useCreateTask() {
  return useTaskMutation((draft: TaskDraft) => taskService.create(taskInputFromDraft(draft)));
}

export function useCreateTaskCategory() {
  return useTaskMutation((label: string) => taskService.createCategory(label));
}

export function useUpdateTask() {
  return useTaskMutation(
    (variables: { task: Task; draft: TaskDraft } | { task: Task; patch: TaskPatch }) => {
      if ("draft" in variables) {
        return taskService.update(
          { ...variables.task, version: variables.draft.version ?? variables.task.version },
          taskInputFromDraft(variables.draft),
        );
      }
      return taskService.update(variables.task, variables.patch);
    },
  );
}

export function useDeleteTask() {
  return useTaskMutation((task: Task) => taskService.remove(task));
}
