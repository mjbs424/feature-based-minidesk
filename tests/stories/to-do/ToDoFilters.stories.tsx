import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { taskQueryKey } from "@/features/to-do/services/to-do.hooks";
import { ToDoFilters } from "@/features/to-do/components/ToDoFilters";
import { ToDoStoryRouter } from "./ToDoStoryRouter";
import { installToDoStoryApi } from "./to-do-story-api";
import { expect, userEvent, within } from "storybook/test";

function ToDoFiltersPreview() {
  const [queryClient] = useState(() => {
    const client = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity } },
    });
    client.setQueryData([...taskQueryKey, "categories"], {
      items: [{ id: "personal", label: "Personal", isDefault: true }],
    });
    return client;
  });
  return (
    <QueryClientProvider client={queryClient}>
      <ToDoStoryRouter>
        <div className="w-full max-w-5xl space-y-6">
          <ToDoFilters />
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
            Filtered task list appears here.
          </div>
        </div>
      </ToDoStoryRouter>
    </QueryClientProvider>
  );
}

const meta = {
  title: "To-do/ToDoFilters",
  component: ToDoFiltersPreview,
  parameters: { layout: "fullscreen" },
  beforeEach: ({ msw }) => {
    installToDoStoryApi(msw);
  },
} satisfies Meta<typeof ToDoFiltersPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDark: Story = {
  tags: ["to-do-coverage"],
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const overview = await canvas.findByRole("button", { name: "Overview" });
    await expect(overview).toBeVisible();
    await expect(overview).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Today" }));
    await userEvent.click(overview);
    await expect(overview).toHaveAttribute("aria-pressed", "true");
  },
};
