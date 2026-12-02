import type { Category, Task } from "@/shared/api/generated/types.gen";

export const storyCategories: Category[] = [
  { id: "other", label: "Other", isDefault: true },
  { id: "work", label: "Work", isDefault: false },
];

export const storyTask: Task = {
  id: "story-task",
  title: "Review project plan",
  notes: "Check the details before the meeting.",
  categoryId: "work",
  dueDate: "2026-11-29",
  startTime: "09:00",
  endTime: "10:00",
  isCompleted: false,
  completedAt: null,
  isFocusPriority: true,
  createdAt: "2026-11-29T08:00:00Z",
  updatedAt: "2026-11-29T08:00:00Z",
  version: 1,
};
