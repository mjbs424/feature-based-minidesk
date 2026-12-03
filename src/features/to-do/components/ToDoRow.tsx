import { useState } from "react";
import { Check, Ellipsis, Star } from "lucide-react";
import type { Category, Task, TaskPatch } from "@/shared/api/generated/types.gen";
import { Button } from "@/shared/ui/button";
import { Item, ItemActions, ItemContent, ItemTitle } from "@/shared/ui/item";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { useUpdateTask } from "../services/to-do.hooks";
import { formatTaskDate, getUtcToday } from "../utils/to-do-date";
import { toast } from "../utils/to-do-toast";
import { ToDoEdit } from "./ToDoEdit";

export function ToDoRow({ task, category }: { task: Task; category?: Category }) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const update = useUpdateTask();
  const busy = update.isPending;

  function updateTask(patch: TaskPatch) {
    void update.mutateAsync({ task, patch }).catch((error: unknown) => toast.error(error));
  }

  return (
    <Item
      render={<li />}
      variant="default"
      className="flex-nowrap gap-3 rounded-none border-x-0 border-t-0 border-b border-border/70 px-0 py-3 last:border-0"
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={busy}
        aria-label={completionLabel(task)}
        aria-pressed={task.isCompleted}
        onClick={() => updateTask({ isCompleted: !task.isCompleted })}
        data-checked={task.isCompleted}
        className="mt-0.5 size-7 shrink-0 rounded-full border-2 border-primary p-0 text-primary hover:bg-primary/10 data-[checked=true]:bg-primary data-[checked=true]:text-primary-foreground"
      >
        {task.isCompleted && <Check aria-hidden="true" className="size-4" />}
      </Button>
      <ItemContent className="min-w-0">
        <ItemTitle
          data-completed={task.isCompleted}
          className="line-clamp-none w-full whitespace-normal break-words data-[completed=true]:text-muted-foreground data-[completed=true]:line-through"
        >
          {task.title}
        </ItemTitle>
        <ToDoRowDetails task={task} category={category} />
      </ItemContent>
      <ItemActions>
        <Popover open={actionsOpen} onOpenChange={setActionsOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Actions for ${task.title}`}
                disabled={busy}
              />
            }
          >
            <Ellipsis aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            aria-label={`Task actions for ${task.title}`}
            align="end"
            className="w-44 p-1"
            keepMounted
          >
            <ToDoEdit taskId={task.id} onBeforeOpen={() => setActionsOpen(false)} />
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => updateTask({ isFocusPriority: !task.isFocusPriority })}
              disabled={task.isCompleted || busy}
            >
              <Star aria-hidden="true" />{" "}
              {task.isFocusPriority ? "Remove priority" : "Focus priority"}
            </Button>
          </PopoverContent>
        </Popover>
      </ItemActions>
    </Item>
  );
}

function completionLabel(task: Task) {
  return task.isCompleted ? `Mark ${task.title} incomplete` : `Complete ${task.title}`;
}

function ToDoRowDetails({ task, category }: { task: Task; category?: Category }) {
  const overdue = Boolean(task.dueDate && !task.isCompleted && task.dueDate < getUtcToday());

  return (
    <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {category && (
        <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">
          {category.label}
        </span>
      )}
      {task.dueDate && (
        <span>
          {formatTaskDate(task.dueDate)}
          {task.startTime ? ` · ${task.startTime}–${task.endTime} UTC` : ""}
        </span>
      )}
      {overdue && <span className="font-semibold text-destructive">Overdue</span>}
      {task.isFocusPriority && (
        <span className="font-semibold text-primary dark:text-ring">Focus priority</span>
      )}
    </div>
  );
}
