import { useNavigate, useSearch } from "@tanstack/react-router";
import type { PageView } from "../services/to-do.types";

export function useToDoSearchParams() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });

  function setView(view: PageView) {
    void navigate({ search: (previous) => ({ ...previous, view }) });
  }

  function setQuery(query: string) {
    void navigate({ search: (previous) => ({ ...previous, q: query || undefined }) });
  }

  function setCategoryId(categoryId: string) {
    void navigate({ search: (previous) => ({ ...previous, categoryId: categoryId || undefined }) });
  }

  return {
    view: search.view ?? "overview",
    query: search.q,
    categoryId: search.categoryId,
    setView,
    setQuery,
    setCategoryId,
  };
}
