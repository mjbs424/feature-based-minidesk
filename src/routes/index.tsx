import { createFileRoute } from "@tanstack/react-router";
import { ToDoPage } from "../features/to-do/ToDoPage.tsx";
import { toDoSearchSchema } from "../features/to-do/schemas/to-do.schema.ts";
import { RouteFailure } from "../shared/components/RouteFailure.tsx";

export const Route = createFileRoute("/")({
  validateSearch: toDoSearchSchema,
  component: ToDoPage,
  errorComponent: (props) => <RouteFailure {...props} title="To-do could not render" />,
});
