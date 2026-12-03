import { createRootRoute } from "@tanstack/react-router";
import { NotFoundPage } from "../features/not-found/NotFoundPage.tsx";
import { RouteFailure } from "../shared/components/RouteFailure.tsx";
import { AppShell } from "@/app/AppShell.tsx";

export const Route = createRootRoute({
  component: AppShell,
  notFoundComponent: NotFoundPage,
  errorComponent: RouteFailure,
});
