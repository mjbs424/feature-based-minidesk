# To-do implementation and follow-up tasks

**Updated**: 2026-12-02

**Project phase**: Phase 1 in [feature delivery](../../docs/feature-delivery.md).

**Sources**: [spec](spec.md), [plan](plan.md), [API mapping](contracts/api-mapping.md).
**Evidence**: [verification](verification.md).

Task IDs are retained from planning. Checked items denote implementation or
documentation visible in this checkout, not completed browser acceptance.
Partial items explain their remaining work.

## Foundation

- [x] T001 Refine the approved journey and component/data responsibilities.
- [ ] T002 Select/configure component and form test tooling in the next test phase.
      Vitest/RTL were proposed; installation and integration are pending.
- [ ] T003 Select/configure contracted network fixtures for success, slow, empty,
      errors and conflict. MSW is a candidate, not installed.
- [ ] T004 Select/configure isolated browser tests, disposable PostgreSQL/API setup,
      traces and CI retention. Playwright is a candidate, not installed.
- [x] T006 Document current data flow, file ownership and implementation status.
      Future testing scripts must be documented when they actually exist.

## See and create tasks

- [ ] T007 Add automated list/summary/create, empty/loading, overdue/undated and
      pagination scenarios using the chosen test setup.
- [x] T008 Implement list, summary and create in `services/to-do.service.ts`,
      relative paths in `services/to-do.endpoints.ts` and shared transport.
- [x] T009 Implement query keys, abortable reads, cursor loading and mutation
      invalidation in `services/to-do.hooks.ts`.
- [ ] T010 Partial: Zod form/search schemas exist in `schemas/to-do.schema.ts`;
      dedicated automated validation tests remain open.
- [x] T011 Compose `ToDoPage`, independent summary, sections, rows and Add/shared form.
- [ ] T012 Automate create/reload, empty, overdue, undated, pagination, keyboard
      and mobile acceptance with disposable data.

## Find and organize

- [ ] T013 Automate search/category matching, blank search, duplicate/category cap
      and criteria-dependent pagination.
- [x] T014 Implement category read/create service and hooks.
- [x] T015 Implement `ToDoFilters`, search and single-category controls;
      URL-applied state via `hooks/use-to-do-search-params.ts`; category creation
      inside the form uses its React Hook Form context.
- [ ] T016 Automate views, search, category creation/filter, browser history and
      global summary independence.

## Manage tasks

- [ ] T017 Add update/delete/version/priority contract and UI scenarios.
- [x] T018 Implement detail/update/delete, quoted `If-Match`, form mappings and
      mutation invalidation in the service/hooks.
- [x] T019 Implement `ToDoEdit`, `ToDoDelete`, row completion/priority, pending
      states, confirmation and toast/field feedback.
- [ ] T020 Automate edit, completion/reopening, priority cap and delete confirmation.

## Recovery

- [ ] T021 Add network, stale-version, missing/reset resource, 429 and unavailable
      service scenarios.
- [x] T022 Implement conflict/not-found invalidation, resource-local GET retries,
      action toasts and field errors.
- [ ] T023 Add isolated two-tab conflict, reset-to-404 and offline/slow journeys.

## Stories, accessibility and delivery

- [ ] T024 Partial: shared UI and meaningful To-do stories exist and build.
      Audit missing states, interactions and theme/viewport coverage in the next phase.
- [ ] T025 Automate accessibility checks and record manual keyboard/screen-reader review.
- [ ] T026 Establish selected stable visual baselines and reviewed screenshots.
- [ ] T027 Partial: local check evidence exists; remaining gates and current
      limitations are tracked in verification.md. A complete current gate pass is pending.
- [ ] T028 Verify exact-head CI, Preview, route refresh, read-only smoke, browser
      journeys, Lighthouse and bundle budgets after the user creates the PR.

## Next phase and delivery

T002–T004 establish the testing setup before dependent automated journeys.
Choose tooling with the user; do not install the planning suggestions implicitly.
T024–T026 complete the Storybook-centered quality work using the existing feature
as the reference. T027–T028 require evidence for the exact submitted code.
No merge or Git operation is implied by checklist completion.
