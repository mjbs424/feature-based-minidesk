import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputField } from "@/shared/ui/input";

const meta = {
  title: "UI/Input field",
  component: InputField,
  args: {
    label: "Title",
    placeholder: "What needs to be done?",
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof InputField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Required: Story = { args: { required: true } };
export const Error: Story = { args: { error: "Enter a title." } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
