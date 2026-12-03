import { PageHeader } from "@/shared/components/PageHeader";
import { ToDoCompletionSummary } from "./components/ToDoCompletionSummary";
import { ToDoFilters } from "./components/ToDoFilters";
import { ToDoSection } from "./components/ToDoSection";
import { useToDoSearchParams } from "./hooks/use-to-do-search-params";

export function ToDoPage() {
  const { view } = useToDoSearchParams();

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <PageHeader
        title="My tasks"
        subtitle="Stay organized, get things done, and keep your day on track."
        right={<ToDoCompletionSummary />}
      />
      <ToDoFilters />
      {view === "overview" ? (
        <>
          <ToDoSection view="today" />
          <ToDoSection view="upcoming" className="hidden lg:block" />
        </>
      ) : (
        <ToDoSection view={view} />
      )}
    </div>
  );
}
