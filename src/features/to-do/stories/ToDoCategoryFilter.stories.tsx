import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoCategoryFilter } from "../components/ToDoCategoryFilter";
import { ToDoApiPreview } from "./ToDoApiPreview";
import { client } from "@/shared/api/api-client";
import { expect, userEvent, waitFor, within } from "storybook/test";

function ToDoCategoryFilterPreview({
  state = "loaded",
  initialCategoryId,
}: {
  state?: "loaded" | "loading" | "error";
  initialCategoryId?: string;
}) {
  return (
    <ToDoApiPreview
      state={state}
      initialSearch={initialCategoryId ? `categoryId=${initialCategoryId}` : undefined}
      data={{ items: [{ id: "personal", label: "Personal", isDefault: true }] }}
    >
      <ToDoCategoryFilter />
    </ToDoApiPreview>
  );
}

const meta = {
  title: "To-do/ToDoCategoryFilter",
  component: ToDoCategoryFilterPreview,
  parameters: { layout: "centered" },
  beforeEach: () => {
    const previous = client.getConfig();
    const previousFetch = previous.fetch;
    return () => {
      client.setConfig({ ...previous, fetch: previousFetch });
    };
  },
} satisfies Meta<typeof ToDoCategoryFilterPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDark: Story = {
  args: { state: "error" },
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const Loading: Story = { args: { state: "loading" } };

export const ErrorRetry: Story = {
  tags: ["to-do-coverage"],
  args: { state: "error" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole("button", { name: "Categories could not load" });
    await userEvent.hover(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const retry = await body.findByRole("button", { name: "Retry categories" });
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
    await userEvent.keyboard("{Enter}");
  },
};

export const ClearCategoryAfterLoadFailure: Story = {
  tags: ["to-do-coverage"],
  args: { state: "error", initialCategoryId: "personal" },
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
