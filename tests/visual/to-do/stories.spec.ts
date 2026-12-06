import { compareDocumentedStories } from "../../fixtures/shared/visual-stories";

compareDocumentedStories(
  ["to-do-"],
  [
    "to-do-add-task--open",
    "to-do-add-task--empty-title-validation",
    "to-do-add-task--server-field-error",
  ],
);
