# Frontend architecture

The application is organized by feature. Add only folders that a feature needs;
the example below is a placement guide, not a requirement to create empty folders.

```text
src/
  app/                         # Bootstrap and top-level providers
  routes/                      # File-based URL tree and thin route adapters
  features/
    to-do/                     # Example feature; use the same shape for expenses, focus, etc.
      ToDoPage.tsx              # Page composition and visible UI
      components/               # UI specific to To-do
      hooks/                    # Feature interaction and routing hooks
      services/                 # API operations, query hooks, related types, and request state context
      schemas/                  # Feature validation schemas and inferred input types
      utils/                    # Small pure helpers and transformations
  shared/
    api/                       # Generated HTTP client, SDK, and OpenAPI types
    ui/                        # Reusable UI primitives, including shadcn components
    components/                # Shared compositions built from UI primitives
    lib/                       # Domain-neutral utilities
    config/                    # Shared configuration
    assets/                    # Shared static assets
  i18n/                        # Shared localization infrastructure, when needed
  styles/                      # Global styles and tokens
tests/                         # All tests, stories and test-only fixtures by type and owner
public/                        # Assets copied unchanged by the build
```

Keep all tests under `tests/<kind>/<owner>/`, where owner is `app`, `shared`,
or a feature name. Use `unit`, `integration`, `stories`, `e2e`, `visual`,
`a11y`, and `contracts` as needed. Test-only data belongs under
`tests/fixtures/<owner>/`; split large feature suites into responsibility-based
subfolders. Existing infrastructure script tests live under `tests/tooling/`.

## UI foundation

Keep reusable UI primitives in `src/shared/ui`, domain-neutral compositions in
`src/shared/components`, and feature-specific UI in its owning feature. The
common route shell belongs to `src/app`; `src/routes/__root.tsx` connects it to
the router outlet. Feature pages do not duplicate shell navigation. The import
boundary permits route adapters to import app composition for this connection.
See [UI development](ui.md) for component selection, tooling, and verification;
see [design.md](design.md) for visual direction.

## Ownership and naming

`src/app` owns application bootstrap, the single stable TanStack Query client and
provider, and top-level composition. The API server owns the active shared data
generation and any reset due before handling a request.
`src/routes` owns URL-to-page adapters, not feature behavior. Each feature owns its
page, feature-specific UI, domain rules, state, validation, and API operations.
`shared` is for code that is independent of any feature's domain vocabulary;
similar-looking feature code does not move there until a genuinely common contract
is clear. A shared component takes data and callbacks through its public API
instead of importing feature code. Do not use `shared` as a re-export path around
the feature import rules.

Use lowercase kebab-case for feature directories and URL segments, and PascalCase
for React components. Every feature-owned React component must start with its
feature name in both its exported component name and filename (for example,
`ToDoSection` in `ToDoSection.tsx`). Feature module filenames use the same
feature name in kebab-case (for example, `to-do.hooks.ts` and
`use-to-do-search-params.ts`); story filenames follow their component names.
Give modules names that describe their role within the feature; keep their
tests under the corresponding owner in `tests/`.
Create folders only when they contain real code. Cross-feature imports remain
forbidden even if both features happen to use the same data shape.

Place feature files by responsibility: API endpoints, service operations, query
hooks, and types or context tightly coupled to those operations belong in
`services/`; interaction and routing hooks belong in `hooks/`;
validation schemas and schema-derived input types belong in
`schemas/`; pure helpers with no single service owner belong in `utils/`, while
request-specific mapping and error adaptation may stay beside the owning service.
Do not use `utils/` as a general storage folder for unrelated modules.
Keep feature-owned Storybook stories in `tests/stories/<feature>/`, with
story-only mock data in `tests/fixtures/<feature>/`. Runtime components stay
in `src/features/<feature>/components/`; shared UI stories live in
`tests/stories/shared/`.

## Route contract

TanStack Router uses file-based routing. `src/routes/__root.tsx` supplies the
app shell, its outlet, and the not-found feature; `src/routes/index.tsx` connects `/` to the
To-do feature. The Vite plugin generates `src/routes/routeTree.gen.ts`,
which should be committed so TypeScript checks can run before a build. Do not
edit the generated file. `src/app/router.tsx` creates the router and `src/app/main.tsx`
mounts it. The root route handles unmatched URLs with a page-not-found message
and a link to `/`. This decision is recorded in [ADR 0002](decisions/0002-use-tanstack-router-for-client-routing.md).

For each feature page, `src/routes` connects its URL to a page exported
by the owning feature. Route adapters may read and validate URL parameters and
choose loading or error boundaries; they do not contain domain behavior or issue
API requests. A feature page receives the route values it needs and owns the
page's behavior.

URLs use lowercase kebab-case segments; stable identifiers go in path parameters
and transient view state may go in search parameters. The current routes are
`/` for To-do, `/expenses`, `/focus`, and `/real-user-monitoring`. They share
the app shell; To-do is implemented and the other three pages remain coming-soon. The plugin
is enabled for automatic route code splitting. Vite+ Oxfmt excludes the generated
route tree through `fmt.ignorePatterns` in `vite.config.ts` because the router
plugin owns that file's formatting. The Vercel Build Output API checks static files before
rewriting unmatched paths to `/index.html`, so a direct browser visit can reach
the client router.

Use route search parameters for view, filter, and search choices that should be
bookmarkable, shareable, or restored by browser navigation. Keep transient
component-only interaction state local. Use React context only when multiple
separate consumers need shared state that does not belong in the URL or server
cache; do not mirror TanStack Query data in context.

The root error boundary handles unexpected shell/root failures. The index route
has a To-do error boundary so page failures can retain the surrounding shell.
`RouteFailure` receives the router's `reset` callback to retry the boundary;
ordinary request errors are handled in resource components rather than thrown
into these boundaries. Form composition and error presentation conventions live
in [UI development](ui.md#forms-and-action-feedback).

## Dependencies

`app` and `routes` may compose features and use shared infrastructure.
Routes should only connect URLs to feature pages; route behavior belongs to the
feature. A feature may import its own files, `shared`, `i18n`, and `styles`.
It must not import another feature. `shared`, `i18n`, and `styles` may depend on
each other but never on a feature or the app. Move genuinely reusable behavior
into `shared` without placing feature-specific domain code there.

The `boundaries/dependencies` rule in Vite+ Oxlint enforces these source import
directions for TypeScript and JavaScript. `no-unknown-files` and
`no-unknown-dependencies` catch files and local imports that escape the declared
structure. Keep the TypeScript import resolver configured when introducing path
aliases so unresolved aliases cannot bypass these checks. The existing
`vp check` pre-commit and CI steps run the same lint configuration.
`no-ignored-dependencies` also rejects source imports that resolve outside the
included source and installed-package paths. Package paths are included for
classification because the rule otherwise mistakes ordinary package imports
for ignored local files.

When changing import-boundary rules or their include scope, audit affected imports and checks, and update this contract in the same PR.

## API ownership

Each feature owns its remote operations; `shared/api/generated` holds the generated
HTTP client, SDK, and shared types. To-do keeps its endpoint paths, service methods,
and query/mutation hooks together under `services/`. Endpoint modules list URL paths
only; services use those paths with the shared generated transport configured by
`shared/api/api-client.ts` middleware. The mandatory request path, layer
responsibilities, TanStack Query choice, and pending feature decisions live in
[api.md](api.md). Create feature files only when a real operation needs
them. Treat the API as external. Frontend `src/` must not import from top-level
`api/` or `server/`. The frontend-facing OpenAPI document is [here](../openapi/minidesk.v1.json).
