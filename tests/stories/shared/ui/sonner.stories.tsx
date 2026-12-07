import type { Meta, StoryObj } from "@storybook/react-vite";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Toaster } from "@/shared/ui/sonner";

function SonnerDemo({ theme }: { theme: "light" | "dark" }) {
  return (
    <div className="space-y-3">
      <Button onClick={() => toast.success("Task created", { description: "Your task is ready." })}>
        Show success toast
      </Button>
      <Toaster theme={theme} />
    </div>
  );
}

const meta = {
  title: "Shared/Feedback/Sonner",
  component: SonnerDemo,
  args: { theme: "light" },
  argTypes: { theme: { control: "select", options: ["light", "dark"] } },
  parameters: { layout: "centered" },
} satisfies Meta<typeof SonnerDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Light: Story = {};
export const Dark: Story = { args: { theme: "dark" }, globals: { theme: "dark" } };
export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};
