import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { client } from "@/shared/api/api-client";
import { ToDoStoryRouter } from "./ToDoStoryRouter";

export function ToDoApiPreview({
  state = "loaded",
  data,
  initialSearch,
  children,
}: {
  state?: "loaded" | "loading" | "error";
  data: unknown;
  initialSearch?: string;
  children: ReactNode;
}) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );

  client.setConfig({
    fetch: async () => {
      if (state === "loading") return new Promise<Response>(() => undefined);
      if (state === "error") {
        return new Response(JSON.stringify({ code: "SERVICE_UNAVAILABLE" }), { status: 503 });
      }
      return Response.json(data);
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <ToDoStoryRouter initialSearch={initialSearch}>{children}</ToDoStoryRouter>
    </QueryClientProvider>
  );
}
