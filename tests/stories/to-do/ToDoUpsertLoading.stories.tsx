import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToDoUpsertLoading } from "@/features/to-do/components/ToDoUpsertLoading";

const meta = {
  title: "To-do/Task upsert loading",
  component: ToDoUpsertLoading,
  args: {},
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div
        style={{ width: "min(34rem,90vw)" }}
        className="rounded-xl border border-border bg-popover text-popover-foreground"
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ToDoUpsertLoading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LoadingDetails: Story = { args: { label: "Loading task details" } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
