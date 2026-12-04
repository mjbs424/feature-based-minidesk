import { describe, expect, it } from "vite-plus/test";
import { router } from "@/app/router";
import { Route as root } from "@/routes/__root";
import { Route as index } from "@/routes/index";
import { Route as expenses } from "@/routes/expenses";
import { Route as focus } from "@/routes/focus";
import { Route as monitoring } from "@/routes/real-user-monitoring";
import { AppShell } from "@/app/AppShell";

describe("registered frontend routes", () => {
  it("mounts the shared shell and the implemented page at each public URL", () => {
    expect(router.routeTree.options.component).toBe(AppShell);
    expect(root.options.component).toBe(AppShell);
    expect(Object.keys(router.routesByPath).sort()).toEqual([
      "/",
      "/expenses",
      "/focus",
      "/real-user-monitoring",
    ]);
    expect(index.fullPath).toBe("/");
    expect(expenses.fullPath).toBe("/expenses");
    expect(focus.fullPath).toBe("/focus");
    expect(monitoring.fullPath).toBe("/real-user-monitoring");
    expect(index.options.component).toBeDefined();
    expect(expenses.options.component).toBeDefined();
    expect(focus.options.component).toBeDefined();
    expect(monitoring.options.component).toBeDefined();
    expect(index.options.validateSearch).toBeDefined();
    expect(root.options.notFoundComponent).toBeDefined();
    expect(root.options.errorComponent).toBeDefined();
  });
});
