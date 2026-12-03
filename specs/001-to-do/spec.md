# Feature specification: To-do

**Created**: 2026-11-29

**Updated**: 2026-12-02

**Status**: Implementation present; dedicated automated acceptance and release gates pending.

## Scope

Visitors manage one public shared task dataset at `/`. The server resets it at
00:00 and 12:00 UTC. There are no accounts, private task ownership, reminders,
recurrence, subtasks, drag ordering, or browser task persistence. Focus priority
can be changed here; the Focus page remains outside this feature.

## Journeys and acceptance scenarios

### See and create tasks

- An empty list shows a useful empty state and an Add task action; no sample
  tasks are inserted. Summary displays server completed/total counts and 0% for
  an empty dataset.
- Overview shows Today and Upcoming on desktop; below the large breakpoint only
  Today is visible in Overview. Explicit Today, Upcoming, Completed and All views
  each show their chosen section.
- Creating a valid task refreshes lists and global summary. Data persists on the
  server until reset. Overdue incomplete tasks belong to Today; undated
  incomplete tasks belong to All, outside Today and Upcoming.
- Load more appends cursor pages without duplicate IDs. Section badges describe
  loaded rows and indicate when more are available.

### Find and organize tasks

- Applied view, search and category are URL search parameters; the pathname
  remains `/`, and browser history restores criteria.
- Search applies on Enter or its confirm button. Clearing removes the applied
  search and keeps the field open. Blank search means no search.
- The category popover applies one category on Apply. All categories clears it.
  Draft selection alone does not change results.
- The global summary ignores list filters. Category loading failures stay in the
  category control with a retry for that resource.
- Creating a trimmed, unique category selects it in the task form. Duplicate,
  limit and request failures give actionable feedback; no category edit/delete exists.

### Edit and manage tasks

- Add opens an empty form. Edit opens its Sheet immediately and fetches current
  detail before displaying the same form with ready initial values.
- Title is trimmed and 1–160 characters; notes are trimmed plain text up to 2,000
  characters. Category is required in the form.
- Due date is optional and uses a UTC calendar date. Start/end must both exist
  or both be absent, require a date, and end later that same day. Clearing the
  date clears both times. Changing either time revalidates the pair.
- Completion/reopening and priority are row actions. Completed tasks leave Today
  and Upcoming and remain in All/Completed. Completing clears Focus priority;
  the server permits up to three incomplete priority tasks.
- Delete requires confirmation. Cancel preserves the task; success closes the
  editor and refreshes the data. Its modal overlays the editor.

### Recover from failures

- GET loading, empty, success and retry states stay in the component that owns
  that resource. Summary failures do not display a fabricated progress value.
- Actions show success/failure toasts. Field validation errors remain on the form;
  failures never count as successful writes.
- Updates/deletes send the displayed quoted version. Conflict and missing-resource
  mutation failures invalidate task data; the visitor reviews refreshed state and
  retries deliberately. Mutations are not automatically replayed.
- Reset is server-owned. A task removed by reset returns 404.
- Client UTC helpers format dates and label overdue rows using the browser clock
  at render time.
- Unexpected route/render failures use route error boundaries, separately from
  handled request failures.

## Quality and validation boundaries

Use the selected [design references](../../docs/design.md) in both themes and
desktop/mobile layouts, with accessible names, keyboard operation, focus and safe
areas. Images provide visual guidance, not data or new product behavior.

The implementation and available stories are not evidence that every acceptance
scenario has passed. [Verification](verification.md) records observed checks;
[quickstart](quickstart.md) lists remaining acceptance work. Automated integration,
browser, visual and accessibility expansion follows in the next test phase.
Formal HTTP types and version rules belong to [OpenAPI](../../openapi/minidesk.v1.json);
technical composition belongs to [plan](plan.md).
