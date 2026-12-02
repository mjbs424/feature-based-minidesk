# UI direction and reference assets

The images below guide the four feature pages. The common shell and To-do feature are implemented; the other three pages remain coming-soon. Use the images for visual hierarchy, palette, density, and navigation. Do not treat generated text, totals, timestamps, or decorative controls in an image as a validated functional contract. Resolve behavior in the feature spec with the user.

| Feature              | Desktop light                                               | Desktop dark                                              | Mobile light                                                  | Mobile dark                                                 |
| -------------------- | ----------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| To-do                | [light](../public/todo-list-light-design.png)               | [dark](../public/todo-list-dark-design.png)               | [light](../public/mobile-todo-list-light-design.png)          | [dark](../public/mobile-todo-list-dark-design.png)          |
| Expenses             | [light](../public/expenses-list-light-design.png)           | [dark](../public/expenses-list-dark-design.png)           | [light](../public/mobile-expenses-list-light-design.png)      | [dark](../public/mobile-expenses-list-dark-design.png)      |
| Focus                | [light](../public/focus-list-light-design.png)              | [dark](../public/focus-list-dark-design.png)              | [light](../public/mobile-focus-list-light-design.png)         | [dark](../public/mobile-focus-list-dark-design.png)         |
| Real-user monitoring | [light](../public/realusermonitoring-list-light-design.png) | [dark](../public/realusermonitoring-list-dark-design.png) | [light](../public/mobile-realusermonitoring-light-design.png) | [dark](../public/mobile-realusermonitoring-dark-design.png) |

### To-do interaction and state references

Start with the overview above for the page layout, then open only the reference for the state being built. These additional images show interactions and an empty state; they do not replace the four overview references.

| State             | View          | Reference                                                                         | Use for                                                                                      |
| ----------------- | ------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Add task          | Desktop light | [Add task sheet](../public/todo-list-light-addtodo-design.png)                    | Form layout and a full-height right-side sheet over the unchanged page.                      |
| Add task          | Mobile dark   | [Mobile add task sheet](../public/mobile-todo-list-dark-addtodo-design.png)       | Form layout, scrolling, and a footer above the bottom safe area.                             |
| Edit and delete   | Desktop dark  | [Edit task and delete confirmation](../public/todo-list-dark-edittodo-design.png) | The same right-side sheet pattern as Add task, with a separate confirmation dialog above it. |
| Empty list        | Mobile light  | [Empty To-do view](../public/mobile-todo-list-light-empty-design.png)             | Empty-state hierarchy and the Add task action.                                               |
| Choose category   | Desktop light | [Category list](../public/todo-list-light-categorylist-design.png)                | The open category selector and built-in choices.                                             |
| Create category   | Desktop light | [New category dialog](../public/todo-list-light-categoryaddmodal-design.png)      | The name form in a dialog above the task sheet.                                              |
| Choose due date   | Desktop light | [Calendar picker](../public/todo-list-light-datemodal-design.png)                 | A calendar popover anchored to the due-date field.                                           |
| Choose time range | Desktop light | [Time picker](../public/todo-list-light-timemodal-design.png)                     | Paired start/end fields and an open time selector.                                           |

On desktop, Add and Edit use the same right-edge overlay pattern. Keep the underlying page at its original width and position; the sheet covers part of it rather than resizing it. At widths below the small breakpoint, the implemented Add/Edit sheet is bottom-aligned, full-width and 94dvh tall with a rounded top and safe-area footer. Derive unpictured theme and viewport variants from the corresponding overview and shared visual rules. The [To-do feature spec](../specs/001-to-do/spec.md) owns behavior and validation; text and example values inside these images are illustrative.

`todo-list-dark-design2.png` is an earlier dark To-do alternative, not the selected design. The selected dark desktop reference has the preferred bright violet side rail, but its rightmost controls are cropped. **Implement a comfortable right inset consistent with the other desktop designs; never reproduce that crop.**

These reference PNGs are in `public/` at the user's request, so Vite copies them into the deployment even though the app does not display them. The bundle-size check measures built JS/CSS, and the current Lighthouse check visits only the root To-do route; neither reports this reference-asset cost. Keep the files as documentation references, do not load them in application UI, and optimize or replace any image selected for actual runtime use as part of that feature's performance review.

## Shared visual rules

### Phase 0 shell contract

- Desktop has one app-owned shell: an emerald or violet icon rail, adjacent labeled feature navigation and an inset route outlet. The theme control sits in the colored rail. The dark To-do image's cropped right edge is corrected with the same visible inset as the other references.
- Navigation links are To-do (`/`), Expenses (`/expenses`), Focus (`/focus`), and Real-user monitoring (`/real-user-monitoring`). The monitoring link keeps the existing fourth route reachable. The active link has a visible shape and `aria-current="page"`.
- Mobile uses a branded header and the shadcn Sheet navigation. The menu button exposes its expanded state; Escape or selecting a link closes the panel. The phone status bar in the reference is device chrome, not application UI.
- The To-do page title and supporting line sit above the task content beside the completion summary. To-do keeps search, category filter, and Add task in one action group aligned with the Overview/Today/Upcoming/Completed/All buttons on desktop; the mobile layout places the action group with Quick view. The action order is Search, category filter, Add task.
- The MiniDesk mark uses the rounded-square M shape from `public/favicon.svg`, recolored with the active theme. The theme button sits in the colored navigation rail beside the brand; mobile keeps the branded header and menu above the page content.

- Light surfaces are warm white and pale neutral, with dark text, a deep emerald active color, subtle borders, and small peach/orange secondary accents. Dark surfaces are deep charcoal/plum, with soft white and lavender text, vivid violet/magenta active color, and restrained warm secondary accents. Treat these as visual direction, not exact approved hex tokens.
- Desktop uses a narrow icon rail and an adjacent feature navigation sidebar. Summary/action controls and compact list sections belong to feature pages. Distinguish the active feature through visual styling and an accessible navigation state. Keep visible insets on both edges, including the right edge in dark mode.
- Mobile is its own composition: a branded utility header and simple hamburger navigation. Compact summaries, two-column quick views, and readable list sections belong to feature pages. Do not shrink the desktop sidebar or table into the phone view. Keep cards and actions comfortably inset and preserve bottom safe-area space.
- To-do rows express completion; Expenses rows express transactions and amounts; Focus shows a timer, priority tasks, and session history. Avoid transplanting task checkboxes into expense or session history rows.
- Use the shared semantic Tailwind/shadcn/ui tokens in `src/styles/index.css` for surfaces, text, actions, navigation, borders, and focus. The light tokens start with warm neutrals and emerald actions; the dark tokens start with plum surfaces and violet actions. These are implementation starting values, not a claim that the reference layouts are built or their exact colors approved. Extend semantic roles when a real screen needs them rather than hard-coding colors independently in every component. Add shadcn/ui components only when a real screen needs them.

## Theme and accessibility decisions

The app follows the operating system's light or dark preference by default, including changes while it is open. The shell's theme button switches to the opposite visible theme. If that choice matches the system preference, the manual override is removed; otherwise it persists in local storage. Check the rendered result in both modes when implementing a feature.

Use at least WCAG AA contrast for text (4.5:1, or 3:1 for large text) and essential non-text controls and focus indicators (3:1). Keep focus visible, keyboard controls operable, and names and states available to assistive technology. The active navigation item needs a visible distinction and an accessible state such as `aria-current="page"`. Touch targets should meet the 24 by 24 CSS-pixel minimum or its spacing exception; aim for larger targets on mobile. Verify these rules on actual components, including disabled, selected, loading, empty, and error states; token contrast alone does not establish page accessibility.

## Interaction and quality

Do not rely on color alone for selected, completed, warning, or error states; provide meaningful status text. Confirm responsive widths and content overflow in the rendered browser; images are visual targets, not layout tests. Preserve loading, empty, error, and success states when a feature's data flow requires them, using the relevant feature specification for exact wording and behavior. If a design reference and an approved spec disagree, ask before making a repeatable product choice and update the owning document.

When a visual decision or reference asset changes, review and update this guide in the same PR.
