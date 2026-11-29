import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ExpensesPage } from "../features/expenses/ExpensesPage.tsx";
import { FocusPage } from "../features/focus/FocusPage.tsx";
import { RealUserMonitoringPage } from "../features/real-user-monitoring/RealUserMonitoringPage.tsx";
import { ToDoPage } from "../features/to-do/ToDoPage.tsx";
import { AppShell } from "./AppShell.tsx";

const rootRoute = createRootRoute({ component: AppShell });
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
} satisfies Meta<typeof ShellPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};
export const DesktopDark: Story = {
  globals: { theme: "dark", viewport: { value: "desktop", isRotated: false } },
};
export const MobileLight: Story = {
  globals: { theme: "light", viewport: { value: "mobile", isRotated: false } },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
