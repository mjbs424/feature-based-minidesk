# To-do data model

Canonical HTTP field types and optionality are in [OpenAPI](../../openapi/minidesk.v1.json); this file maps the fields to frontend behavior. The server remains authoritative.

| Entity.field                       | Constraint and use                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------- |
| Task.id                            | Opaque string; never parsed by client                                                       |
| Task.title                         | Required, 1–160 characters; plain text                                                      |
| Task.notes                         | Nullable plain text, at most 2,000 characters                                               |
| Task.categoryId                    | Existing task category ID, defaults to `other` on create                                    |
| Task.dueDate                       | Nullable `YYYY-MM-DD` UTC date                                                              |
| Task.startTime, Task.endTime       | Both null or both `HH:mm`; require dueDate; end later on same UTC date                      |
| Task.isCompleted, Task.completedAt | Boolean and nullable server-owned UTC timestamp; completion/reopening sets/clears timestamp |
| Task.isFocusPriority               | Boolean; at most three incomplete tasks are selected; completion clears priority            |
| Task.createdAt, Task.updatedAt     | Server-owned UTC instants                                                                   |
| Task.version                       | Positive integer; used as quoted `If-Match` for updates/deletes                             |
| Category.id                        | Stable built-in ID or opaque temporary custom ID                                            |
| Category.label                     | Custom label trims to 1–40 characters, unique case-insensitively within task categories     |
| Category.isDefault                 | Boolean; built-ins first, custom labels alphabetically                                      |
| TaskSummary.today                  | Nonnegative server-derived Today count                                                      |
| TaskSummary.upcoming               | Nonnegative server-derived Upcoming count                                                   |
| TaskSummary.completed              | Nonnegative server-derived Completed count                                                  |
| TaskSummary.total                  | Nonnegative server-derived total; progress is completed/total, 0 if total is 0              |
| TaskList.items                     | Array of server-returned tasks for the current page                                         |
| TaskList.nextCursor                | Opaque nullable continuation for the same filters and generation                            |

Search length is 1–160 characters when supplied. The server owns task persistence and the shared generation.

`TaskDraft` is the form's schema-derived input type: nullable API text/schedule
values become empty strings for controlled fields. The detail hook returns this
draft alongside the original versioned Task; mutation hooks map empty optional
strings back to null. Task and generated API types keep their HTTP names even
though feature component and module filenames use the ToDo/to-do prefix.
