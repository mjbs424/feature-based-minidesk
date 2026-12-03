import { z } from "zod";
import { pageViews } from "../services/to-do.types";

const pageViewSchema = z.enum(pageViews);
export const toDoSearchSchema = z.object({
  view: pageViewSchema.optional().catch(undefined),
  q: z
    .preprocess(
      (value) => (typeof value === "number" || typeof value === "boolean" ? String(value) : value),
      z.string().trim().min(1).max(160).optional(),
    )
    .catch(undefined),
  categoryId: z.string().min(1).optional().catch(undefined),
});

const time = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Choose a valid UTC time.")
  .or(z.literal(""));

const taskDraftFieldsSchema = z.object({
  // Keep the edit revision in the form defaults for optimistic concurrency.
  version: z.number().int().positive().optional(),
  title: z.string().trim().min(1, "Enter a title.").max(160, "Use 160 characters or fewer."),
  notes: z.string().trim().max(2000, "Use 2,000 characters or fewer."),
  categoryId: z.string().min(1, "Choose a category."),
  dueDate: z.iso.date().or(z.literal("")),
  startTime: time,
  endTime: time,
});

type TaskDraftFields = z.infer<typeof taskDraftFieldsSchema>;

function validatePairedTimes(draft: TaskDraftFields, context: z.RefinementCtx) {
  if (Boolean(draft.startTime) === Boolean(draft.endTime)) return;
  context.addIssue({
    code: "custom",
    path: ["startTime"],
    message: "Add both start and end times.",
  });
}

function validateDateForTimes(draft: TaskDraftFields, context: z.RefinementCtx) {
  if ((!draft.startTime && !draft.endTime) || draft.dueDate) return;
  context.addIssue({
    code: "custom",
    path: ["dueDate"],
    message: "Choose a date before adding times.",
  });
}

function validateTimeOrder(draft: TaskDraftFields, context: z.RefinementCtx) {
  if (!draft.startTime || !draft.endTime || draft.endTime > draft.startTime) return;
  context.addIssue({
    code: "custom",
    path: ["endTime"],
    message: "End time must be later than start time.",
  });
}

export const taskDraftSchema = taskDraftFieldsSchema
  .superRefine(validatePairedTimes)
  .superRefine(validateDateForTimes)
  .superRefine(validateTimeOrder);

export type TaskDraft = z.infer<typeof taskDraftSchema>;
