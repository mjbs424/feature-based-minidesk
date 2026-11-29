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
accessibility. Document shared variants in Storybook when available. The current
feature pages are placeholders, not their final visual implementation.
