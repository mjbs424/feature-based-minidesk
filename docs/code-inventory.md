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

| Name                                                           | Purpose                                                                          | Source                                    |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------- |
| `Button`, `buttonVariants`                                     | Accessible button and its visual variant/size definitions, including icon sizes. | [button.tsx](../src/shared/ui/button.tsx) |
| `Card`, `CardContent`                                          | Surface container and padded content.                                            | [card.tsx](../src/shared/ui/card.tsx)     |
| `Sheet`, `SheetTrigger`, `SheetClose`, `SheetContent`          | Open, trigger, dismiss, and position a dialog-style panel.                       | [sheet.tsx](../src/shared/ui/sheet.tsx)   |
| `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription` | Structure and label sheet content.                                               | [sheet.tsx](../src/shared/ui/sheet.tsx)   |

The matching `*.stories.tsx` files beside these primitives show their available
variants and interactions. Button and Sheet use shadcn's Base UI components.

## Shared compositions (`src/shared/components`)

| Name       | Purpose                                               | Source                                                |
| ---------- | ----------------------------------------------------- | ----------------------------------------------------- |
| `PageCard` | Shared page content surface and heading/text spacing. | [PageCard.tsx](../src/shared/components/PageCard.tsx) |

Its [story](../src/shared/components/PageCard.stories.tsx) shows responsive and
theme examples.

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

The [shell stories](../src/app/AppShell.stories.tsx) show desktop/mobile and
light/dark examples. [index.html](../index.html) loads the short theme script
before React renders.

## Routes and feature pages

| Name                                                      | Purpose                                              | Source                                                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Root `Route`                                              | App shell and unmatched-route page.                  | [__root.tsx](../src/routes/__root.tsx)                                                                                   |
| `/` `Route`, `ToDoPage`                                   | To-do URL and coming-soon page.                      | [route](../src/routes/index.tsx), [page](../src/features/to-do/ToDoPage.tsx)                                             |
| `/expenses` `Route`, `ExpensesPage`                       | Expenses URL and coming-soon page.                   | [route](../src/routes/expenses.tsx), [page](../src/features/expenses/ExpensesPage.tsx)                                   |
| `/focus` `Route`, `FocusPage`                             | Focus URL and coming-soon page.                      | [route](../src/routes/focus.tsx), [page](../src/features/focus/FocusPage.tsx)                                            |
| `/real-user-monitoring` `Route`, `RealUserMonitoringPage` | Monitoring URL and coming-soon page.                 | [route](../src/routes/real-user-monitoring.tsx), [page](../src/features/real-user-monitoring/RealUserMonitoringPage.tsx) |
| `NotFoundPage`                                            | Unknown-route message and return link.               | [NotFoundPage.tsx](../src/features/not-found/NotFoundPage.tsx)                                                           |
| `routeTree`                                               | Generated TanStack Router tree; do not edit by hand. | [routeTree.gen.ts](../src/routes/routeTree.gen.ts)                                                                       |

Feature hooks, endpoint/service modules, schemas, and feature utilities do not
exist in the frontend yet. Add them only with a real feature operation.

## API and utilities

| Name                              | Purpose                                                                     | Source                                                         |
| --------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Generated `client`                | Shared typed HTTP transport.                                                | [client.gen.ts](../src/shared/api/generated/client.gen.ts)     |
| Generated SDK functions and types | Typed API operations and models; inspect the entry point for current names. | [index.ts](../src/shared/api/generated/index.ts)               |
| `cn`                              | Installed class-name merger used by UI primitives.                          | `cn` package; there is no local `src/shared/lib/utils` module. |
| Global tokens and Tailwind entry  | Shared light/dark semantic colors and base styles.                          | [index.css](../src/styles/index.css)                           |
| `ThemePreview`                    | Storybook light/dark decorator and root theme synchronization.              | [ThemePreview.jsx](../.storybook/ThemePreview.jsx)             |
| `StoryThemeContext`               | Shares the Storybook toolbar theme with the shell story control.            | [StoryThemeContext.ts](../src/app/StoryThemeContext.ts)        |

Generated SDK operations are available but no feature page calls them yet:

| Area                | Operations                                                                                                                                                    | Purpose                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Demo and categories | `getDemo`, `listTaskCategories`, `createTaskCategory`, `listExpenseCategories`, `createExpenseCategory`                                                       | Dataset context and category access.            |
| Tasks               | `listTasks`, `getTask`, `createTask`, `updateTask`, `deleteTask`, `getTaskSummary`                                                                            | Task records and summary.                       |
| Expenses            | `listExpenses`, `getExpense`, `createExpense`, `updateExpense`, `deleteExpense`, `getExpenseSummary`, `getExpenseCategoriesSummary`, `getBudget`, `putBudget` | Expense records, summaries, and monthly budget. |
| Focus               | `getActiveFocus`, `getPriorityTasks`, `listFocusSessions`, `startFocus`, `pauseFocus`, `resumeFocus`, `finishFocus`, `discardFocus`, `getFocusSummary`        | Focus session lifecycle and summary.            |
| Monitoring          | `ingestRumEvents`, `getRumOverview`                                                                                                                           | Monitoring event intake and overview.           |

`src/shared/lib`, `src/shared/hooks`, and feature-level utility folders have no
handwritten modules yet.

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
`requireDataset`, `requireVersion`, `getById`, `parsePage`, `readBody`,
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
| TanStack Router, TanStack Query                       | Routes and server-state infrastructure.                                  |
| Hey API OpenAPI TypeScript generator                  | Regenerate the typed client, SDK, and models.                            |

Use the actual dependency versions in [package.json](../package.json) when a
version matters; this index records capabilities, not a second version list.
