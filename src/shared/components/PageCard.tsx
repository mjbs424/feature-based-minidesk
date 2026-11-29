import type { PropsWithChildren } from "react";
import { Card, CardContent } from "@/shared/ui/card";

export function PageCard({ children }: PropsWithChildren) {
  return (
    <section>
      <Card className="w-full gap-0 py-0 shadow-[var(--surface-shadow)]">
        <CardContent className="p-6 md:p-10 [&>h1]:text-4xl [&>h1]:leading-tight [&>h1]:font-bold [&>h1]:tracking-tight [&>p]:mt-4 [&>p]:text-muted-foreground lg:[&>h1]:text-5xl">
          {children}
        </CardContent>
      </Card>
    </section>
  );
}
