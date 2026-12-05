# Tasks: frontend testing system

Each task lists its prerequisite and observable acceptance evidence.

| ID  | Prerequisite | Task and owned paths                                                                                | Acceptance evidence                                      |
| --- | ------------ | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| T01 | None         | Preserve checkout and inventory source, research, stories and tests; `specs/002-frontend-testing/*` | Baseline, exceptions and test matrix recorded            |
| T02 | T01          | Centralize stories and tooling tests; `tests/stories`, `tests/tooling`, Storybook config, TS config | Storybook build and existing suites pass                 |
| T03 | T02          | Add unit/integration and MSW fixtures by owner; `tests/unit`, `tests/integration`                   | Behavioral assertions and full-source coverage report    |
| T04 | T02          | Document every authored visual component and key states; `tests/stories`                            | Autodocs, Controls, Interactions and a11y pass           |
| T05 | T03          | Real API E2E with isolated DB; `tests/e2e`, `tests/a11y`, `tests/fixtures/app`, Playwright config   | Three-browser run, no external writes, traces on failure |
| T06 | T04          | Story and page visual baselines by owner; `tests/visual`, visual config                             | Reviewed Chromium images and readable diffs              |
| T07 | T03-T06      | Raise eligible source line and branch coverage to 100%; `tests/unit`, `tests/integration`, stories  | Exact denominator, exceptions and passing gate           |
| T08 | T05-T07      | CI and contributor documentation; workflow, README, development guide                               | Required jobs and artifact links verified in a PR run    |

The tasks may be built in parallel only where their paths and dependencies do
not overlap. A passing local command is recorded separately from a CI run.

## Reviewable delivery slices

The infrastructure tasks above remain the system plan. Acceptance now proceeds
one user-visible behavior at a time. Complete and demonstrate every applicable
test layer for a slice, then wait for review before starting the next slice.
The order is:

1. Add task: form, validation, create request, feedback, cancellation, pending
   state, Storybook Docs/Interactions, accessibility, visual baselines, real API
   E2E in three browsers, and Stryker.
2. Task category selection and new category creation.
3. Edit task and shared upsert behavior not already covered by Add.
4. Delete task and confirmation.
5. Task row actions and completion.
6. Task list sections, empty/loading/error states, and pagination.
7. Search, category filters, URL synchronization, and navigation history.
8. Completion summary and cross-list query invalidation.
9. App shell, theme, navigation, route failures, and coming-soon pages.
10. Shared UI controls and the remaining visual component inventory.
11. Full-source coverage gate, broad visual matrix, manual accessibility review,
    and remote CI/Preview evidence.

Only slice 1 is under current acceptance work. Existing work for later slices
is a baseline, not a claim that those slices have passed review.
