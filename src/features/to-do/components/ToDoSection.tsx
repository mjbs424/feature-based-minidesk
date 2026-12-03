import { type ReactNode } from "react";
import { ListTodo, Plus } from "lucide-react";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ItemGroup } from "@/shared/ui/item";
import { Skeleton } from "@/shared/ui/skeleton";
import { useTaskCategories, useTaskList } from "../services/to-do.hooks";
import type { TaskView } from "../services/to-do.types";
import { useToDoSearchParams } from "../hooks/use-to-do-search-params";
import { taskErrorText } from "../utils/to-do-error-text";
import { ToDoAdd } from "./ToDoAdd";
import { ToDoRow } from "./ToDoRow";

const viewLabels: Record<TaskView, string> = {
  today: "Today",
  upcoming: "Upcoming",
  all: "All tasks",
  completed: "Completed",
};

const emptyHeadings: Record<TaskView, string> = {
  today: "Your day is clear",
  upcoming: "No upcoming tasks",
  all: "No tasks",
  completed: "No completed tasks",
};

const noCategories = { items: [] };

function SectionLoading({ title }: { title: string }) {
  return (
    <div role="status" aria-label={`Loading ${title.toLowerCase()} tasks`} className="space-y-3">
      {["w-full", "w-5/6", "w-2/3"].map((width) => (
        <Skeleton key={width} className={`h-8 rounded-lg ${width}`} />
      ))}
    </div>
  );
}

function SectionEmpty({ view, filtered }: { view: TaskView; filtered: boolean }) {
  const heading = filtered ? "No matching tasks" : emptyHeadings[view];

  const description = filtered ? "Try another search or category." : "Add a task to get started.";

  return (
    <div className="grid justify-items-center gap-3 py-8 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-accent text-primary">
        <ListTodo aria-hidden="true" className="size-7" />
      </div>
      <p className="text-lg font-semibold">{heading}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
      {!filtered && (
        <ToDoAdd
          trigger={(open) => (
            <Button onClick={open}>
              <Plus aria-hidden="true" /> Add task
            </Button>
          )}
        />
      )}
    </div>
  );
}

export function ToDoSection({ view, className = "" }: { view: TaskView; className?: string }) {
  const title = viewLabels[view];
  const { query, categoryId } = useToDoSearchParams();
  const { data: categories = noCategories } = useTaskCategories();
  const list = useTaskList({ view, q: query, categoryId });
  const { data: { items: tasks } = { items: [] } } = list;
  const filtered = Boolean(query || categoryId);

  const categoryById = new Map(categories.items.map((category) => [category.id, category]));

  let content: ReactNode = <SectionLoading title={title} />;

  if (list.isError && !list.data) {
    content = (
      <ErrorMessage
        message={taskErrorText(list.error)}
        onRetry={() => void list.refetch()}
        className="mx-0 mt-0"
      />
    );
  } else if (list.data && tasks.length === 0) {
    content = <SectionEmpty view={view} filtered={filtered} />;
  } else if (list.data) {
    content = (
      <>
        <ItemGroup className="gap-0">
          {tasks.map((task) => (
            <ToDoRow key={task.id} task={task} category={categoryById.get(task.categoryId)} />
          ))}
        </ItemGroup>
        {list.hasNextPage && (
          <Button
            variant="outline"
            className="mt-4 w-full"
            disabled={list.isFetchingNextPage}
            onClick={() => void list.fetchNextPage()}
          >
            {list.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        )}
      </>
    );
  }

  return (
    <section aria-label={title} className={className}>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {list.data && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
            {tasks.length}
            {list.hasNextPage && "+"} tasks
          </span>
        )}
      </div>
      <Card className="min-h-32 p-4 shadow-surface sm:p-5">
        {content}
        {list.isError && list.data && (
          <ErrorMessage
            message={taskErrorText(list.error)}
            onRetry={() => void (list.isFetchNextPageError ? list.fetchNextPage() : list.refetch())}
            className="mx-0 mt-4"
          />
        )}
      </Card>
    </section>
  );
}
