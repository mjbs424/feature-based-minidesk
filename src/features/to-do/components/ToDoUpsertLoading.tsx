import { Skeleton } from "@/shared/ui/skeleton";

export function ToDoUpsertLoading({ label = "Loading task form" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="min-h-0 flex-1 space-y-4 overflow-hidden px-6 py-4"
    >
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
