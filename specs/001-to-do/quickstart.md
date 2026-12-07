# To-do acceptance runbook

## Start locally

Follow [backend setup](../../docs/backend.md) for PostgreSQL, environment values,
migration and API startup. Follow [development](../../docs/development.md) for
frontend and check commands. The frontend uses the shared API base URL by
default; set `VITE_API_BASE_URL` only when overriding it. Vite environment
changes require a restart or rebuild.

Use disposable local/test data for writes. Public Preview and production checks
remain read-only. An ephemeral browser-test database/runner is future work, not
an existing CI service.

## Acceptance scenarios

1. Empty list and zero summary; create today/overdue/future/undated tasks and reload.
2. Verify Overview versus explicit views, loaded-row counts, cursor pagination
   and duplicate prevention.
3. Apply and clear search; switch view; apply one category; use back/forward and
   reload to check URL criteria. Verify summary stays global.
4. Open Add immediately; open Edit from a closing row menu; check skeleton while
   lazy form/detail loads, detail error and retry.
5. Check title/notes/category constraints, paired times, date clearing and
   immediate paired-time revalidation. Create a category and verify selection.
6. Edit, complete/reopen, select priorities to the cap, cancel and confirm delete;
   verify toast feedback, pending buttons, stacked dialogs and reload.
7. Exercise unavailable API, 404, conflict, validation, limit and rate-limit cases.
   Confirm field errors stay in the form and request failures use toasts for actions.
   Check read errors and retry independently for list, detail, category and summary.
8. Test server reset using disposable data; missing records should produce normal
   404 recovery.
9. Review desktop/mobile, both themes, focus, keyboard operation, modal dismissal,
   overflow and safe areas against [design](../../docs/design.md).
10. Run the applicable checks in [development](../../docs/development.md) and record
    results in [verification](verification.md). Inspect exact-head CI/Preview,
    smoke, bundle budgets and Lighthouse after creating the PR.

The next test phase will implement automation for these scenarios. This runbook
does not claim those suites are installed or that manual acceptance has passed.
