import type { ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";

export function RouteFailure({
  reset,
  title = "This page could not load",
}: ErrorComponentProps & { title?: string }) {
  return (
    <Card role="alert" className="mx-auto my-8 max-w-xl space-y-4 p-8">
      <AlertTriangle aria-hidden="true" className="size-8 text-destructive" />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-muted-foreground">
        An unexpected page error occurred. Your last change may not have been saved.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={reset}>
          <RefreshCw aria-hidden="true" /> Try again
        </Button>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload app
        </Button>
      </div>
    </Card>
  );
}
