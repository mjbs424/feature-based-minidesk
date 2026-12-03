import { lazy, Suspense, useId, useState, type ReactNode } from "react";
import { hasFieldErrors, type ApiError } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import { useCreateTask } from "../services/to-do.hooks";
import type { TaskDraft } from "../schemas/to-do.schema";
import { ToDoUpsertLoading } from "./ToDoUpsertLoading";
import { toast } from "../utils/to-do-toast";

const ToDoUpsert = lazy(() =>
  import("./ToDoUpsert").then((module) => ({ default: module.ToDoUpsert })),
);

export function ToDoAdd({ trigger }: { trigger: (open: () => void) => ReactNode }) {
  const formId = useId();
  const [error, setError] = useState<ApiError | null>(null);
  const [formReady, setFormReady] = useState(false);
  const { mutateAsync, isPending } = useCreateTask();
  const [open, setOpen] = useState(false);

  function show() {
    if (isPending) return;
    setError(null);
    setOpen(true);
  }

  async function submit(draft: TaskDraft) {
    setError(null);
    try {
      await mutateAsync(draft);
      toast.success("Task created");
      setOpen(false);
    } catch (cause) {
      if (hasFieldErrors(cause)) setError(cause);
      else toast.error(cause);
    }
  }

  return (
    <>
      {trigger(show)}
      <Sheet
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isPending) setOpen(nextOpen);
        }}
      >
        <SheetContent
          side="right"
          className="h-dvh w-full max-w-full gap-0 p-0 sm:w-136 sm:max-w-none max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:!h-mobile-sheet max-sm:!w-full max-sm:rounded-t-sheet max-sm:border-t"
        >
          <SheetHeader className="shrink-0 px-6 pt-8 pb-3 max-sm:pt-10">
            <SheetTitle className="text-2xl font-bold tracking-tight">Add task</SheetTitle>
            <SheetDescription className="sr-only">
              Enter task details. All dates and times use UTC.
            </SheetDescription>
          </SheetHeader>
          <Suspense fallback={<ToDoUpsertLoading />}>
            <ToDoUpsert formId={formId} error={error} onReady={setFormReady} onSubmit={submit} />
          </Suspense>
          <SheetFooter className="shrink-0 flex-row items-center justify-end gap-2 border-t border-border px-6 py-4 pb-safe-bottom">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" form={formId} disabled={isPending || !formReady}>
              {isPending ? "Adding…" : "Add task"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
