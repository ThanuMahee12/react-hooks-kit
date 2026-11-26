# react-hooks-kit

A small, **dependency-free** collection of reusable custom React hooks, designed to be shared across projects as a git submodule (or by copying individual files). React-only — no Redux, router, UI library, or data layer.

Built on modern React primitives (`useReducer`, `useMemo`, `useCallback`, `useId`, `useTransition`, `useDeferredValue`).

## Hooks

| Hook | Description |
|------|-------------|
| [`usePagination`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/usePagination) | Client-side pagination with search/sort-friendly slicing, windowed page numbers, and concurrent-mode support |
| [`useForm`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/useForm) | Controlled-form state with validation, async submit, and stale-read-safe handling |
| [`useModal`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/useModal) | Open/close state for modals with an optional data payload (add vs. edit) |
| [`useScreen`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/useScreen) | Generic, breakpoint-free viewport size + orientation (`useSyncExternalStore`) |
| [`useBreakpoint`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/useBreakpoint) | Active responsive band from a consumer-supplied breakpoint map |
| [`useMediaQuery`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/useMediaQuery) | Boolean subscription to any CSS media query |
| [`useDevice`](https://github.com/ThanuMahee12/react-hooks-kit/wiki/useDevice) | Device class (mobile/tablet/desktop) + touch/hover capability |

## Install (submodule)

```bash
git submodule add -b main git@github.com:ThanuMahee12/react-hooks-kit.git src/shared/hooks
```

```js
import { usePagination } from './shared/hooks/usePagination';
```

## Documentation

Full docs live in the **[Wiki](https://github.com/ThanuMahee12/react-hooks-kit/wiki)** — API reference, installation, and recipes.

> The wiki is generated from the [`wiki/`](./wiki) folder and published automatically on every push to `main`. Edit `wiki/`, not the wiki website.

## Requirements

React 18 or 19. No other runtime dependencies.

## Contributing

See the [Contributing guide](https://github.com/ThanuMahee12/react-hooks-kit/wiki/Contributing) and [`CLAUDE.md`](./CLAUDE.md).
