import { useEffect, useId, type ReactNode } from "react";
import { useController, useFormContext } from "react-hook-form";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Skeleton } from "@/shared/ui/skeleton";
import { taskErrorText } from "../utils/to-do-error-text";
import type { TaskDraft } from "../schemas/to-do.schema";
import { useTaskCategories } from "../services/to-do.hooks";
import { ToDoNewCategory } from "./ToDoNewCategory";

const noCategories = { items: [] };

export function ToDoCategoryField({ serverError }: { serverError?: string }) {
  const id = useId();
  const categoriesQuery = useTaskCategories();
  const { control, clearErrors, getValues, setValue } = useFormContext<TaskDraft>();
  const { field: category, fieldState } = useController({ name: "categoryId", control });
  const { data: { items } = noCategories } = categoriesQuery;
  const { error: { message = serverError } = {} } = fieldState;
  const fieldId = `${id}-category`;

  useEffect(() => {
    if (!categoriesQuery.isSuccess) return;
    if (getValues("categoryId")) return;
    if (items.length === 0) return;
    setValue("categoryId", items[0].id, { shouldValidate: true });
  }, [categoriesQuery.isSuccess, items, getValues, setValue]);

  let content: ReactNode = (
    <div role="status" aria-label="Loading categories">
      <Skeleton aria-hidden="true" className="h-11 w-full rounded-lg" />
    </div>
  );

  if (categoriesQuery.isError) {
    content = (
      <ErrorMessage
        variant="page"
        className="items-center justify-between gap-3 rounded-lg"
        message={taskErrorText(categoriesQuery.error)}
        onRetry={() => void categoriesQuery.refetch()}
      />
    );
  } else if (categoriesQuery.isSuccess) {
    const selected = items.find((item) => item.id === category.value);
    content = (
      <Select
        value={category.value}
        onValueChange={(value) => {
          category.onChange(String(value));
          clearErrors("categoryId");
        }}
      >
        <SelectTrigger
          id={fieldId}
          aria-label="Category"
          aria-invalid={Boolean(message)}
          aria-describedby={message ? `${id}-category-error` : undefined}
          className="h-11 w-full bg-background dark:bg-input/15"
        >
          <SelectValue>{selected?.label ?? "Choose a category"}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <Field data-invalid={Boolean(message)}>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={fieldId} className="font-semibold">
          Category
        </FieldLabel>
        <ToDoNewCategory disabled={!categoriesQuery.isSuccess} />
      </div>
      {content}
      <FieldError id={`${id}-category-error`}>{message}</FieldError>
    </Field>
  );
}
