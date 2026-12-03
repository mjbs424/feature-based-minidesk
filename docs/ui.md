# UI development

Before adding UI, check the relevant category of the
[code inventory](code-inventory.md) and reuse a suitable item. Open its source
and adjacent Storybook story when its props, variants, or states matter.

If the inventory has no suitable component, check the official shadcn registry.
Install a suitable primitive with `pnpm exec shadcn add <component>` and review
the generated files and dependencies. Compose or extend installed primitives
for the approved design. Write a custom control only when the registry has no
suitable primitive or the requirement is specific to this app.

Tailwind CSS is integrated through the Vite plugin. Semantic shadcn/ui tokens
live in `src/styles/index.css`; [design.md](design.md) owns palette, theme,
reference images, and visual behavior. `components.json` configures the shadcn
generator to place UI primitives in `src/shared/ui`. Add components when a real
page needs them. Feature-specific composition and behavior stay in the owning
feature.

Review the rendered states, keyboard behavior, accessible names, focus, contrast,
and responsive layout in actual use; installation alone does not establish
accessibility. Give each feature component a clear responsibility and split
independent states and controls before a page or form becomes hard to review.
Add Storybook stories for each new shared control and meaningful feature states
in the same change, with light/dark and mobile/desktop coverage where relevant.
The current non-To-do feature pages are placeholders.

## Forms and action feedback

Create and edit action components own modal visibility, mutations, pending state,
notifications and footer buttons. Share field presentation in a form that takes
ready defaults and an onSubmit callback. Keep API mapping in the owning data hook
or service. The form owns field state and validation; it does not submit requests
or show action toasts. Avoid arbitrary children just to inject footer actions.

Open the modal immediately and show loading inside it while lazy code or edit
detail loads. Keep modal ownership outside a menu that closes on trigger click,
so closing the menu does not unmount the editor. A confirmation above an editor
must block interaction with that editor. Connect external footer submit buttons
to the form with a unique form ID and the button's form attribute. Enable submit
after the lazy form is ready.

Keep the edit revision alongside the fields in React Hook Form's default values
for conflict detection. Background refetches must not unmount or reset the draft.
Do not mirror query results in component state or set state during rendering to
preserve it. Block sheet dismissal while a save is pending so an earlier response
cannot close a reopened draft. A nested dialog's form must stop submit propagation
before validation, including invalid submits.

Use React Hook Form and a feature Zod schema for multi-field forms. Keep simple
text/date/time fields in the main form instead of extracting pass-through
wrappers. A focused resource field may own its query and loading/retry state.
Nested fields use useFormContext under FormProvider; do not mirror field values
in a parallel feature context or local states. A standalone one-field dialog may
use local state and direct validation. Revalidate dependent fields together when
one changes.

Prefer InputField, TextareaField, DateInput and TimeInput when labels and errors
are needed. Their shared field composition owns label/ID association, accessible
descriptions, invalid state and error display. Pass label, error and form bindings
instead of repeating markup. Use lower-level primitives when a field wrapper is
unnecessary. Reusable controls do not own feature rules such as half-hour options.

GET failures belong to the resource component, with shared ErrorMessage when
suitable, using its CVA variant and className. Pending data uses skeletons;
success-only counts/progress must not appear without data. For mutually exclusive
states, initialize a content variable with loading, assign error/empty/success
using if branches, then render once. Simple conditional JSX is fine; avoid nested
ternaries.

Actions use feature toast adapters for request failures and Sonner for success.
Field validation remains attached to fields. Do not duplicate one action failure
in a section banner and toast. Shared middleware normalizes API errors; the
feature adapter formats its messages. See [API guidance](api.md) for mapping and
[architecture](architecture.md) for file ownership.

Use the installed shadcn/Base UI buttons, selects, dialogs, list items and
skeletons. Ask before installing new component dependencies, explaining the
choices and transitive packages. Story coverage and automation status for To-do
are tracked in its [verification record](../specs/001-to-do/verification.md).
