import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";

function RadioGroupExample() {
  const [value, setValue] = useState("personal");

  return (
    <RadioGroup
      aria-label="Category"
      value={value}
      onValueChange={(nextValue) => setValue(String(nextValue))}
      className="w-56"
    >
      {[
        { id: "all", label: "All categories" },
        { id: "personal", label: "Personal" },
        { id: "work", label: "Work" },
      ].map((item) => (
        <label
          key={item.id}
          className="flex min-h-9 cursor-pointer items-center justify-between rounded-md px-2 hover:bg-accent"
        >
          <span>{item.label}</span>
          <RadioGroupItem value={item.id} aria-label={item.label} />
        </label>
      ))}
    </RadioGroup>
  );
}

const meta = {
  title: "Shared/Radio group",
  component: RadioGroupExample,
  parameters: { layout: "centered" },
} satisfies Meta<typeof RadioGroupExample>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Category: Story = {};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
