import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea, TextareaField } from "@/shared/ui/textarea";

const meta = {
  title: "UI/Textarea field",
  component: TextareaField,
  args: {
    label: "Notes",
    placeholder: "Add details (optional)",
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof TextareaField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { error: "Use 2,000 characters or fewer." } };
export const Primitive = {
  render: () => <Textarea aria-label="Notes" placeholder="Write notes…" />,
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
