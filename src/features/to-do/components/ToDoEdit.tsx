import { lazy, Suspense, useId, useState, type ReactNode } from "react";
import { Pencil } from "lucide-react";
import { hasFieldErrors, type ApiError } from "@/shared/api/api-error";
import type { Task } from "@/shared/api/generated/types.gen";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import { useTaskDetail, useUpdateTask } from "../services/to-do.hooks";
import { ToDoDelete } from "./ToDoDelete";
import { ToDoUpsertLoading } from "./ToDoUpsertLoading";
import type { TaskDraft } from "../schemas/to-do.schema";
import { taskErrorText } from "../utils/to-do-error-text";
import { toast } from "../utils/to-do-toast";

const ToDoUpsert = lazy(() =>
  import("./ToDoUpsert").then((module) => ({ default: module.ToDoUpsert })),
);

export function ToDoEdit({ taskId, onBeforeOpen }: { taskId: string; onBeforeOpen?: () => void }) {
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [actionError, setActionError] = useState<ApiError | null>(null);
  const [formReady, setFormReady] = useState(false);
  const detail = useTaskDetail(open ? taskId : undefined);
  const { mutateAsync, isPending } = useUpdateTask();

  function show() {
    onBeforeOpen?.();
    setActionError(null);
    setFormReady(false);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setActionError(null);
    setFormReady(false);
  }

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    setOpen(nextOpen);
  }

  async function submit(task: Task, draft: TaskDraft) {
    setActionError(null);
    try {
      await mutateAsync({ task, draft });
      toast.success("Task updated");
      close();
    } catch (cause) {
      if (hasFieldErrors(cause)) {
        setActionError(cause);
        return;
      }
      toast.error(cause);
    }
  }

  const submitLabel = isPending ? "Saving…" : "Save changes";
  let content = <ToDoUpsertLoading label="Loading task details" />;
  let submitButton: ReactNode = null;

  if (!formReady && detail.isFetching) {
    content = <ToDoUpsertLoading label="Loading task details" />;
  } else if (!formReady && detail.isError) {
    content = (
      <ErrorMessage
        variant="panel"
        message={taskErrorText(detail.error)}
        onRetry={() => void detail.refetch()}
      />
    );
  } else if (detail.data) {
    submitButton = (
      <Button type="submit" form={formId} disabled={isPending || !formReady}>
        {submitLabel}
      </Button>
    );
    content = (
      <Suspense fallback={<ToDoUpsertLoading />}>
        <ToDoUpsert
          formId={formId}
          defaultValues={detail.data.defaultValues}
          error={actionError}
          onReady={setFormReady}
          onSubmit={(draft) => submit(detail.data.task, draft)}
        />
      </Suspense>
    );
  }
  return (
    <>
      <Button variant="ghost" className="w-full justify-start" onClick={show} disabled={isPending}>
        <Pencil aria-hidden="true" /> Edit task
      </Button>
      <Sheet open={open} onOpenChange={changeOpen}>
        <SheetContent
          side="right"
          className="h-dvh w-full max-w-full gap-0 p-0 sm:w-136 sm:max-w-none max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:!h-mobile-sheet max-sm:!w-full max-sm:rounded-t-sheet max-sm:border-t"
        >
          <SheetHeader className="shrink-0 px-6 pt-8 pb-3 max-sm:pt-10">
            <SheetTitle className="text-2xl font-bold tracking-tight">Edit task</SheetTitle>
            <SheetDescription className="sr-only">
              Update task details. All dates and times use UTC.
            </SheetDescription>
          </SheetHeader>
          {content}
          <SheetFooter className="shrink-0 flex-row items-center justify-end gap-2 border-t border-border px-6 py-4 pb-safe-bottom">
            {formReady && detail.data && !isPending && (
              <ToDoDelete task={detail.data.task} onDeleted={close} />
            )}
            <Button type="button" variant="outline" onClick={close} disabled={isPending}>
              Cancel
            </Button>
            {submitButton}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
