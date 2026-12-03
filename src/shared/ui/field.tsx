import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";

function Field({ className, ...props }: ComponentProps<"div"> & { "data-invalid"?: boolean }) {
  return (
    <div
      data-slot="field"
      role="group"
      className={cn("group/field flex w-full flex-col gap-2", className)}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="field-label"
      className={cn(
        "flex items-center gap-1 text-sm leading-none font-medium group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldError({
  className,
  children,
  ...props
}: ComponentProps<"p"> & { children?: ReactNode }) {
  if (!children) return null;

  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn("text-sm text-destructive", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export { Field, FieldError, FieldLabel };
