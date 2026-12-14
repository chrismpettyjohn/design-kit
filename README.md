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

Global state: `createResourceStore` (zustand store for async data that reloads when its key changes). Routing: `interceptLinks(navigate)` turns same-origin `<a href>` clicks into client-side navigation for routers that don't do it themselves (e.g. wouter).
