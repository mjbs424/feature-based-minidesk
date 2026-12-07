import { pageViews, type PageView } from "../services/to-do.types";

// URL filters are intentionally small so opening the page does not load the form validator.
export const toDoSearchSchema = {
  parse(search: Record<string, unknown>): {
    view?: PageView;
    q?: string;
    categoryId?: string;
  } {
    const view = pageViews.find((candidate) => candidate === search.view);
    const rawQuery = search.q;
    const query =
      typeof rawQuery === "number" || typeof rawQuery === "boolean" ? String(rawQuery) : rawQuery;
    const trimmedQuery = typeof query === "string" ? query.trim() : undefined;

    return {
      view,
      q: trimmedQuery && trimmedQuery.length <= 160 ? trimmedQuery : undefined,
      categoryId:
        typeof search.categoryId === "string" && search.categoryId.length > 0
          ? search.categoryId
          : undefined,
    };
  },
};
