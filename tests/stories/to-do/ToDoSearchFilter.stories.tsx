import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoSearchFilter } from "@/features/to-do/components/ToDoSearchFilter";
import { ToDoStoryRouter } from "./ToDoStoryRouter";
import { expect, userEvent, within } from "storybook/test";

function ToDoSearchFilterPreview({ initialQuery = "" }: { initialQuery?: string }) {
  const initialSearch = initialQuery ? `q=${encodeURIComponent(initialQuery)}` : undefined;
  return (
    <ToDoStoryRouter initialSearch={initialSearch}>
      <ToDoSearchFilter />
    </ToDoStoryRouter>
  );
}

const meta = {
  title: "To-do/ToDoSearchFilter",
  component: ToDoSearchFilterPreview,
} satisfies Meta<typeof ToDoSearchFilterPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDarkWithAppliedSearch: Story = {
  args: { initialQuery: "planning" },
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};

export const ClosedActiveSearch: Story = {
  tags: ["to-do-coverage"],
  args: { initialQuery: "planning" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Close search; Search active: planning" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Open search; Search active: planning" }),
    ).toBeVisible();
    await expect(canvas.queryByRole("search")).not.toBeInTheDocument();
  },
};

export const NumericQueryStaysText: Story = {
  tags: ["to-do-coverage"],
  args: { initialQuery: "123" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = await canvas.findByRole("searchbox", { name: "Search tasks" });
    await expect(input).toHaveValue("123");
    await userEvent.click(canvas.getByRole("button", { name: "Apply search" }));
    await expect(
      canvas.getByRole("button", { name: "Close search; Search active: 123" }),
    ).toBeVisible();
  },
};
