import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoCategoryFilter } from "../components/ToDoCategoryFilter";
import { ToDoApiPreview } from "./ToDoApiPreview";

function ToDoCategoryFilterPreview({
  state = "loaded",
}: {
  state?: "loaded" | "loading" | "error";
}) {
  return (
    <ToDoApiPreview
      state={state}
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
