# Implementation plan: To-do

**Updated**: 2026-12-02

**State**: Feature implementation present; automated test ecosystem and release verification remain open.

**Scope**: Phase 1 in [feature delivery](../../docs/feature-delivery.md).

## Current composition

The root route validates search parameters and renders `ToDoPage` inside the shared
app shell. The page composes `PageHeader`, `ToDoCompletionSummary`,
`ToDoFilters`, and `ToDoSection`. Overview displays Today and desktop Upcoming;
explicit views display one section.

- The URL owns applied `view`, `q`, and one `categoryId`.
  `hooks/use-to-do-search-params.ts` reads and updates them through TanStack Router.
- Sections fetch their lists and category labels. Cursor pages are flattened and
  deduplicated by task ID. Badges show loaded records, with `+` when more exist.
- Summary fetches global server counts independently of filters. Loading uses
  skeletons; failed summary requests offer retry without rendering fake progress.
- Rows own completion and priority mutations. Edit opens immediately, closes its
  action popover, and shows loading while detail and the lazy form load.
- Category filtering has one draft selection and Apply. Search keeps a local
  draft until submit; clearing removes the applied query and keeps the field open.

## Forms and actions

`ToDoAdd` and `ToDoEdit` own Sheet state, mutation submission, notifications,
and footer buttons. Both lazy-load `ToDoUpsert`, with `ToDoUpsertLoading` as
fallback. The form owns React Hook Form state and Zod validation. Its generated
form ID connects footer submit buttons outside the form; readiness enables submit
after the lazy form mounts.

`useTaskDetail` selects both the original versioned task and form-ready
`defaultValues`. Mutation hooks convert form strings to nullable API values;
row updates may supply partial patches.
`ToDoCategoryField` owns category reads and their loading/error UI.
`ToDoNewCategory` uses the enclosing React Hook Form context to select its newly
created category; its one-field dialog uses local state and simple validation.
`ToDoDelete` owns deletion and uses the shared confirmation composition.

Reusable form and error conventions live in [UI development](../../docs/ui.md);
folder and naming rules live in [architecture](../../docs/architecture.md).
Do not reproduce those rules in each feature plan.

## Data boundary

Services combine relative endpoint paths and generated HTTP types with the shared
client. The transport owns base configuration, response unwrapping, and error
normalization. To-do hooks own query keys, abortable reads, mapping and mutation
invalidation. Successful mutations invalidate the task query family; conflict and
missing-resource mutation errors also invalidate it. Reads set `retry: false`.
The server owns reset/generation selection.
Quoted task versions remain required for updates and deletes.

See [API mapping](contracts/api-mapping.md) for operation ownership and
[API guidance](../../docs/api.md) for the cross-feature transport contract.
The local UTC date helper reads the browser clock during render.

## Test and delivery follow-up

Existing Node checks and buildable shared/feature stories are present. The next
commissioned phase will select and configure the Storybook-centered test ecosystem.
Vitest/RTL, MSW, Playwright, automated accessibility and visual baselines described
during planning are candidates, not installed or final choices. Integration and
browser write journeys require disposable local data; public Preview/production
checks stay read-only.

[Tasks](tasks.md) distinguishes implemented work and pending tests. [Verification](verification.md) owns evidence and limitations;
[quickstart](quickstart.md) owns the acceptance runbook.
