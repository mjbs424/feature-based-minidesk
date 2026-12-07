import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar } from "@/shared/ui/calendar";

function CalendarExample() {
  const [date, setDate] = useState<Date | undefined>(new Date("2026-12-29T00:00:00Z"));
  return (
    <Calendar
      mode="single"
      timeZone="UTC"
      defaultMonth={new Date("2026-12-29T00:00:00Z")}
      today={new Date("2026-12-04T00:00:00Z")}
      selected={date}
      onSelect={setDate}
    />
  );
}

const meta = { title: "Shared/Calendar", component: CalendarExample } satisfies Meta<
  typeof CalendarExample
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SingleDate: Story = {};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
