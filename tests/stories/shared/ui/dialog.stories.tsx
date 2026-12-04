import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>New category</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New category</DialogTitle>
          <DialogDescription>Create a category for your tasks.</DialogDescription>
        </DialogHeader>
        <label className="grid gap-2">
          Name
          <input className="rounded-lg border border-input p-2" />
        </label>
        <DialogFooter>
          <Button>Create category</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const meta = { title: "Shared/Dialog", component: DialogExample } satisfies Meta<
  typeof DialogExample
>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Category: Story = {};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
