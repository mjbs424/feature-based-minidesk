import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/shared/ui/button";

const errorMessageVariants = cva("text-sm text-destructive", {
  variants: {
    variant: {
      inline:
        "mx-6 mt-4 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3",
      panel: "flex min-h-0 flex-1 flex-col items-start gap-3 px-6 py-4",
      page: "flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3",
    },
  },
  defaultVariants: { variant: "inline" },
});

export function ErrorMessage({
  message,
  onRetry,
  variant = "inline",
  className,
}: {
  message: string;
  onRetry?: () => void;
  variant?: VariantProps<typeof errorMessageVariants>["variant"];
  className?: string;
}) {
  return (
    <div role="alert" className={cn(errorMessageVariants({ variant }), className)}>
      <span className="flex items-center gap-2">
        <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
        {message}
      </span>
      {onRetry && (
        <Button type="button" variant="outline" onClick={onRetry}>
          <RefreshCw aria-hidden="true" /> Retry
        </Button>
      )}
    </div>
  );
}
