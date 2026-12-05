# Code inventory

Use the headings to locate a relevant category, then read only that section and
the entries needed for the task. Skip unrelated categories; do not load or retain
the whole inventory in working context as it grows. Open linked source or stories
only when the selected item's implementation, props, or variants matter. This
index describes existing code, not planned behavior or full API contracts.

Update only affected entries in the same change when an item is added, renamed,
moved, materially changed, or removed. Keep descriptions short. Generated code is
grouped by public entry point because its internals change with regeneration.
For UI selection rules see [UI development](ui.md); for ownership boundaries see
[architecture](architecture.md).

## Shared UI primitives (`src/shared/ui`)

| Name                                                           | Purpose                                                                          | Source                                                                                               |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Button`, `buttonVariants`                                     | Accessible button and its visual variant/size definitions, including icon sizes. | [button.tsx](../src/shared/ui/button.tsx), [button-variants.ts](../src/shared/ui/button-variants.ts) |
| `Card`, `CardContent`                                          | Surface container and padded content.                                            | [card.tsx](../src/shared/ui/card.tsx)                                                                |
| `Field`, `FieldLabel`, `FieldError`                            | Shared shadcn form field layout, label, and validation message.                  | [field.tsx](../src/shared/ui/field.tsx)                                                              |
| `Input`, `InputField`                                          | Base text input and labeled, error-aware input composition.                      | [input.tsx](../src/shared/ui/input.tsx)                                                              |
| `RadioGroup`, `RadioGroupItem`                                 | Accessible single-choice radio controls.                                         | [radio-group.tsx](../src/shared/ui/radio-group.tsx)                                                  |
| `Textarea`, `TextareaField`                                    | Base multiline input and labeled, error-aware textarea composition.              | [textarea.tsx](../src/shared/ui/textarea.tsx)                                                        |
| `Sheet`, `SheetTrigger`, `SheetClose`, `SheetContent`          | Open, trigger, dismiss, and position a dialog-style panel.                       | [sheet.tsx](../src/shared/ui/sheet.tsx)                                                              |
| `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription` | Structure and label sheet content.                                               | [sheet.tsx](../src/shared/ui/sheet.tsx)                                                              |
| `Skeleton`                                                     | Shared loading placeholder with shadcn styling.                                  | [skeleton.tsx](../src/shared/ui/skeleton.tsx)                                                        |
| `Calendar`                                                     | UTC date selection in the task form.                                             | [calendar.tsx](../src/shared/ui/calendar.tsx)                                                        |
| `DateInput`                                                    | Reusable UTC date picker built from a popover and calendar.                      | [date-input.tsx](../src/shared/ui/date-input.tsx)                                                    |
| `TimeInput`                                                    | Reusable labeled time selector with disabled and validation states.              | [time-input.tsx](../src/shared/ui/time-input.tsx)                                                    |
| `Popover`, `PopoverTrigger`, `PopoverContent`                  | Floating task controls and action menu.                                          | [popover.tsx](../src/shared/ui/popover.tsx)                                                          |
| `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`       | Category, filter, and time selection.                                            | [select.tsx](../src/shared/ui/select.tsx)                                                            |
| `Dialog` and `AlertDialog` compositions                        | Category creation and destructive confirmation.                                  | [dialog.tsx](../src/shared/ui/dialog.tsx), [alert-dialog.tsx](../src/shared/ui/alert-dialog.tsx)     |
| `Toaster`                                                      | Shared Sonner toast surface styled with semantic theme tokens.                   | [sonner.tsx](../src/shared/ui/sonner.tsx)                                                            |

Each listed shared control has a `*.stories.tsx` file under `tests/stories/shared/ui/`. Form fields use
shadcn's Field pattern and Base UI primitives.

## Shared compositions (`src/shared/components`)

| Name            | Purpose                                                                                    | Source                                                          |
| --------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `PageCard`      | Shared page content surface and heading/text spacing.                                      | [PageCard.tsx](../src/shared/components/PageCard.tsx)           |
| `PageHeader`    | Shared page title, subtitle, and right-side content layout.                                | [PageHeader.tsx](../src/shared/components/PageHeader.tsx)       |
| `RouteFailure`  | Root and To-do route render-error recovery UI.                                             | [RouteFailure.tsx](../src/shared/components/RouteFailure.tsx)   |
| `ConfirmDialog` | Reusable confirmation dialog with caller-owned content and action.                         | [ConfirmDialog.tsx](../src/shared/components/ConfirmDialog.tsx) |
| `ErrorMessage`  | Shared inline, page, or panel request error with optional retry action and custom classes. | [ErrorMessage.tsx](../src/shared/components/ErrorMessage.tsx)   |

The [PageCard](../tests/stories/shared/components/PageCard.stories.tsx) and
[PageHeader](../tests/stories/shared/components/PageHeader.stories.tsx) stories show
responsive and theme examples.

## App composition and theme (`src/app`)

| Name                                                                        | Purpose                                                                               | Source                                   |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------- |
| `AppShell`, `AppShellContent`                                               | Production shell theme binding and reusable shell view.                               | [AppShell.tsx](../src/app/AppShell.tsx)  |
| `Brand`, `ThemeButton`, `NavigationLink`, `NavigationPanel`, `MobileHeader` | Private shell pieces for branding, theme action, navigation, and mobile header.       | [AppShell.tsx](../src/app/AppShell.tsx)  |
| `useTheme`                                                                  | Read, apply, and switch the system-aware light/dark theme.                            | [theme.ts](../src/app/theme.ts)          |
| `theme-init.js`                                                             | Apply the saved or system theme before the app renders.                               | [theme-init.js](../public/theme-init.js) |
| `storedTheme`, `systemTheme`, `currentTheme`, `applyTheme`                  | Private helpers for saved preference, OS preference, effective theme, and DOM update. | [theme.ts](../src/app/theme.ts)          |
| `router`                                                                    | TanStack Router instance built from the generated route tree.                         | [router.tsx](../src/app/router.tsx)      |
| `queryClient` and bootstrap                                                 | One Query client, providers, and React mount.                                         | [main.tsx](../src/app/main.tsx)          |

The [shell stories](../tests/stories/app/AppShell.stories.tsx) show desktop/mobile and
light/dark examples. [index.html](../index.html) loads the short theme script
before React renders.

## Routes and feature pages

| Name                                                      | Purpose                                              | Source                                                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Root `Route`                                              | App shell and unmatched-route page.                  | [__root.tsx](../src/routes/__root.tsx)                                                                                   |
| `/` `Route`, `ToDoPage`                                   | Live task list, filters, summary, and task actions.  | [route](../src/routes/index.tsx), [page](../src/features/to-do/ToDoPage.tsx)                                             |
| `/expenses` `Route`, `ExpensesPage`                       | Expenses URL and coming-soon page.                   | [route](../src/routes/expenses.tsx), [page](../src/features/expenses/ExpensesPage.tsx)                                   |
| `/focus` `Route`, `FocusPage`                             | Focus URL and coming-soon page.                      | [route](../src/routes/focus.tsx), [page](../src/features/focus/FocusPage.tsx)                                            |
| `/real-user-monitoring` `Route`, `RealUserMonitoringPage` | Monitoring URL and coming-soon page.                 | [route](../src/routes/real-user-monitoring.tsx), [page](../src/features/real-user-monitoring/RealUserMonitoringPage.tsx) |
| `NotFoundPage`                                            | Unknown-route message and return link.               | [NotFoundPage.tsx](../src/features/not-found/NotFoundPage.tsx)                                                           |
| `routeTree`                                               | Generated TanStack Router tree; do not edit by hand. | [routeTree.gen.ts](../src/routes/routeTree.gen.ts)                                                                       |

The To-do [implementation plan](../specs/001-to-do/plan.md) describes composition;
[UI guidance](ui.md#forms-and-action-feedback) owns reusable form/error conventions.

| Entry point                                                                                                                                                                                           | Responsibility                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| [ToDoAdd](../src/features/to-do/components/ToDoAdd.tsx), [ToDoEdit](../src/features/to-do/components/ToDoEdit.tsx)                                                                                    | Create/edit Sheet, mutation, notifications and footer actions. |
| [ToDoUpsert](../src/features/to-do/components/ToDoUpsert.tsx), [loading](../src/features/to-do/components/ToDoUpsertLoading.tsx)                                                                      | Shared form and lazy-loading skeleton.                         |
| [ToDoCategoryField](../src/features/to-do/components/ToDoCategoryField.tsx), [ToDoNewCategory](../src/features/to-do/components/ToDoNewCategory.tsx)                                                  | Form category data/selection and one-field creation dialog.    |
| [ToDoDelete](../src/features/to-do/components/ToDoDelete.tsx)                                                                                                                                         | Deletion mutation and shared confirmation.                     |
| [ToDoFilters](../src/features/to-do/components/ToDoFilters.tsx), [search](../src/features/to-do/components/ToDoSearchFilter.tsx), [category](../src/features/to-do/components/ToDoCategoryFilter.tsx) | View and applied search/single-category controls.              |
| [ToDoCompletionSummary](../src/features/to-do/components/ToDoCompletionSummary.tsx)                                                                                                                   | Independent global counts, skeleton and retry.                 |
| [ToDoSection](../src/features/to-do/components/ToDoSection.tsx), [ToDoRow](../src/features/to-do/components/ToDoRow.tsx)                                                                              | Resource-local list states, pagination and row actions.        |
| [Search hook](../src/features/to-do/hooks/use-to-do-search-params.ts), [schema](../src/features/to-do/schemas/to-do.schema.ts), [types](../src/features/to-do/services/to-do.types.ts)                | URL criteria, validation and feature types.                    |
| [Data hooks](../src/features/to-do/services/to-do.hooks.ts), [service](../src/features/to-do/services/to-do.service.ts), [paths](../src/features/to-do/services/to-do.endpoints.ts)                   | Queries, mappings, mutations and requests.                     |
| [Date helpers](../src/features/to-do/utils/to-do-date.ts), [error text](../src/features/to-do/utils/to-do-error-text.ts), [toast adapter](../src/features/to-do/utils/to-do-toast.ts)                 | UTC display/date and feature notification messages.            |

Feature stories are in [stories](../tests/stories/to-do/), with
[fixtures](../tests/fixtures/to-do/to-do-story-fixtures.ts) isolated
from production data. Global client middleware lives in
[shared API](../src/shared/api/api-client.ts).

## API and utilities

| Name                              | Purpose                                                                     | Source                                                         |
| --------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Generated `client`                | Shared typed HTTP transport.                                                | [client.gen.ts](../src/shared/api/generated/client.gen.ts)     |
| API client and `ApiError`         | Generated client defaults and global transport error handling.              | [api-client.ts](../src/shared/api/api-client.ts)               |
| Generated SDK functions and types | Typed API operations and models; inspect the entry point for current names. | [index.ts](../src/shared/api/generated/index.ts)               |
| `cn`                              | Installed class-name merger used by UI primitives.                          | `cn` package; there is no local `src/shared/lib/utils` module. |
| Global tokens and Tailwind entry  | Shared light/dark semantic colors and base styles.                          | [index.css](../src/styles/index.css)                           |
| `ThemePreview`                    | Storybook light/dark decorator and root theme synchronization.              | [ThemePreview.jsx](../.storybook/ThemePreview.jsx)             |
| `StoryThemeContext`               | Shares the Storybook toolbar theme with the shell story control.            | [theme.ts](../src/app/theme.ts)                                |

Generated SDK operations available to feature services (the current To-do service
uses the generated client methods directly):

| Area       | Operations                                                                                                                                                    | Purpose                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Categories | `listTaskCategories`, `createTaskCategory`, `listExpenseCategories`, `createExpenseCategory`                                                                  | Task and expense category access.               |
| Tasks      | `listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`, `getTaskSummary`                                                                            | Task records and summary.                       |
| Expenses   | `listExpenses`, `getExpense`, `createExpense`, `updateExpense`, `deleteExpense`, `getExpenseSummary`, `getExpenseCategoriesSummary`, `getBudget`, `putBudget` | Expense records, summaries, and monthly budget. |
| Focus      | `getActiveFocus`, `getPriorityTasks`, `listFocusSessions`, `startFocus`, `pauseFocus`, `resumeFocus`, `finishFocus`, `discardFocus`, `getFocusSummary`        | Focus session lifecycle and summary.            |
| Monitoring | `ingestRumEvents`, `getRumOverview`                                                                                                                           | Monitoring event intake and overview.           |

The To-do utility modules are listed above. `src/shared/lib` and
`src/shared/hooks` currently have no handwritten modules; add one only when a
genuinely shared need exists.

## Backend and local tooling

These modules exist in the same repository but are not frontend imports:

| Module                                                                                                                                                               | Purpose                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [API entry](../api/minidesk/v1.ts), [app.ts](../server/minidesk/app.ts)                                                                                              | Vercel entry and request dispatch (`handle`).                                |
| [tasks.ts](../server/minidesk/tasks.ts), [expenses.ts](../server/minidesk/expenses.ts), [focus.ts](../server/minidesk/focus.ts), [rum.ts](../server/minidesk/rum.ts) | Feature HTTP operations for tasks, expenses, focus sessions, and monitoring. |
| [http.ts](../server/minidesk/http.ts), [errors.ts](../server/minidesk/errors.ts)                                                                                     | Request validation, response helpers, idempotency, limits, and HTTP errors.  |
| [store.ts](../server/minidesk/store.ts), [model.ts](../server/minidesk/model.ts)                                                                                     | Database state/transactions and domain models.                               |
| [openapi/generate.mjs](../openapi/generate.mjs)                                                                                                                      | Build and check the OpenAPI document and generated client.                   |
| [scripts/](../scripts/)                                                                                                                                              | Local API/migration, Vercel packaging, and deployment compatibility helpers. |

Backend function groups for navigation: `tasks.ts` exports `categories`,
`taskSummary`, `taskList`, `taskItem`, `createTask`, and `priorityTasks`;
`expenses.ts` exports `expenseList`, `createExpense`, `expenseItem`,
`expenseSummary`, `expenseCategoriesSummary`, and `budgetItem`; `focus.ts`
exports `reconcile`, `active`, `start`, `action`, `discard`, `sessions`, and
`summary`; `rum.ts` exports `ingest` and `overview`. Request helpers in
`http.ts` are `ok`, `created`, `noContent`, `only`, `text`, `optionalText`,
`boolean`, `integer`, `date`, `month`, `time`, `query`, `requiredQuery`,
`requireVersion`, `getById`, `parsePage`, `readBody`,
`idempotent`, and `rateLimit`; `errors.ts` supplies `bad`, `missing`, and
`conflict`. Storage/model helpers are `withState`, `newState`, `windowStart`,
and `nextReset`. See [backend.md](backend.md) for backend behavior and
[api.md](api.md) for the frontend HTTP contract.

## Installed UI and app tools

| Tool                                                  | Use                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------ |
| React, TypeScript, Vite+                              | Components, types, development/build/check commands.                     |
| Tailwind CSS 4, `@tailwindcss/vite`, `tw-animate-css` | Utility styling, Vite integration, and animation utilities.              |
| shadcn CLI, Base UI, `class-variance-authority`, `cn` | Install UI primitives, accessible behavior, variants, and class merging. |
| Lucide React                                          | Icons.                                                                   |
| Storybook, accessibility addon                        | Inspect component variants and accessibility findings.                   |
| React Hook Form, Zod, resolvers                       | Own form state and validate task/category input.                         |
| TanStack Router, TanStack Query                       | Routes and server-state infrastructure.                                  |
| Hey API OpenAPI TypeScript generator                  | Regenerate the typed client, SDK, and models.                            |

Use the actual dependency versions in [package.json](../package.json) when a
version matters; this index records capabilities, not a second version list.
