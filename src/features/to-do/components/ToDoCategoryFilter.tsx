import { useState } from "react";
import { AlertCircle, Check, Filter, LoaderCircle, RotateCw } from "lucide-react";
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
      <Popover>
        <PopoverTrigger
          openOnHover
          render={
            <Button
              type="button"
              variant="destructive"
              size="icon-lg"
              className="relative size-11"
              aria-label={
                categoryId
                  ? "Categories could not load; category filter active"
                  : "Categories could not load"
              }
            />
          }
        >
          <AlertCircle aria-hidden="true" />
          {categoryId && (
            <Check aria-hidden="true" className="absolute top-0 right-0 size-3 bg-background" />
          )}
        </PopoverTrigger>
        <PopoverContent
          align="end"
          aria-label="Category filter error and retry"
          className="w-72 p-3"
        >
          <p>{taskErrorText(categoriesQuery.error)}</p>
          <Button className="mt-3 w-full" size="sm" onClick={() => void categoriesQuery.refetch()}>
            <RotateCw aria-hidden="true" /> Retry categories
          </Button>
          {categoryId && (
            <Button
              className="mt-2 w-full"
              size="sm"
              variant="outline"
              onClick={() => setCategoryId("")}
            >
              Clear category filter
            </Button>
          )}
        </PopoverContent>
      </Popover>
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
            className="relative size-11"
            aria-label={
              categoryId
                ? `Filter by category; Active category: ${categoriesQuery.data.items.find((category) => category.id === categoryId)?.label ?? categoryId}`
                : "Filter by category"
            }
            title="Filter by category"
          />
        }
      >
        <Filter aria-hidden="true" />
        {categoryId && (
          <Check
            aria-hidden="true"
            className="absolute top-0 right-0 size-3 rounded-full bg-background"
          />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Category filter" className="w-64 p-3">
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
