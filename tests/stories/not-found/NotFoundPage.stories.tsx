import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { createContext, useContext, useState, type ReactNode } from "react";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";

const Content = createContext<ReactNode>(null);
function StoryContent() {
  return useContext(Content);
}
const rootRoute = createRootRoute();
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: StoryContent,
});
const routeTree = rootRoute.addChildren([indexRoute]);

function NotFoundStoryRouter({ children }: { children: ReactNode }) {
  const [router] = useState(() =>
    createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ["/"] }),
    }),
  );
  return (
    <Content.Provider value={children}>
      <RouterProvider router={router} />
    </Content.Provider>
  );
}

const meta = {
  title: "Pages/Not found",
  component: NotFoundPage,
  decorators: [
    (Story) => (
      <NotFoundStoryRouter>
        <Story />
      </NotFoundStoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: { component: "Fallback page for an unknown route, with a link back to To-do." },
    },
  },
} satisfies Meta<typeof NotFoundPage>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
