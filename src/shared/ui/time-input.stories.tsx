import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TimeInput } from "./time-input";

const options = ["09:00", "09:30", "10:00", "10:30"];

function TimeInputPreview({
  initialValue = "",
  error,
  disabled,
}: {
  initialValue?: string;
  error?: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="w-72">
      <TimeInput
        label="Start time"
        value={value}
        onChange={setValue}
        options={options}
        error={error}
        disabled={disabled}
      />
    </div>
  );
}

const meta = {
  title: "UI/Time input",
  component: TimeInputPreview,
  args: {},
  parameters: { layout: "centered" },
} satisfies Meta<typeof TimeInputPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Selected: Story = { args: { initialValue: "09:30" } };
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { error: "Choose a valid time." } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
