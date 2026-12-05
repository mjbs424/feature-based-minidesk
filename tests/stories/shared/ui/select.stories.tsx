import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

function SelectExample({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState("other");
  return (
    <Select value={value} onValueChange={(next) => setValue(String(next))}>
      <SelectTrigger aria-label="Category" disabled={disabled} className="w-48">
        <SelectValue>{value === "other" ? "Other" : "Work"}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="other">Other</SelectItem>
        <SelectItem value="work">Work</SelectItem>
      </SelectContent>
    </Select>
  );
}

const meta = {
  title: "Shared/Select",
  component: SelectExample,
  args: { disabled: false },
} satisfies Meta<typeof SelectExample>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Category: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
