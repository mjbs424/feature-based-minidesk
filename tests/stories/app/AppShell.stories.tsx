import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import type { MswApi } from "msw-storybook-addon/types";
import { useContext, useState } from "react";
import { ExpensesPage } from "@/features/expenses/ExpensesPage.tsx";
import { FocusPage } from "@/features/focus/FocusPage.tsx";
import { RealUserMonitoringPage } from "@/features/real-user-monitoring/RealUserMonitoringPage.tsx";
import { ToDoPage } from "@/features/to-do/ToDoPage.tsx";
import { AppShellContent } from "@/app/AppShell.tsx";
import { StoryThemeContext } from "@/app/theme.ts";
import { API_BASE_URL } from "@/shared/api/api-config";

function installShellStoryApi(msw: MswApi) {
  const apiBaseUrl = API_BASE_URL.replace(/\/+$/, "");
  const resolvedApiBase = new URL(API_BASE_URL, location.origin).href.replace(/\/+$/, "");
  const apiBasePattern = resolvedApiBase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  msw.use(
    http.get(`${apiBaseUrl}/tasks/summary`, () =>
      HttpResponse.json({ today: 0, upcoming: 0, completed: 0, total: 0 }),
    ),
    http.get(`${apiBaseUrl}/task-categories`, () =>
      HttpResponse.json({ items: [{ id: "default", label: "Personal", isDefault: true }] }),
    ),
    http.get(`${apiBaseUrl}/tasks`, () => HttpResponse.json({ items: [], nextCursor: null })),
    http.all(new RegExp(`^${apiBasePattern}/(?:tasks|task-categories)(?:/|$|\\?)`), () =>
      HttpResponse.json({ error: "Unmocked API request in App Shell story" }, { status: 501 }),
    ),
  );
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
  beforeEach: ({ msw }) => installShellStoryApi(msw),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
};
export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};
