# Settled choices and follow-up

The implementation follows the user-approved refinements captured in
[spec](spec.md) and [plan](plan.md).

- The server owns the single shared dataset and scheduled reset.
- Applied filters use TanStack Router search parameters; draft search and
  category selection remain local to controls.
- Add and Edit compose a shared React Hook Form/Zod form. Resource mapping lives
  in query/mutation hooks, with explicit create and edit mutation owners.
- Shared shadcn controls use the repository's Base UI foundation. Calendar uses
  react-day-picker and date-fns; notification display uses Sonner. Installed
  dependency versions belong to package.json and the lockfile.
- Feature-owned component names, folders and story placement follow
  [architecture](../../docs/architecture.md). Shared form/error conventions live
  in [UI development](../../docs/ui.md).
- Existing Node tests and buildable stories are available. The Storybook-centered
  test stack, network fixtures, integration/browser coverage, accessibility
  automation and visual baselines are follow-up work. Earlier tool suggestions
  do not authorize installation.

[Verification](verification.md) is the evidence ledger; a build or a story alone
does not establish complete acceptance coverage.
