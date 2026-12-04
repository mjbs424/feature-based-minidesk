import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "@/shared/ui/skeleton";

const meta = {
  title: "Shared/Skeleton",
  component: Skeleton,
  args: { className: "h-8 w-full" },
  decorators: [
    (Story) => (
      <div className="max-w-xl space-y-3 p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const TaskRows: Story = {
  render: () => (
    <div className="space-y-3">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-5/6" />
      <Skeleton className="h-8 w-2/3" />
    </div>
  ),
};
export const Dark: Story = { globals: { theme: "dark" } };
