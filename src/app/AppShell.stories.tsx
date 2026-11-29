import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useContext, useState } from "react";
import { ExpensesPage } from "../features/expenses/ExpensesPage.tsx";
import { FocusPage } from "../features/focus/FocusPage.tsx";
import { RealUserMonitoringPage } from "../features/real-user-monitoring/RealUserMonitoringPage.tsx";
import { ToDoPage } from "../features/to-do/ToDoPage.tsx";
import { AppShellContent } from "./AppShell.tsx";
import { StoryThemeContext } from "./StoryThemeContext.ts";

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
  return <RouterProvider router={router} />;
}

const meta = {
  title: "App/Shell",
  component: ShellPreview,
  parameters: { layout: "fullscreen", a11y: { test: "error" } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
};
export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};
