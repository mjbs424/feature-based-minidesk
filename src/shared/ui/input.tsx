import { useId, type ComponentProps, type ReactNode } from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";

function Input({ className, ...props }: ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:bg-input/15",
        className,
      )}
      {...props}
    />
  );
}

type InputFieldProps = Omit<
  ComponentProps<typeof Input>,
  "id" | "aria-invalid" | "aria-describedby"
> & {
  id?: string;
  label: ReactNode;
  error?: string;
  wrapperClassName?: string;
  labelClassName?: string;
};

function InputField({
  id,
  label,
  error,
  required,
  disabled,
  wrapperClassName,
  labelClassName,
  ...props
}: InputFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;

  return (
    <Field data-invalid={Boolean(error)} data-disabled={disabled} className={wrapperClassName}>
      <FieldLabel htmlFor={fieldId} className={labelClassName}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </FieldLabel>
      <Input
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

export { Input, InputField };
