import { useState, type SubmitEvent } from "react";
import { useFormContext } from "react-hook-form";
import { Plus } from "lucide-react";
import { useCreateTaskCategory } from "../services/to-do.hooks";
import type { TaskDraft } from "../schemas/to-do.schema";
import { toast } from "../utils/to-do-toast";
import { Button } from "@/shared/ui/button";
import { InputField } from "@/shared/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function ToDoNewCategory({ disabled = false }: { disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const { setValue } = useFormContext<TaskDraft>();
  const createCategory = useCreateTaskCategory();

  function resetDraft() {
    setLabel("");
    setFieldError(undefined);
    createCategory.reset();
  }

  function changeOpen(nextOpen: boolean) {
    if (createCategory.isPending) return;
    setOpen(nextOpen);
    if (!nextOpen) resetDraft();
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedLabel = label.trim();

    if (!normalizedLabel) {
      setFieldError("Enter a category name.");
      return;
    }
    if (normalizedLabel.length > 40) {
      setFieldError("Use 40 characters or fewer.");
      return;
    }

    setFieldError(undefined);
    try {
      const category = await createCategory.mutateAsync(normalizedLabel);
      setValue("categoryId", category.id, { shouldDirty: true, shouldValidate: true });
      toast.success("Category created");
      resetDraft();
      setOpen(false);
    } catch (cause) {
      toast.error(cause);
      return;
    }
  }

  return (
    <>
      <Button type="button" variant="ghost" disabled={disabled} onClick={() => setOpen(true)}>
        <Plus aria-hidden="true" /> New category
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent className="z-60">
          <DialogHeader>
            <DialogTitle>New category</DialogTitle>
            <DialogDescription>Create a category for your tasks.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => void submit(event)} noValidate className="space-y-4">
            <InputField
              label="Name"
              value={label}
              maxLength={40}
              required
              error={fieldError}
              onChange={(event) => {
                setLabel(event.target.value);
                setFieldError(undefined);
                createCategory.reset();
              }}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={createCategory.isPending}
                onClick={() => changeOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createCategory.isPending}>
                {createCategory.isPending ? "Creating…" : "Create category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
