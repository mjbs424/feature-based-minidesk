import { CalendarDays, Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import type { PageView } from "../services/to-do.types";
import { useToDoSearchParams } from "../hooks/use-to-do-search-params";
import { ToDoAdd } from "./ToDoAdd";
import { ToDoCategoryFilter } from "./ToDoCategoryFilter";
import { ToDoSearchFilter } from "./ToDoSearchFilter";

const viewButtons: { id: PageView; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "all", label: "All" },
];

export function ToDoFilters() {
  const { view, setView } = useToDoSearchParams();

  return (
    <section aria-label="Task filters" className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="order-2 grid grid-cols-2 gap-2 lg:order-1 lg:flex lg:flex-wrap">
          {viewButtons.map(({ id, label }) => (
            <Button
              key={id}
              className={
                id === "overview" ? "hidden lg:inline-flex" : "h-14 justify-between lg:h-9"
              }
              variant={view === id ? "default" : "outline"}
              aria-pressed={view === id}
              onClick={() => setView(id)}
            >
              {label}
              <CalendarDays aria-hidden="true" className="lg:hidden" />
            </Button>
          ))}
        </div>
        <div className="order-1 flex flex-wrap items-center justify-between gap-3 lg:order-2 lg:justify-end">
          <h2 className="text-xl font-bold lg:hidden">Quick view</h2>
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-2.5">
            <ToDoAdd
              trigger={(open) => (
                <Button size="lg" className="h-11" onClick={open}>
                  <Plus aria-hidden="true" /> Add task
                </Button>
              )}
            />
            <ToDoCategoryFilter />
            <ToDoSearchFilter />
          </div>
        </div>
      </div>
    </section>
  );
}
