import { client } from "@/shared/api/api-client";
import type {
  Category,
  CategoryList,
  CreateTaskCategoryErrors,
  CreateTaskCategoryResponses,
  CreateTaskErrors,
  CreateTaskResponses,
  DeleteTaskErrors,
  DeleteTaskResponses,
  GetTaskSummaryErrors,
  GetTaskSummaryResponses,
  GetTaskErrors,
  GetTaskResponses,
  ListTaskCategoriesErrors,
  ListTaskCategoriesResponses,
  ListTasksErrors,
  ListTasksResponses,
  Task,
  TaskInput,
  TaskList,
  TaskPatch,
  TaskSummary,
  UpdateTaskErrors,
  UpdateTaskResponses,
} from "@/shared/api/generated/types.gen";
import { taskEndpoints } from "./to-do.endpoints";
import type { TaskFilters } from "./to-do.types";

export const taskService = {
  async list(filters: TaskFilters, signal?: AbortSignal): Promise<TaskList> {
    return client.get<ListTasksResponses, ListTasksErrors>({
      url: taskEndpoints.tasks,
      query: { ...filters, limit: 20 },
      signal,
    });
  },
  async summary(signal?: AbortSignal): Promise<TaskSummary> {
    return client.get<GetTaskSummaryResponses, GetTaskSummaryErrors>({
      url: taskEndpoints.summary,
      signal,
    });
  },
  async categories(signal?: AbortSignal): Promise<CategoryList> {
    return client.get<ListTaskCategoriesResponses, ListTaskCategoriesErrors>({
      url: taskEndpoints.categories,
      signal,
    });
  },
  async task(id: string, signal?: AbortSignal): Promise<Task> {
    return client.get<GetTaskResponses, GetTaskErrors>({
      url: taskEndpoints.task(id),
      signal,
    });
  },
  async create(input: TaskInput): Promise<Task> {
    return client.post<CreateTaskResponses, CreateTaskErrors>({
      url: taskEndpoints.tasks,
      body: input,
    });
  },
  async createCategory(label: string): Promise<Category> {
    return client.post<CreateTaskCategoryResponses, CreateTaskCategoryErrors>({
      url: taskEndpoints.categories,
      body: { label },
    });
  },
  async update(task: Task, patch: TaskPatch): Promise<Task> {
    return client.patch<UpdateTaskResponses, UpdateTaskErrors>({
      url: taskEndpoints.task(task.id),
      body: patch,
      headers: { "If-Match": `"${task.version}"` },
    });
  },
  async remove(task: Task): Promise<void> {
    await client.delete<DeleteTaskResponses, DeleteTaskErrors>({
      url: taskEndpoints.task(task.id),
      headers: { "If-Match": `"${task.version}"` },
    });
  },
};
