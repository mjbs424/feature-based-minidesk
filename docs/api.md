# API and data boundary

This is the frontend remote-data guide. The [MiniDesk OpenAPI document](../openapi/minidesk.v1.json) is the frontend-facing HTTP contract. Edit the YAML files in [openapi/source](../openapi/source/): `core.yaml` owns metadata, shared responses, and categories; the other files own Tasks, Expenses, Focus, and RUM. The [generator](../openapi/generate.mjs) combines them and passes the contract to Hey API. Run `pnpm run api:generate` to refresh the standalone OpenAPI document and [generated client, SDK, and types](../src/shared/api/generated/). `pnpm run api:check` fails when any generated artifact is stale and runs in CI. Future frontend feature work reads the OpenAPI artifact, not backend source or storage details.

The OpenAPI document is the source for endpoint, header, query, body, success, and error shapes. Product behavior such as sorting, reset, and focus time allocation remains in the [product blueprint](product-api-frontend-blueprint.md) until feature specs take ownership. Each API request uses the active shared data generation. The server performs a due reset before handling the first request at or after a reset boundary.

Hey API generates the fetch transport, SDK functions, and compile-time types. The checked-in generator only parses and joins feature YAML, checks references, and compares generated output; do not edit the generated directory by hand. The pinned Hey API prerelease supports the app's TypeScript 7 toolchain; reassess the pin when a compatible stable release is available. Do not add blanket runtime parsing of every successful response to the browser. Validate untrusted user input at the feature boundary and let the backend validate all writes. Use contract checks and targeted API tests to catch backend drift; TypeScript alone cannot prove that a deployed response matches the schema. Revisit runtime response validation if the API moves to an independently deployed or less trusted service.

## Decided request path

For **every remote operation**, use this direction:

```text
route adapter -> feature page/resource component -> feature hook -> feature service
             -> endpoint path constants + shared generated transport
```

The page and feature UI present state and actions; they do not call the transport. A feature hook invokes its service. Keep related feature query/mutation hooks beside the service under the feature's `services/` folder. `*.endpoints.ts` contains only URL path constants. The service uses those paths with the generated shared transport and generated OpenAPI types; it owns headers and query/body values. `src/shared/api/api-client.ts` configures one generated client with global response-style and error middleware, so services call the generated methods directly without per-request unwrap helpers. Shared middleware normalizes transport failures to `ApiError`; feature messages stay in feature utilities. `src/shared/api/generated` owns the transport, generated SDK, and types. Pass cancellation/abort signals through every used layer when the operation supports cancellation. Source import boundaries belong to [architecture.md](architecture.md).

Treat the API as an external HTTP service. [The generated client](../src/shared/api/generated/client.gen.ts) uses the shared base URL in [api-config.ts](../src/shared/api/api-config.ts); feature endpoint files contain resource paths only. Set `VITE_API_BASE_URL` only when overriding that default, for example to use a separate API host (include `/api/minidesk/v1`). Vite embeds the override at build time, so changes require restart/rebuild. External API hosts must use HTTPS and allow the frontend origin through CORS. The shipped deployment CSP permits same-origin connections; a separate API origin also requires an approved CSP and trusted deployment-policy update. The shared transport uses generated OpenAPI types and maps network and HTTP failures. Frontend code must not import server handlers, database models, or secrets.

The app shell renders independently of remote data. Feature queries own their loading and error states, and their keys contain only the resource identifiers and filters that affect the response. Query abort signals flow to the generated request. If a record was removed by reset, its ID returns `404`; optimistic version checks still return `409 CONFLICT` for a stale update or delete.

Mutations of an existing resource (updates, deletes, budget replacement, and focus action POSTs) send `If-Match` with the quoted `version` already returned with that resource; they do not need an extra read solely to construct this header. A first budget `PUT` has no `If-Match`. On `409 CONFLICT`, refetch the affected resource and present the conflict. `Idempotency-Key` is optional for creates and focus actions: when using it, generate a new key for each intended operation and reuse that key only to retry the same request. Do not automatically replay a mutation after a network timeout. Focus action POSTs send `{}`. The public API has no authentication.

## Query infrastructure

`@tanstack/react-query` is installed. The app bootstrap creates one stable `QueryClient` instance for the application lifetime and wraps the router with `QueryClientProvider`. It uses the library defaults; no global cache, retry, or refetch policy has been chosen without a real API.

TanStack Query manages server state. Local UI state such as modal visibility, selected tabs, and form input does not belong in its query cache.

When a feature has a real remote operation, its hook/controller owns the `queryOptions` or mutation configuration, query keys, and the decision about which queries to invalidate after a successful mutation. Include every variable that affects a query response in its key, including relevant identifiers, filters, pagination, and user or tenant scope. The hook calls its feature service; the service combines endpoint path constants with the shared transport. Map API detail to ready form defaults in the owning query hook and map drafts to request input in mutation hooks or the service. Preserve the original versioned resource for optimistic concurrency. Keep these mappings out of page/form rendering, and pass TanStack Query's abort signal through the used layers where the operation supports cancellation. Decide feature-specific stale time, retries, invalidation, and error presentation from that API's behavior rather than setting an application-wide policy now.

Create actual files only when a real remote operation exists. The example paths in [architecture.md](architecture.md) are placement guidance, not a request for empty scaffolding. The feature owns its loading, empty, error, and success presentation. Do not put feature-specific messages or business rules in shared transport.

## API decisions and pending feature choices

| Question                                                              | Current state                                                                                                                                                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| API base URL/environment                                              | Same-origin `/api/minidesk/v1/` initially, with frontend transport base configurable.                                                                                                                        |
| Formal OpenAPI source and generation workflow                         | `openapi/source/*.yaml` is authored; `openapi/generate.mjs` builds `openapi/minidesk.v1.json` and invokes Hey API. Run `pnpm run api:generate` / `api:check`.                                                |
| Generated client, SDK, types, and regeneration                        | `src/shared/api/generated/`, regenerated with the contract.                                                                                                                                                  |
| Runtime request/response validation strategy                          | Backend validates writes; frontend uses generated compile-time types and contract checks, without blanket response parsing.                                                                                  |
| Authentication and authorization behavior                             | MiniDesk is public with no accounts; future projects are outside this contract.                                                                                                                              |
| Feature cache policy, query keys, invalidation, and mutation handling | To-do uses resource/filter query keys, abortable reads, no automatic query retry, and invalidation after successful writes. The server owns generation selection and reset. Other features remain undecided. |
| Mock and sample data strategy                                         | Not chosen; evaluate MSW after a data contract exists.                                                                                                                                                       |

When a task needs an unsettled decision, record the answer in this document and the owning feature spec before implementing dependent behavior. Do not turn a research suggestion into a contract by implication.
