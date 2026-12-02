export const taskEndpoints = {
  categories: "/task-categories",
  tasks: "/tasks",
  task: (id: string) => `/tasks/${encodeURIComponent(id)}`,
  summary: "/tasks/summary",
};
