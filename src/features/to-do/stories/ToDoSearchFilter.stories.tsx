import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoSearchFilter } from "../components/ToDoSearchFilter";
import { ToDoStoryRouter } from "./ToDoStoryRouter";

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
