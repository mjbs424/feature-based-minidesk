# Development and contributing

This guide owns development commands, check coverage, CI, and deployment. For any first-time installation, use the single [setup guide](agent-tooling-setup.md). See [agent-workflow.md](agent-workflow.md) for task review and PR readiness.

## Checks and scripts

| Command                                   | Purpose                                                                                             |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `vp dev`                                  | Start the development server.                                                                       |
| `pnpm run dev:api`                        | Start the MiniDesk API locally with `.env.local`.                                                   |
| `pnpm run db:migrate`                     | Apply versioned MiniDesk relational migrations using the direct database URL.                       |
| `pnpm run package:vercel`                 | Package the built frontend and MiniDesk Function for Vercel.                                        |
| `vp check`                                | Check formatting, lint, and types across the project.                                               |
| `pnpm run test:to-do`                     | Run the targeted To-do Storybook interaction/a11y tests in headless Chromium and write V8 coverage. |
| `vp run test`                             | Run the current Node tests from the project script.                                                 |
| `vp run build`                            | Type-check and build; locally open a bundle analysis report after the build.                        |
| `vp run audit`                            | Run the configured Fallow audit.                                                                    |
| `vp run doctor`                           | Run React Doctor.                                                                                   |
| `pnpm run api:generate`                   | Regenerate the OpenAPI document and Hey API client, SDK, and types after editing YAML.              |
| `pnpm run api:check`                      | Run the generator and fail on stale OpenAPI or generated code; CI runs this after install.          |
| `node .github/scripts/security-audit.mjs` | Check high and critical dependency advisories against the repository's exception policy.            |
| `vp run preview`                          | Preview a local production build.                                                                   |
| `pnpm run storybook`                      | Browse shared component variants, themes, and viewport states locally.                              |
| `pnpm run storybook:build`                | Verify the static Storybook bundle; output is ignored in `storybook-static/`.                       |

`vp run audit` and `security-audit.mjs` serve different purposes. The security script reads the `pnpm audit` report and the exception map. `vp test` is Vite+'s built-in test command, not the current `node --test` script. Use `vp run test`. The targeted To-do Storybook project uses Vite+'s bundled Vitest, the Storybook Vitest addon, Playwright and V8 coverage. It runs stories tagged `to-do-coverage` for Edit, Section, Row and CategoryField with real providers and a local mock HTTP transport. The full Storybook-centered test ecosystem remains a later assignment. To-do acceptance scenarios and evidence live in [its runbook](../specs/001-to-do/quickstart.md) and [verification record](../specs/001-to-do/verification.md). Likewise, use `vp run build` to include the project's TypeScript build step. CI currently invokes equivalent pnpm commands from its workflow; this guide uses `vp` for local development.

Local builds open `.bundle-analysis/report.html` with an interactive view of the built modules and chunks, including gzip and Brotli sizes. The report is ignored by Git and is outside `dist`, so it is not deployed. CI and Vercel builds do not run the analyzer; the existing bundle-size check remains the deployment budget gate.

When a script or command changes, audit this command list and the affected check coverage in the same PR.

## Check coverage

For full local verification, run `pnpm run api:check`, `vp check`, `vp run test`, `pnpm run test:to-do`, `vp run build`, `pnpm run package:vercel`, `vp run audit`, and `vp run doctor`. Run `pnpm run storybook:build` when stories or shared UI change, and the security audit script when dependencies change. Inspect reports; Fallow's configured audit does not automatically gate every kind of finding.

The bundle-size check measures built JavaScript and CSS, not every static asset. The current Lighthouse check visits only the root To-do route, so it does not establish performance coverage for the other feature routes. Interpret both reports within these limits.

The deployment smoke test requests `/`, an unknown deep link, `/favicon.svg`, `/api/minidesk/v1/task-categories`, and the entry JavaScript and CSS. It follows local JS/CSS references in built JavaScript to check route chunks too. It checks the API's category response shape and no-store header, plus content types and security headers; browser rendering of the 404 page still needs a separate check.

The rationale for the Size Limit file-budget check is recorded in [ADR 0001](decisions/0001-use-size-limit-for-built-asset-budgets.md).

The To-do coverage report is `coverage/to-do/coverage-final.json`; Fallow reads it
for measured CRAP scores. Generate fresh coverage with `pnpm run test:to-do` before
a standalone audit. The pre-commit hook and CI run this suite before Fallow.
Generated reports stay ignored under `coverage/`.

CI runs the browser suite with the runner's installed Chrome using
`PLAYWRIGHT_CHANNEL=chrome`, avoiding Playwright browser/system-dependency
installation. That step has a five-minute timeout. The browser version follows
the GitHub runner image; local runs can use the pinned Playwright Chromium.

Fallow ignores the TypeScript import resolver's unused-dependency warning because Oxlint loads that package by its `typescript` resolver name from configuration.
The generated Hey API client, SDK, and types are excluded from Fallow, React Doctor, and Vite+ formatting and lint checks because they are tool output; `api:check` verifies their exact regeneration. Add a feature endpoint when the first real remote operation is implemented.

The pre-commit hook runs React Doctor on staged files, `vp staged --hide-unstaged`, Gitleaks on staged files, Semgrep on `src` and `.github/scripts`, the targeted To-do browser tests with coverage, Fallow, and the dependency security check. It verifies the staged file set again after `vp staged`. A missing required tool or failed check blocks the commit. Semgrep reads the repository's [local rules](../.semgrep/rules.yml), so the scan does not fetch rules from the registry. These focused rules cover dangerous code execution, shell use, disabled TLS validation, and HTML injection sinks; they do not provide the full `p/javascript` ruleset. The existing Node suite (`pnpm test`) runs in CI; the commit hook runs the targeted browser suite. For tool installation, use the [setup guide](agent-tooling-setup.md).

## CI and deployment

CI runs for pull requests and pushes to `main`. It installs from the lockfile, checks OpenAPI generation before other project checks, then runs the dependency security audit, `vp check`, tests, Fallow, React Doctor, and the build. The verified build is uploaded as an artifact; the deployment workflow uses that artifact rather than rebuilding pull request code.

Pull requests from this repository and static-only fork pull requests deploy automatically to the shared Vercel Preview project. Fork pull requests containing a Function still run CI and bundle size checks, but the trusted deploy script skips their deployment to keep untrusted server code away from shared Preview credentials and database access. Preview and Lighthouse statuses explicitly report that skip without claiming a deployment URL. A Function Preview from a fork requires a separate isolated project and credentials before automatic deployment can be supported. Deployed previews receive smoke, bundle size, and Lighthouse checks. After merge, a push to `main` follows the same build and checks before production deployment. Check the deployment URL and status in GitHub Actions and the pull request.

## Dependency exceptions and security findings

`.github/audit-exceptions.json` maps package names to temporary reasons and is currently empty. Add an exception only after reviewing the specific advisory and documenting the reason. Because exceptions are keyed by package name, each one applies to every high or critical advisory for that package, including advisories discovered later. Reviewers must monitor all advisories for excepted packages. An unexcepted high or critical advisory blocks the check; an excepted one remains a warning. The security script also highlights an available patch. Remove exceptions after fixing the affected dependency.

Dependency Review is report-only. For a real leaked secret, revoke or rotate it and address its presence in Git history. CodeQL runs on pull requests and `main`. Later security decisions are outside this guide's current workflow.
