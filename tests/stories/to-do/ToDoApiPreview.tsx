import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToDoStoryRouter } from "./ToDoStoryRouter";

export function ToDoApiPreview({
  initialSearch,
  children,
}: {
  initialSearch?: string;
  children: ReactNode;
}) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ToDoStoryRouter initialSearch={initialSearch}>{children}</ToDoStoryRouter>
    </QueryClientProvider>
  );
}
