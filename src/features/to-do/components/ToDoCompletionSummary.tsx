import type { ReactNode } from "react";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { useTaskSummary } from "../services/to-do.hooks";

export function ToDoCompletionSummary() {
  const summary = useTaskSummary();

  let content: ReactNode = (
    <div role="status" className="flex items-center gap-3">
      <span className="sr-only">Loading task progress</span>
      <Skeleton aria-hidden="true" className="size-12 rounded-full" />
      <Skeleton aria-hidden="true" className="h-4 w-36" />
    </div>
  );

  if (summary.isError) {
    content = (
      <div className="text-sm">
        <Button variant="ghost" size="sm" onClick={() => void summary.refetch()}>
          Retry progress
        </Button>
      </div>
    );
  } else if (summary.isSuccess) {
    const taskSummary = summary.data;
    const progress = taskSummary.total
      ? Math.round((taskSummary.completed / taskSummary.total) * 100)
      : 0;
    content = (
      <>
        <div
          role="img"
          aria-label={`${progress}% complete`}
          className="grid size-12 place-items-center rounded-full"
          style={{ background: `conic-gradient(var(--primary) ${progress}%, var(--accent) 0)` }}
        >
          <div className="grid size-9 place-items-center rounded-full bg-card text-xs font-bold">
            {progress}%
          </div>
        </div>
        <div className="text-sm">
          <strong>
            {taskSummary.completed} of {taskSummary.total}
          </strong>{" "}
          tasks completed
        </div>
      </>
    );
  }

  return (
    <div
      aria-busy={summary.isPending}
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-surface"
    >
      {content}
    </div>
  );
}
