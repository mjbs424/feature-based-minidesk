import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

function PopoverExample() {
  return (
    <Popover>
      <PopoverTrigger render={<button type="button" className="rounded-lg border px-4 py-2" />}>
        Open actions
      </PopoverTrigger>
      <PopoverContent align="start">
        <p className="text-sm">Choose an action for this item.</p>
        <Button variant="ghost">Edit item</Button>
      </PopoverContent>
    </Popover>
  );
}

const meta = { title: "Shared/Popover", component: PopoverExample } satisfies Meta<
  typeof PopoverExample
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Actions: Story = {};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
