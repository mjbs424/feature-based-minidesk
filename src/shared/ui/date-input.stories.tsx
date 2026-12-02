import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DateInput } from "./date-input";

function DateInputPreview({ initialValue = "", error }: { initialValue?: string; error?: string }) {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="w-72">
      <DateInput value={value} onChange={setValue} label="Due date" error={error} />
    </div>
  );
}

const meta = {
  title: "UI/Date input",
  component: DateInputPreview,
  args: {},
  parameters: { layout: "centered" },
} satisfies Meta<typeof DateInputPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Selected: Story = { args: { initialValue: "2026-12-02" } };
export const Error: Story = { args: { error: "Choose a valid date." } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
