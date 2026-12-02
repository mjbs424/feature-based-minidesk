import { Toaster as SonnerToaster, type ToasterProps } from "sonner";
import { cn } from "cn";

export function Toaster({ className, ...props }: ToasterProps) {
  return (
    <SonnerToaster
      data-slot="sonner"
      className={cn("toaster group", className)}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:border-border group-[.toaster]:bg-card group-[.toaster]:text-card-foreground group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          error: "group-[.toast]:border-destructive/50 group-[.toast]:text-destructive",
        },
      }}
      {...props}
    />
  );
}
