import { useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { InputField } from "@/shared/ui/input";
import { useToDoSearchParams } from "../hooks/use-to-do-search-params";

export function ToDoSearchFilter() {
  const { query = "", setQuery } = useToDoSearchParams();
  const [open, setOpen] = useState(Boolean(query));
  const toggleLabel = open ? "Close search" : "Open search";

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
      <Button
        variant={query ? "secondary" : "outline"}
        size="icon-lg"
        className="relative size-11"
        aria-label={query ? `${toggleLabel}; Search active: ${query}` : toggleLabel}
        title={toggleLabel}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Search aria-hidden="true" />
        {query && (
          <Check
            aria-hidden="true"
            className="absolute top-0 right-0 size-3 rounded-full bg-background"
          />
        )}
      </Button>
      {open && <SearchForm key={query} query={query} onApply={setQuery} />}
    </div>
  );
}

function SearchForm({ query, onApply }: { query?: string; onApply: (query: string) => void }) {
  const [draftQuery, setDraftQuery] = useState(query ?? "");

  return (
    <form
      role="search"
      className="flex h-11 min-w-48 items-center gap-1 rounded-lg border border-input bg-background px-2 focus-within:ring-2 focus-within:ring-ring/30 sm:w-64"
      onSubmit={(event) => {
        event.preventDefault();
        onApply(draftQuery.trim());
      }}
    >
      <InputField
        label="Search tasks"
        labelClassName="sr-only"
        wrapperClassName="min-w-0 flex-1"
        type="search"
        value={draftQuery}
        maxLength={160}
        onChange={(event) => setDraftQuery(event.target.value)}
        placeholder="Search tasks…"
        className="h-full min-w-0 flex-1 border-0 bg-transparent px-1 py-0 shadow-none outline-none focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
      />
      {draftQuery.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear search"
          title="Clear search"
          onClick={() => {
            setDraftQuery("");
            onApply("");
          }}
        >
          <X aria-hidden="true" />
        </Button>
      )}
      <Button type="submit" size="icon" aria-label="Apply search" title="Apply search">
        <Check aria-hidden="true" />
      </Button>
    </form>
  );
}
