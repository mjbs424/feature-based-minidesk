import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { createContext, useContext, useState, type ReactNode } from "react";
import { toDoSearchSchema } from "@/features/to-do/schemas/to-do.schema";

const StoryContentContext = createContext<ReactNode>(null);

function StoryContent() {
  return useContext(StoryContentContext);
}

const rootRoute = createRootRoute();
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: toDoSearchSchema,
  component: StoryContent,
});
const routeTree = rootRoute.addChildren([indexRoute]);

export function ToDoStoryRouter({
  children,
  initialSearch = "",
}: {
  children: ReactNode;
  initialSearch?: string;
}) {
  const [router] = useState(() =>
    createRouter({
      routeTree,
      history: createMemoryHistory({
        initialEntries: [`/${initialSearch ? `?${initialSearch}` : ""}`],
      }),
    }),
  );

  return (
    <StoryContentContext.Provider value={children}>
      <RouterProvider router={router} />
    </StoryContentContext.Provider>
  );
}
