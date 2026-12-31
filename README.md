# @ex-operato/design-kit

React UI components with light and dark themes.

```sh
bun add @ex-operato/design-kit react react-dom
```

```tsx
import '@ex-operato/design-kit/styles.css';
import {Button} from '@ex-operato/design-kit';

<Button>Hello</Button>;
```

Hooks: `useResource` (async data with refetch/mutate), `useAction` (busy/error wrapper for async work), `useStoredState` (localStorage-backed state), `useDismiss` (outside-click/Escape), `useSwipe`, and `useSheetStack` (zustand store of open sheets).

Inside a `Sheet`, mark a field with `data-autofocus` (not React's `autoFocus`) to focus it once the sheet has opened.

Auth pages: `AuthForm` (an `AuthCard` with a form, busy state and links), `LabelWithLink`, and `formField(data, name)` to read a field exactly as typed.

Menus open upwards when there's no room below. `OptionsMenu` is a "…" button with a menu, safe inside a clickable row. `FilterButton` is a pill trigger for filters, and `CountBadge` a red count, alone or on an avatar's corner (`on`).

Confirming: render `<ConfirmHost />` once, then `if (await confirmAction({message: 'Delete Monty?', action: 'Delete'})) …` anywhere.

Loading and errors: `LoadCell` (list rows that are loading or failed), `LoadError` (a page that failed, with Try Again) and `CrashGuard` (error boundary with Reload).

Dates: `DateCell` is a list row that opens a calendar to pick a past day, with an optional time.

Global state: `createResourceStore` (zustand store for async data that reloads when its key changes). Routing: `interceptLinks(navigate)` turns same-origin `<a href>` clicks into client-side navigation for routers that don't do it themselves (e.g. wouter).
