# To-do implementation verification

**Updated**: 2026-12-03. This record describes the current working tree, not a
submitted commit or deployed release. Local implementation checks are recorded
below; complete browser acceptance and remote merge readiness remain pending.

## Current checks

| Check                                                                                  | Result and limit                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run api:check`                                                                   | Passed on 2026-12-03. OpenAPI and generated client artifacts match.                                                                                                                                                         |
| `pnpm exec vp run test`                                                                | 59 Node tests passed. These cover existing server/tooling behavior, not complete To-do browser journeys.                                                                                                                    |
| `pnpm run test:to-do`                                                                  | 32 Storybook browser interaction/accessibility tests passed across Edit, Section, Row and CategoryField. V8 coverage: 91.08% statements, 85.08% branches, 92.59% functions and 98.19% lines for these four component files. |
| `pnpm exec vp run build`                                                               | Passed on 2026-12-03, including TypeScript. The shared form is a separate lazy chunk.                                                                                                                                       |
| `pnpm run package:vercel`                                                              | Passed after that build. Local artifact packaging does not prove deployment.                                                                                                                                                |
| `pnpm exec vp check <tracked files>`                                                   | Passed for versioned project files. A local root-wide check also scans 13 untracked research documents with formatting differences.                                                                                         |
| `pnpm exec react-doctor . --scope files --base HEAD --yes --no-score --blocking error` | Passed with zero errors and warnings after the source cleanup.                                                                                                                                                              |
| `pnpm exec fallow audit --base HEAD --gate all`                                        | Passed: zero dead-code, complexity and duplication findings. Existing chart theme tokens remain advisory unused-CSS candidates; tool-directory and cache diagnostics are informational.                                     |
| Documentation formatting, relative links and stale-reference checks                    | Passed: targeted formatting, local link targets across 31 Markdown files, stale-reference review and whitespace checks.                                                                                                     |

The targeted browser suite uses Storybook's Vitest addon, Playwright and V8
coverage with the real query/router/form providers and an isolated mock HTTP
transport. It covers loading, read errors/retry, empty and filtered lists,
pagination/deduplication, row updates, edit save/delete, mutation failures and
server field errors. Local execution used installed Chrome through
`.env.test.local`; Playwright's Chromium download timed out. CI is configured to
use its installed Chrome with a five-minute timeout and run the same suite before Fallow;
that remote run remains unverified. The remaining stories are outside this
targeted test selection.

A temporary local SQL adapter check verified write-stage dependencies, focus
segment replacement, write ticks and rejected-write rollback. It used mocked SQL
execution and does not establish PostgreSQL integration coverage.

`pnpm exec vp check --no-fmt --deny-warnings` passed across the project.
`pnpm run storybook:build` passed; its existing runtime/accessibility chunks still
trigger the non-blocking Vite chunk-size warning.

## Previous observations

The preceding naming pass built Storybook successfully and checked the renamed
feature files with zero errors and one React Hook Form compiler warning. Earlier
local observations covered dark mobile/desktop empty views, opening Add, calendar
and time overlays, and nested category creation. An earlier Storybook Add-form
accessibility panel reported zero violations and one inconclusive finding. These
limited historical observations were not repeated as comprehensive acceptance
during this documentation pass.

The dependency audit passed on 2026-12-03 with no high or critical advisories
after updating the transitive `cross-spawn` dependency to 7.1.2.

## Remaining verification

Delivery uses a same-run reusable workflow for Preview and production, with smoke
enabled for both and bundle-size isolated from deployment failures. Local tests
exercise event gates, separate secret mappings, artifact commit matching and
both smoke targets. The revised workflows still require a remote run against
the submitted commit; no live deployment result is claimed.

The current application build passes the unchanged Brotli budgets for all 42
JavaScript/CSS files. Both smoke paths traversed 41 built assets with a mocked
category API. A headless Chrome check served the built application locally,
opened the lazy Add form and category control, then navigated to Expenses without
runtime errors. It also verified that calendar chunks were not requested before
opening the form. These checks do not establish deployed API/database health.

- Stage and verify the exact intended changes before claiming commit readiness;
  local untracked research documents are outside the submitted file set.
- Expand the targeted Storybook suite into the full testing ecosystem. Add
  integration/browser journeys for create, cross-field validation, search,
  one-category filters, conflict, reset-to-404 and offline responses; establish
  coverage beyond the four currently measured component files.
- Establish selected visual baselines and automated accessibility coverage, plus
  manual keyboard, focus, screen-reader and stacked-modal review.
- Verify the exact submitted head in CI/Preview, read-only API smoke, route direct
  visit/refresh, bundle budgets and Lighthouse. No remote status is claimed here.

The [runbook](quickstart.md) lists acceptance scenarios and the [task checklist](tasks.md)
owns pending work. Mutable automated journeys need disposable data; public shared
Preview/production must not receive test writes.

## Self-review

- Code quality: retained direct `content` branches, removed a redundant edit
  condition, and shared repeated story interactions. Measured coverage clears the
  existing Fallow gate without changing its thresholds.
- Architecture: retained one owner for naming/placement, UI form conventions,
  API transport/mapping and feature acceptance; other guides link to those owners.
- Scenarios: the targeted suite verifies resource-local errors/retry, field
  errors, loading, reopen, pagination and mutations. Accessibility checks caught
  and corrected an unnamed row actions dialog and dark-theme priority contrast.
- Performance: application build and packaging passed; test providers and mock
  transport remain story-owned. No interaction performance measurement is claimed.
- Security: story requests stay in the mock transport, including unexpected
  requests; dependency audit passed. Gitleaks and Semgrep were not rerun in this
  shell, where their commands are unavailable; the staged hook still requires both.
- Documentation: updated setup, commands and evidence in their owning guides;
  retained remaining browser acceptance and remote CI limits.
- Delivery: pre-existing staged implementation/assets and untracked research remain
  user-owned. Follow-up changes are unstaged; this pass did not alter the index,
  create a branch, commit, push or PR.
