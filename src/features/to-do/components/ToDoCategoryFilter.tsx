import { useState } from "react";
import { AlertCircle, Filter, LoaderCircle, RotateCw } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { useTaskCategories } from "../services/to-do.hooks";
import { useToDoSearchParams } from "../hooks/use-to-do-search-params";
import { taskErrorText } from "../utils/to-do-error-text";

export function ToDoCategoryFilter() {
  const categoriesQuery = useTaskCategories();
  const { categoryId = "", setCategoryId } = useToDoSearchParams();
  const [open, setOpen] = useState(false);
  const [draftCategoryId, setDraftCategoryId] = useState(categoryId);

  if (categoriesQuery.isPending) {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        className="size-11"
        aria-label="Loading categories"
        disabled
      >
        <LoaderCircle aria-hidden="true" className="animate-spin" />
      </Button>
    );
  }

  if (categoriesQuery.isError) {
    return (
      <div className="group relative">
        <Button
          type="button"
          variant="destructive"
          size="icon-lg"
          className="size-11"
          aria-label="Categories could not load"
          aria-describedby="category-filter-error"
        >
          <AlertCircle aria-hidden="true" />
        </Button>
        <div
          role="group"
          aria-label="Category filter error and retry"
          className="invisible absolute top-full right-0 z-50 mt-2 w-72 rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground opacity-0 shadow-md transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
        >
          <p id="category-filter-error">{taskErrorText(categoriesQuery.error)}</p>
          <Button className="mt-3 w-full" size="sm" onClick={() => void categoriesQuery.refetch()}>
            <RotateCw aria-hidden="true" /> Retry categories
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setDraftCategoryId(categoryId);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant={categoryId ? "secondary" : "outline"}
            size="icon-lg"
            className="size-11"
            aria-label="Filter by category"
            title="Filter by category"
          />
        }
      >
        <Filter aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <h2 className="px-1 pb-1 font-semibold">Category</h2>
        <RadioGroup
          aria-label="Category"
          value={draftCategoryId}
          onValueChange={(value) => setDraftCategoryId(String(value))}
        >
          {[{ id: "", label: "All categories" }, ...categoriesQuery.data.items].map((category) => (
            <label
              key={category.id}
              className="flex min-h-9 w-full cursor-pointer items-center justify-between rounded-md px-2 hover:bg-accent"
            >
              <span>{category.label}</span>
              <RadioGroupItem value={category.id} aria-label={category.label} />
            </label>
          ))}
        </RadioGroup>
        <Button
          className="mt-3 w-full"
          onClick={() => {
            setCategoryId(draftCategoryId);
            setOpen(false);
          }}
        >
          Apply
        </Button>
      </PopoverContent>
    </Popover>
  );
}
