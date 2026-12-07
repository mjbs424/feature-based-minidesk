import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Toaster } from "@/shared/ui/sonner";
import { ToDoStoryRouter } from "./ToDoStoryRouter";

export function ToDoStoryProviders({
  children,
  initialSearch,
  toastDuration,
}: {
  children: ReactNode;
  initialSearch?: string;
  toastDuration?: number;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
      }),
  );

  useEffect(() => {
    toast.dismiss();
    return () => {
      toast.dismiss();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ToDoStoryRouter initialSearch={initialSearch}>{children}</ToDoStoryRouter>
      <Toaster theme="light" duration={toastDuration} />
    </QueryClientProvider>
  );
}
