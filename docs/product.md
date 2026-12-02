# Product direction

MiniDesk is a small, feature-based React application with four pages: To-do, Expenses, Focus, and Real-user monitoring. To-do at `/` implements task management; the remaining pages are coming-soon. The design images in `public/` guide all four features; they do not establish acceptance evidence.

The [product blueprint](product-api-frontend-blueprint.md) owns cross-feature rules, including the 12-hour shared-data reset. Approved To-do behavior lives in its [feature spec](../specs/001-to-do/spec.md). The [OpenAPI document](../openapi/minidesk.v1.json) defines HTTP shapes. [Feature delivery](feature-delivery.md) owns project phases; frontend feature work does not inspect backend implementation. Other features receive Spec Kit artifacts when commissioned.

| Area                 | User purpose                               | Scope known now                                                                                                                                                         |
| -------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| To-do                | See and organize tasks and their progress. | The blueprint defines task CRUD, categories, filters, priority, and API data. The per-feature Spec Kit artifacts still need to be produced.                             |
| Expenses             | Review spending and understand a budget.   | The blueprint defines USD expenses, categories, a temporary monthly budget, aggregation, and API data. The per-feature Spec Kit artifacts still need to be produced.    |
| Focus                | Start a focus session and review progress. | The blueprint defines one shared 25-minute timer, optional linked-task completion, history, and API data. The per-feature Spec Kit artifacts still need to be produced. |
| Real-user monitoring | Monitor site performance and page views.   | The blueprint defines non-personal event collection and aggregate display. The per-feature Spec Kit artifacts still need to be produced.                                |

Implement a frontend feature from its approved per-feature spec, using the blueprint for cross-feature rules and OpenAPI for remote data. Do not use image text or illustrative numbers as live data. Record journeys, loading/empty/error/success states, keyboard/mobile behavior and acceptance evidence. To-do artifacts live in `specs/001-to-do/`; create later feature artifacts under `specs/<feature>/` as described in [documentation.md](documentation.md). Selectable phases and prerequisites are in [feature-delivery.md](feature-delivery.md).

Research reports inform planning; they are not approved feature specifications.
