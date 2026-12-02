# To-do HTTP mapping

[OpenAPI](../../../openapi/minidesk.v1.json) owns HTTP schemas and operation IDs.
The frontend service uses the generated client's data-returning methods with
relative paths from `to-do.endpoints.ts`.

| Journey                         | OpenAPI operation                          | Frontend handling                                                                                  |
| ------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| List/search/category/pagination | `listTasks`                                | List hook keys by view and filters, requests 20 records per page and passes cursors/abort signals. |
| Global progress                 | `getTaskSummary`                           | Independent summary hook; never counted from loaded rows.                                          |
| Categories                      | `listTaskCategories`, `createTaskCategory` | Shared query cache; create selects the returned category in the form.                              |
| Create                          | `createTask`                               | Mutation hook converts form draft to API input.                                                    |
| Edit/detail                     | `getTask`, `updateTask`                    | Detail hook supplies original task and form defaults; PATCH uses its quoted version.               |
| Completion/priority             | `updateTask`                               | Row sends a partial patch with quoted version.                                                     |
| Delete                          | `deleteTask`                               | Confirmation invokes DELETE with quoted version; successful 204 resolves without data.             |

The server chooses the active generation. Requests for deleted/reset records
return 404; stale resource versions return 409 `CONFLICT`.

The shared client normalizes errors; the feature toast adapter formats action
errors, while GET states use the feature error text. Form field errors retain
their field map. Successful writes invalidate the task query family; conflict
and missing-resource write failures invalidate it too.

See [API guidance](../../../docs/api.md) for base URL and transport ownership.
