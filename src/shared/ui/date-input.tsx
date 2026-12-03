import { useId, useState, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { buttonVariants } from "@/shared/ui/button-variants";
import { Calendar } from "@/shared/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

type DateInputProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label: ReactNode;
  error?: string;
  disabled?: boolean;
};

function dateFromValue(value: string) {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function DateInput({ value, onChange, onBlur, label, error, disabled }: DateInputProps) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <Field data-invalid={Boolean(error)} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <button
              id={id}
              type="button"
              disabled={disabled}
              onBlur={onBlur}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              className={buttonVariants({
                variant: "outline",
                className:
                  "h-11 w-full justify-between bg-background text-left font-normal dark:bg-input/15",
              })}
            />
          }
        >
          <span className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" />
            {value || "No date"}
          </span>
        </PopoverTrigger>
        <PopoverContent align="start" aria-label="Choose date" className="w-auto p-2">
          <Calendar
            mode="single"
            timeZone="UTC"
            selected={dateFromValue(value)}
            defaultMonth={dateFromValue(value)}
            onSelect={(date) => {
              onChange(date?.toISOString().slice(0, 10) ?? "");
              setOpen(false);
            }}
          />
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
          >
            Clear date
          </Button>
        </PopoverContent>
      </Popover>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}
