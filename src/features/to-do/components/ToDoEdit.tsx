import { lazy, Suspense, useId, useState } from "react";
import { Pencil } from "lucide-react";
import { hasFieldErrors, type ApiError } from "@/shared/api/api-error";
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

  async function submit(draft: TaskDraft) {
    if (!detail.data) return;
    setActionError(null);
    try {
      await mutateAsync({ task: detail.data.task, draft });
      toast.success("Task updated");
      close();
    } catch (cause) {
      if (hasFieldErrors(cause)) setActionError(cause);
      else toast.error(cause);
    }
  }

  const settled = !detail.isFetching;
  const ready = settled && detail.isSuccess;
  let content = <ToDoUpsertLoading label="Loading task details" />;

  if (settled && detail.isError) {
    content = (
      <ErrorMessage
        variant="panel"
        message={taskErrorText(detail.error)}
        onRetry={() => void detail.refetch()}
      />
    );
  } else if (ready) {
    content = (
      <Suspense fallback={<ToDoUpsertLoading />}>
        <ToDoUpsert
          key={`${detail.data.task.id}-${detail.data.task.version}`}
          formId={formId}
          defaultValues={detail.data.defaultValues}
          error={actionError}
          onReady={setFormReady}
          onSubmit={submit}
        />
      </Suspense>
    );
  }

  return (
    <>
      <Button variant="ghost" className="w-full justify-start" onClick={show}>
        <Pencil aria-hidden="true" /> Edit task
      </Button>
      <Sheet open={open} onOpenChange={(nextOpen) => (nextOpen ? setOpen(true) : close())}>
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
            {settled && detail.data && <ToDoDelete task={detail.data.task} onDeleted={close} />}
            <Button type="button" variant="outline" onClick={close} disabled={isPending}>
              Cancel
            </Button>
            {ready && (
              <Button type="submit" form={formId} disabled={isPending || !formReady}>
                {isPending ? "Saving…" : "Save changes"}
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
