import { useEffect, type Dispatch, type SetStateAction } from "react";
import { FormProvider, useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ApiError } from "@/shared/api/api-error";
import { DateInput } from "@/shared/ui/date-input";
import { InputField } from "@/shared/ui/input";
import { TextareaField } from "@/shared/ui/textarea";
import { TimeInput } from "@/shared/ui/time-input";
import { taskDraftSchema, type TaskDraft } from "../schemas/to-do.schema";
import { ToDoCategoryField } from "./ToDoCategoryField";

const emptyDraft: TaskDraft = {
  title: "",
  notes: "",
  categoryId: "",
  dueDate: "",
  startTime: "",
  endTime: "",
};

const halfHourOptions = Array.from(
  { length: 48 },
  (_, index) =>
    `${Math.floor(index / 2)
      .toString()
      .padStart(2, "0")}:${index % 2 ? "30" : "00"}`,
);

export function ToDoUpsert({
  formId,
  defaultValues,
  error,
  onReady,
  onSubmit,
}: {
  formId: string;
  defaultValues?: TaskDraft;
  error?: ApiError | null;
  onReady?: Dispatch<SetStateAction<boolean>>;
  onSubmit: (draft: TaskDraft) => void | Promise<void>;
}) {
  const form = useForm<TaskDraft>({
    resolver: zodResolver(taskDraftSchema),
    defaultValues: defaultValues ?? emptyDraft,
    mode: "onBlur",
  });
  const {
    control,
    register,
    clearErrors,
    getFieldState,
    setError,
    setValue,
    trigger,
    formState: { errors },
  } = form;
  const { field: dueDateField } = useController({ name: "dueDate", control });
  const { field: startTimeField } = useController({
    name: "startTime",
    control,
  });
  const { field: endTimeField } = useController({
    name: "endTime",
    control,
  });
  const fieldError = (name: keyof TaskDraft) => errors[name]?.message;

  useEffect(() => {
    Object.entries(error?.fields ?? {}).forEach(([name, message]) => {
      if (name in emptyDraft) setError(name as keyof TaskDraft, { type: "server", message });
    });
  }, [error, setError]);

  function clearServerError(name: keyof TaskDraft) {
    if (getFieldState(name).error?.type === "server") clearErrors(name);
  }

  const submit = form.handleSubmit(onSubmit);

  useEffect(() => onReady?.(true), [onReady]);

  return (
    <FormProvider {...form}>
      <form
        id={formId}
        onSubmit={(event) => void submit(event)}
        noValidate
        className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-4"
      >
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error.message}
          </div>
        )}
        <InputField
          label="Title"
          error={fieldError("title")}
          required
          autoFocus
          maxLength={160}
          placeholder="What needs to be done?"
          {...register("title", { onChange: () => clearServerError("title") })}
        />
        <TextareaField
          label="Notes"
          error={fieldError("notes")}
          maxLength={2000}
          placeholder="Add details (optional)"
          {...register("notes", { onChange: () => clearServerError("notes") })}
        />
        <ToDoCategoryField serverError={fieldError("categoryId")} />
        <DateInput
          label={
            <>
              Due date <span className="font-normal text-muted-foreground">(UTC)</span>
            </>
          }
          value={dueDateField.value}
          onBlur={dueDateField.onBlur}
          error={fieldError("dueDate")}
          onChange={(value) => {
            dueDateField.onChange(value);
            if (!value) {
              setValue("startTime", "", { shouldDirty: true });
              setValue("endTime", "", { shouldDirty: true });
              clearErrors(["startTime", "endTime"]);
            }
            clearErrors("dueDate");
          }}
        />
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">
            Time <span className="font-normal text-muted-foreground">(optional, UTC)</span>
          </legend>
          <div className="flex gap-3">
            <TimeInput
              label="Start time"
              value={startTimeField.value}
              onBlur={startTimeField.onBlur}
              options={halfHourOptions}
              error={fieldError("startTime")}
              disabled={!dueDateField.value}
              onChange={(value) => {
                startTimeField.onChange(value);
                void trigger(["startTime", "endTime"]);
              }}
            />
            <TimeInput
              label="End time"
              value={endTimeField.value}
              onBlur={endTimeField.onBlur}
              options={halfHourOptions}
              error={fieldError("endTime")}
              disabled={!dueDateField.value}
              onChange={(value) => {
                endTimeField.onChange(value);
                void trigger(["startTime", "endTime"]);
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Choose a date first. Add both times; end must be later than start.
          </p>
        </fieldset>
      </form>
    </FormProvider>
  );
}
