import { createRootRoute } from "@tanstack/react-router";
import { AppShell } from "../app/AppShell.tsx";
import { NotFoundPage } from "../features/not-found/NotFoundPage.tsx";

export const Route = createRootRoute({
  component: AppShell,
  notFoundComponent: NotFoundPage,
});
