import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "cn";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-28 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:bg-input/15",
        className,
      )}
      {...props}
    />
  );
}

type TextareaFieldProps = Omit<
  ComponentProps<typeof Textarea>,
  "id" | "aria-invalid" | "aria-describedby"
> & {
  id?: string;
  label: ReactNode;
  error?: string;
};

function TextareaField({ id, label, error, required, disabled, ...props }: TextareaFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <Field data-invalid={Boolean(error)} data-disabled={disabled}>
      <FieldLabel htmlFor={fieldId}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </FieldLabel>
      <Textarea
        {...props}
        id={fieldId}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
}

export { Textarea, TextareaField };
