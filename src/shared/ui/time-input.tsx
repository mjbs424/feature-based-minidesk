import { useId, type ReactNode } from "react";
import { Clock3 } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

type TimeInputProps = {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: readonly string[];
  error?: string;
  disabled?: boolean;
};

function TimeInput({ label, value, onChange, onBlur, options, error, disabled }: TimeInputProps) {
  const id = useId();
  const availableOptions = timeOptions(value, options);

  return (
    <Field data-invalid={Boolean(error)} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        value={value || "none"}
        onValueChange={(next) => onChange(next === "none" ? "" : String(next))}
      >
        <SelectTrigger
          id={id}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
          className="h-11 w-full bg-background dark:bg-input/15"
        >
          <Clock3 aria-hidden="true" className="size-4 text-muted-foreground" />
          <SelectValue>{value || "No time"}</SelectValue>
        </SelectTrigger>
        <SelectContent side="top" alignItemWithTrigger={false}>
          <SelectItem value="none">No time</SelectItem>
          {availableOptions.map((time) => (
            <SelectItem value={time} key={time}>
              {time}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}

function timeOptions(value: string, options: readonly string[]): readonly string[] {
  if (!value || options.includes(value)) return options;
  return [value, ...options];
}

export { TimeInput };
