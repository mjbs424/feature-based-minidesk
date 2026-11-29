import { Link } from "@tanstack/react-router";
import { PageCard } from "@/shared/components/PageCard";

export function NotFoundPage() {
  return (
    <PageCard>
      <h1>Page not found</h1>
      <p>We could not find the page you requested.</p>
      <Link
        className="mt-8 inline-block text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
        to="/"
      >
        Back to To-do
      </Link>
    </PageCard>
  );
}
