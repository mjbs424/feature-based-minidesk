import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useContext, useState } from "react";
import { ExpensesPage } from "../features/expenses/ExpensesPage.tsx";
import { FocusPage } from "../features/focus/FocusPage.tsx";
import { RealUserMonitoringPage } from "../features/real-user-monitoring/RealUserMonitoringPage.tsx";
import { ToDoPage } from "../features/to-do/ToDoPage.tsx";
import { AppShellContent } from "./AppShell.tsx";
import { StoryThemeContext } from "./theme.ts";
import { client } from "@/shared/api/api-client";

function installShellStoryApi() {
  const previous = client.getConfig();
  const previousFetch = previous.fetch;
  client.setConfig({
    fetch: async (input) => {
      const request = new Request(input);
      const url = new URL(request.url);
      let body: unknown;
      if (url.pathname.endsWith("/tasks/summary")) {
        body = { today: 0, upcoming: 0, completed: 0, total: 0 };
      } else if (url.pathname.endsWith("/task-categories")) {
        body = { items: [{ id: "default", label: "Personal", isDefault: true }] };
      } else if (url.pathname.endsWith("/tasks")) {
        body = { items: [], nextCursor: null };
      } else {
        return new Response(
          JSON.stringify({ error: { code: "NOT_FOUND", message: "Not found" } }),
          {
            status: 404,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    },
  });
  return () => client.setConfig({ ...previous, fetch: previousFetch });
}

function StoryAppShell() {
  const themeControl = useContext(StoryThemeContext);
  if (!themeControl) throw new Error("Story theme control is missing");
  return <AppShellContent themeControl={themeControl} />;
}

const rootRoute = createRootRoute({ component: StoryAppShell });
const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/", component: ToDoPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/expenses", component: ExpensesPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/focus", component: FocusPage }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/real-user-monitoring",
    component: RealUserMonitoringPage,
  }),
]);

function ShellPreview() {
  const [router] = useState(() =>
    createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ["/"] }) }),
  );
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

const meta = {
  title: "App/Shell",
  component: ShellPreview,
  parameters: { layout: "fullscreen", a11y: { test: "error" } },
  beforeEach: installShellStoryApi,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
};
export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};
