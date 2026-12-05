# Implementation plan: frontend testing system

**Updated**: 2026-12-04

## Architecture

- `tests/unit/<owner>`: deterministic pure code and validation.
- `tests/integration/<owner>`: React/provider and HTTP service boundaries with
  Testing Library and MSW. Test-only fixtures belong with the owner; shared
  fixtures have no feature dependency.
- `tests/stories/<owner>`: every authored visual component's interactive
  documentation. `@storybook/addon-vitest` executes stories and `play` checks.
- `tests/e2e/<owner>`: user journeys against the real local API and disposable
  database. `tests/a11y` checks full routes.
- `tests/visual/<owner>`: stable Playwright screenshots in Chromium, with
  checked-in Windows baselines. The HTML report and trace carry diffs.
- `tests/contracts` is introduced only when a distinct contract test is needed;
  no empty layer folder is maintained. Existing Node script checks live in
  `tests/tooling`.

The source coverage denominator is `src/**/*.{ts,tsx}` with generated
`routeTree.gen.ts` and `src/shared/api/generated/**` excluded. Handwritten
testable code is not excluded simply to make a threshold pass. Storybook
documentation coverage and journey coverage are audited independently of V8.

## Sequence

1. Preserve checkout and research; inventory source and existing tests.
2. Move existing stories/tooling tests, wire Storybook/Vitest/Testing Library/
   MSW/Playwright, and measure full-source baseline.
3. Complete authored component stories and behavior tests; use uncovered
   branch reports to add meaningful assertions.
4. Run real API journeys in all three browsers and review stable visual
   baselines; record manual accessibility work.
5. Wire CI artifacts and gates, update contributor guidance, and report exact
   local and remote evidence.

## Risks and mitigations

- A fixed screenshot OS/browser/font is required; CI uses Windows for the
  checked-in Chromium baselines.
- `DATABASE_URL` must point to local `minidesk_test`; E2E setup validates that
  before migrations or truncation. Public environments are never test targets.
- Story and component import boundaries remain the same as source boundaries.
- The 100% gate is enabled only when the eligible source reaches it and all
  explicit exceptions have been reviewed.
