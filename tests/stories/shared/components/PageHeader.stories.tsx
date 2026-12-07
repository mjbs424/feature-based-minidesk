import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeader } from "@/shared/components/PageHeader";

const meta = {
  title: "Shared/Components/PageHeader",
  component: PageHeader,
  args: {
    title: "My tasks",
    subtitle: "Stay organized, get things done, and keep your day on track.",
    right: (
      <div className="rounded-xl border border-border bg-card p-4">0 of 0 tasks completed</div>
    ),
  },
  argTypes: { right: { control: false } },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};

export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
