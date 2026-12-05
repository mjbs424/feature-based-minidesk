import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoCategoryFilter } from "@/features/to-do/components/ToDoCategoryFilter";
import { ToDoApiPreview } from "./ToDoApiPreview";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { installToDoStoryApi, storyApiError, type ToDoStoryApi } from "./to-do-story-api";

let respond: (state: "loading" | "error") => void;
let api: ToDoStoryApi;

function ToDoCategoryFilterPreview({ initialCategoryId }: { initialCategoryId?: string }) {
  return (
    <ToDoApiPreview
      initialSearch={initialCategoryId ? `categoryId=${initialCategoryId}` : undefined}
    >
      <ToDoCategoryFilter />
    </ToDoApiPreview>
  );
}

const meta = {
  title: "To-do/ToDoCategoryFilter",
  component: ToDoCategoryFilterPreview,
  parameters: { layout: "centered" },
  beforeEach: ({ msw }) => {
    api = installToDoStoryApi(msw);
    api.respond("GET", "/task-categories", () =>
      Response.json({ items: [{ id: "personal", label: "Personal", isDefault: true }] }),
    );
    respond = (state) =>
      api.respond("GET", "/task-categories", () =>
        state === "loading" ? new Promise<Response>(() => undefined) : storyApiError(),
      );
  },
} satisfies Meta<typeof ToDoCategoryFilterPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const Loading: Story = { beforeEach: () => respond("loading") };

export const ErrorRetry: Story = {
  tags: ["to-do-coverage"],
  beforeEach: () => respond("error"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole("button", { name: "Categories could not load" });
    await userEvent.hover(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const retry = await body.findByRole("button", { name: "Retry categories" });
    await waitFor(() => expect(getComputedStyle(retry).pointerEvents).not.toBe("none"));
    await userEvent.hover(retry);
    await expect(retry).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        body.queryByRole("dialog", { name: "Category filter error and retry" }),
      ).not.toBeInTheDocument(),
    );
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(body.getByRole("button", { name: "Retry categories" })).toBeVisible(),
    );
    await waitFor(() =>
      expect(body.getByRole("button", { name: "Retry categories" })).toHaveFocus(),
    );
    const requestsBeforeRetry = api.requests.length;
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(api.requests).toHaveLength(requestsBeforeRetry + 1));
    const retryTrigger = await canvas.findByRole("button", { name: "Categories could not load" });
    retryTrigger.focus();
    await userEvent.keyboard("{Enter}");
    const retryAfterRefetch = body.getByRole("button", { name: "Retry categories" });
    await waitFor(() => expect(retryAfterRefetch).toBeVisible());
    await expect(body.getByText(/temporarily unavailable/i)).toBeVisible();
  },
};

export const ClearCategoryAfterLoadFailure: Story = {
  tags: ["to-do-coverage"],
  beforeEach: () => respond("error"),
  args: { initialCategoryId: "personal" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", {
        name: "Categories could not load; category filter active",
      }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("button", { name: "Clear category filter" }));
    await expect(
      await canvas.findByRole("button", { name: "Categories could not load" }),
    ).toBeVisible();
  },
};

export const ActiveCategory: Story = {
  tags: ["to-do-coverage"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Filter by category" }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("radio", { name: "Personal" }));
    await userEvent.click(body.getByRole("button", { name: "Apply" }));
    await expect(
      await canvas.findByRole("button", { name: "Filter by category; Active category: Personal" }),
    ).toBeVisible();
    const active = canvas.getByRole("button", {
      name: "Filter by category; Active category: Personal",
    });
    await expect(active).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(active);
    await waitFor(() => expect(body.getByRole("radio", { name: "Personal" })).toBeVisible());
  },
};
