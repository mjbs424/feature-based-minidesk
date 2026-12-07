import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageCard } from "@/shared/components/PageCard";

const meta = {
  title: "Shared/Components/PageCard",
  component: PageCard,
  args: {
    children: (
      <>
        <h1>To-do</h1>
        <p>Task planning is coming soon.</p>
      </>
    ),
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof PageCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DesktopLight: Story = {
  globals: { theme: "light", viewport: { value: "desktop", isRotated: false } },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
