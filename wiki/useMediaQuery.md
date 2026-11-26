# useMediaQuery

Subscribe to an arbitrary CSS media query and get a boolean that updates when the match state changes. Fully generic — any valid media query string.

```js
import { useMediaQuery } from './shared/hooks/useMediaQuery';
```

---

## Signature

```ts
useMediaQuery(query: string): boolean
```

---

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `query` | `string` | Any CSS media query, e.g. `'(min-width: 768px)'`, `'(prefers-color-scheme: dark)'`, `'(prefers-reduced-motion: reduce)'`. |

Returns `true`/`false` for the current match, re-rendering on change.

---

## Behavior notes

- **Tear-free + SSR-safe.** Built on `useSyncExternalStore`; returns `false` on the server, then re-renders with the real match on the client.
- **Re-subscribes on query change.** The subscription and snapshot are keyed to `query`, so passing a new string swaps the listener cleanly.
- **Beyond width.** Unlike [[useBreakpoint]], this handles non-dimension queries too — color scheme, reduced motion, hover capability, etc.

---

## Recipe — honor user preferences

```js
function App() {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <Root data-theme={prefersDark ? 'dark' : 'light'} animate={!reduceMotion} />
  );
}
```

---

## Internal design

### matchMedia subscription

Each render derives a `subscribe` + `getSnapshot` bound to the current `query`; `useSyncExternalStore` wires the `MediaQueryList` `change` event to React and reads `.matches` as the snapshot.

```mermaid
sequenceDiagram
  participant C as Component
  participant H as useMediaQuery
  participant MQL as MediaQueryList

  C->>H: useMediaQuery('(min-width: 768px)')
  H->>MQL: matchMedia(query)
  H->>MQL: addEventListener('change')
  Note over H: getSnapshot → mql.matches
  MQL->>H: change event
  H-->>C: re-render with new boolean
  Note over H,MQL: query changes / unmount → removeEventListener
```

---

## React primitives used

| Primitive | Role in the hook |
|-----------|------------------|
| `useSyncExternalStore` | Tear-free, SSR-safe subscription to the media query match. |
| `useCallback` | Keep `subscribe` / `getSnapshot` stable per `query`. |

---

## See also

- [[useBreakpoint]] — named bands from a width map
- [[useScreen]] — raw viewport size + orientation
- [[Home]]
