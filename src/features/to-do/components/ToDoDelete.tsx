import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Task } from "@/shared/api/generated/types.gen";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { Button } from "@/shared/ui/button";
import { useDeleteTask } from "../services/to-do.hooks";
import { toast } from "../utils/to-do-toast";

export function ToDoDelete({ task, onDeleted }: { task: Task; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const { mutateAsync, isPending } = useDeleteTask();

  async function confirmDelete() {
    try {
      await mutateAsync(task);
      toast.success("Task deleted");
      setOpen(false);
      onDeleted();
    } catch (cause) {
      toast.error(cause);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        className="mr-auto"
        onClick={() => setOpen(true)}
        disabled={isPending}
      >
        <Trash2 aria-hidden="true" /> Delete
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isPending) setOpen(nextOpen);
        }}
        title="Delete this task?"
        description={"This action cannot be undone."}
        confirmLabel="Delete"
        busy={isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
