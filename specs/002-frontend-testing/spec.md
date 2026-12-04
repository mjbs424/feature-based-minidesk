# Feature specification: frontend testing system

**Created**: 2026-12-04
**Status**: In implementation; full source coverage and real API E2E evidence pending.

## Scope and outcomes

The current MiniDesk frontend has one runnable test architecture under `tests/`.
Each authored visual component has a searchable Storybook story with Autodocs;
important states have Controls and interaction checks. Unit and integration
tests check pure logic and component/service behavior. Browser journeys use a
local API backed by a disposable PostgreSQL `minidesk_test` database. Playwright
compares reviewed screenshots and reports failures through UI Mode, HTML, trace,
and image differences. The coming-soon routes are checked only for their
present behavior.

## Acceptance scenarios

1. A contributor can run each test layer and open Storybook, Playwright UI Mode,
   HTML reports, traces, and source coverage from documented commands.
2. All currently authored visual components have a documentation page, a useful
   default story, and meaningful states. Storybook interaction and automated
   accessibility checks pass.
3. To-do create, read, edit, delete, filtering, error/retry, network interruption,
   and conflict paths are exercised at the layer that reveals their risk.
4. Critical browser journeys pass in Chromium, Firefox, and WebKit against an
   isolated real API/database. The suite never writes to Preview or production.
5. Every documented component has a reviewed stable Chromium image; higher-risk
   states and principal pages have additional images. Snapshot updates are an
   explicit command and require human diff review.
6. The report for eligible handwritten `src` code reaches 100% of lines and
   branches, with exact exclusions and reasons recorded in verification.
   Scenario and manual keyboard/screen-reader evidence remain separate.
7. CI runs static, Node, unit, integration, story, accessibility, browser, and
   selected visual checks. Failure artifacts are retained and deployment waits
   for the required checks.

## Scope boundaries

Generated code, test files, stories, and type-only declarations do not count in
the source coverage denominator. The demo backend is excluded from the 100%
frontend target. No imagined Expenses, Focus, or RUM feature/API is introduced.
The Storybook Visual Tests panel and Chromatic are outside this system;
Playwright owns image comparisons.

## Historical input

`testing-strategy-research.fa.md` is a November 26 research proposal. The
current implementation and observed test results are the delivery baseline.
