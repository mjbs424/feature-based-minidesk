import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "@/shared/ui/separator";

const meta = {
  title: "Shared/Separator",
  component: Separator,
  parameters: {
    docs: {
      description: {
        component: "Separates related content without adding a visual border to each item.",
      },
    },
  },
} satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Horizontal: Story = {
  decorators: [
    (Story) => (
      <div className="flex h-32 w-64 flex-col justify-center gap-4 p-4">
        <p>Before</p>
        <Story />
        <p>After</p>
      </div>
    ),
  ],
};
export const Vertical: Story = {
  args: { orientation: "vertical" },
  decorators: [
    (Story) => (
      <div className="flex h-32 w-64 items-center gap-4 p-4">
        <p>Before</p>
        <Story />
        <p>After</p>
      </div>
    ),
  ],
};
