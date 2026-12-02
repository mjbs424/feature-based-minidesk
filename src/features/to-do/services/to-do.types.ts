export const pageViews = ["overview", "today", "upcoming", "completed", "all"] as const;
export type PageView = (typeof pageViews)[number];
export type TaskView = Exclude<PageView, "overview">;
export type TaskFilters = { view: TaskView; q?: string; categoryId?: string; cursor?: string };
