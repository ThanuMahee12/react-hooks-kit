# useScreen

Track the viewport size — generic and **breakpoint-free**. Reports raw dimensions and orientation only; deciding what counts as "mobile" is a consumer concern (reach for [[useBreakpoint]] or [[useMediaQuery]]).

```js
import { useScreen } from './shared/hooks/useScreen';
```

---

## Signature

```ts
useScreen(): { width: number, height: number, orientation: 'portrait' | 'landscape' }
```

---

## Return value

| Key | Type | Description |
|-----|------|-------------|
| `width` | `number` | Current `window.innerWidth` (SSR: `0` until the client renders). |
| `height` | `number` | Current `window.innerHeight` (SSR: `0`). |
| `orientation` | `'portrait' \| 'landscape'` | `portrait` when `height >= width`, else `landscape`. |

---

## Behavior notes

- **No breakpoints.** This hook deliberately bakes in no bands — that's app-specific. Pair it with [[useBreakpoint]] (consumer-supplied map) or [[useMediaQuery]].
- **Tear-free + SSR-safe.** Built on `useSyncExternalStore`, so it never mismatches during hydration and stays consistent under concurrent rendering — returning `0×0` on the server, then re-rendering with the real size on the client.
- **Updates on resize and orientation change.** Listeners are attached by React's store subscription and cleaned up automatically.
- **Prefer CSS first.** Use this only when layout logic genuinely needs JS (conditional rendering, computed props). Pure styling belongs in CSS.

---

## Recipe — computed prop from size

```js
function Chart() {
  const { width, orientation } = useScreen();
  const radius = width < 600 ? 55 : 65;

  return <Donut outerRadius={radius} vertical={orientation === 'portrait'} />;
}
```

---

## Internal design

### External-store subscription

The viewport is an external store. `useSyncExternalStore` subscribes to `resize` / `orientationchange`, reads a **stable string snapshot** (`"W,H"` — a fresh object would loop the store), and the hook parses it into `{ width, height, orientation }` via `useMemo`.

```mermaid
flowchart LR
  W["window<br/>resize / orientationchange"] -->|subscribe| S["useSyncExternalStore"]
  S -->|getSnapshot| SNAP["'W,H' string<br/>(stable primitive)"]
  SNAP -->|useMemo parse| OUT["{ width, height, orientation }"]
  SRV["getServerSnapshot → '0,0'"] -.->|SSR| S
```

---

## React primitives used

| Primitive | Role in the hook |
|-----------|------------------|
| `useSyncExternalStore` | Tear-free, SSR-safe subscription to viewport size. |
| `useMemo` | Parse the string snapshot into a stable `{ width, height, orientation }`. |

---

## See also

- [[useBreakpoint]] — turn a size into named bands with your own breakpoints
- [[useMediaQuery]] — subscribe to any CSS media query
- [[Home]]
