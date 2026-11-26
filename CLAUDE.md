# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`react-hooks-kit` is a small, **dependency-free collection of reusable custom React hooks** meant to be shared across projects — consumed as a git submodule or by copying individual files. The hooks depend on **React only** (no Redux, router, UI library, or data layer).

It is currently consumed by the `AH-WELLNESS-HUB/ah-wellness-hub-website` app, mounted as a submodule at `src/shared/hooks`.

## Repository Structure

```
react-hooks-kit/
├── usePagination.js              # a hook (one file per hook, root level)
├── reducers/                     # extracted state machines, one file per hook
│   ├── useModal.js               # modalReducer, MODAL_ACTIONS, initModalState
│   └── usePagination.js          # paginationReducer, PAGINATION_ACTIONS, initPaginationState
├── wiki/                         # SOURCE OF TRUTH for the GitHub Wiki
│   ├── Home.md
│   ├── _Sidebar.md               # wiki navigation
│   ├── _Footer.md
│   ├── Installation.md
│   ├── Contributing.md
│   └── usePagination.md          # one reference page per hook
├── .github/workflows/
│   └── publish-wiki.yml          # auto-publishes wiki/ → GitHub Wiki on push to main
├── README.md
└── CLAUDE.md
```

A hook's root file stays the single entry point. When a hook grows a non-trivial
state machine, extract the reducer to `reducers/<hook>.js` (pure, React-free,
unit-testable in isolation) and import it from the hook. The hook file may import
its **own** co-located reducer under `reducers/`; it must still never import a
**sibling hook**.

## Hooks

| Hook | File | Wiki page |
|------|------|-----------|
| `usePagination` | `usePagination.js` | `wiki/usePagination.md` |
| `useForm` | `useForm.js` | `wiki/useForm.md` |
| `useModal` | `useModal.js` | `wiki/useModal.md` |
| `useScreen` | `useScreen.js` | `wiki/useScreen.md` |
| `useBreakpoint` | `useBreakpoint.js` | `wiki/useBreakpoint.md` |
| `useMediaQuery` | `useMediaQuery.js` | `wiki/useMediaQuery.md` |
| `useDevice` | `useDevice.js` | `wiki/useDevice.md` |

> Breakpoints are **not** baked into the kit. `useScreen` reports raw size only;
> `useBreakpoint(map)` takes the consumer's breakpoints. App-specific values
> (e.g. Bootstrap's) live in the consuming app, not here.

## Documentation & the Wiki (IMPORTANT)

The GitHub Wiki is **generated**, never hand-edited on github.com.

- The `wiki/` folder in this repo is the **single source of truth**.
- On every push to `main` that changes `wiki/**`, the **Publish Wiki** workflow
  (`.github/workflows/publish-wiki.yml`) syncs the folder to the GitHub Wiki
  (pushing to the wiki's `master` branch).
- Edits made directly on the wiki website are **overwritten** on the next publish.

**Rule: a hook change is not complete until its `wiki/<hook>.md` page is updated in the same change.**
When you add, change, or remove a hook, you MUST also:
1. Update or create `wiki/<hook>.md` (Signature → Parameters → Return value → Behavior notes → Recipe → Internal design → Primitives used). **Every hook page must include at least one Mermaid UML diagram** (state machine, sequence, or flow) in an "Internal design" section.
2. Update the "Available hooks" table in `wiki/Home.md` and `CLAUDE.md`.
3. Add/remove the entry in `wiki/_Sidebar.md`.

## Code Conventions

- **React-only.** No external runtime dependencies. If a hook needs app context (store, router, services), it does not belong here.
- **No sibling-hook imports.** A hook must not import from another hook. It may import its own extracted reducer from `reducers/<hook>.js`; a hook copied out standalone travels with that one reducer file.
- **No baked-in static values.** Do not hardcode behavioral constants (timings, thresholds, page sizes, breakpoints) in a generic hook — they are consumer concerns. Expose them as **options with sensible defaults** (e.g. `useModal(initialOpen, { closeDelay = 150 })`) so each consumer owns the value. Don't create a `const/` file for such values.
- **Named + default export.** `export const useX = ...` and `export default useX;`.
- **Return a single object**, not a positional array — consumers destructure only what they need.
- **Group returned keys** logically: data → state → display helpers → handlers → settings → status/flags.
- **Stable handlers** via `useCallback` so they are safe in dependency arrays.
- **SSR-safe.** Guard browser globals with `typeof window !== 'undefined'`.
- **Prefer modern primitives** (`useReducer`, `useId`, `useTransition`, `useDeferredValue`, `useSyncExternalStore`) where they improve coherence, accessibility, or responsiveness — not gratuitously. In particular, subscribe to browser stores (viewport, `matchMedia`) via `useSyncExternalStore` (tear-free + SSR-safe), not `useState` + `useEffect`.

## Requirements

- **React 18 or 19** (hooks use `useTransition` / `useDeferredValue` / `useId` / `useSyncExternalStore`).
- No build step — hooks are plain ES modules imported directly.

## Git & Commits

- **Conventional Commits**: `feat:` (new hook/feature), `fix:`, `docs:`, `refactor:`, `chore:`.
- Author identity for this repo: `thanujan.tech@gmail.com`.
- Do **not** include a Claude Code signature in commit messages.

## Consuming this repo (for reference)

```bash
# Add as a submodule
git submodule add -b main git@github.com:ThanuMahee12/react-hooks-kit.git src/shared/hooks

# Import a hook
import { usePagination } from './shared/hooks/usePagination';
```

CI that builds a consumer must check out submodules (`actions/checkout` with `submodules: true`). See `wiki/Installation.md`.
