import type { ComponentProps } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";

function RadioGroup<Value>({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive<Value>>) {
  return <RadioGroupPrimitive className={cn("flex flex-col gap-1", className)} {...props} />;
}

function RadioGroupItem({ className, ...props }: ComponentProps<typeof Radio.Root>) {
  return (
    <Radio.Root
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background text-primary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Radio.Indicator className="flex items-center justify-center data-unchecked:hidden before:size-2 before:rounded-full before:bg-current" />
    </Radio.Root>
  );
}

export { RadioGroup, RadioGroupItem };
