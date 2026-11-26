# useBreakpoint

Derive the active responsive band from a **consumer-supplied** breakpoint map. The kit bakes in no breakpoints of its own — you pass your framework's values (Bootstrap, Tailwind, custom), keeping the hook fully generic.

```js
import { useBreakpoint } from './shared/hooks/useBreakpoint';
```

---

## Signature

```ts
useBreakpoint(breakpoints: Record<string, number>): BreakpointResult
```

---

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `breakpoints` | `Record<string, number>` | Map of band name → **min width (px)**, mirroring `@media (min-width: …)`. Pass a **stable** (module-level) object so the derivation memoizes. e.g. `{ xs: 0, sm: 576, md: 768, lg: 992, xl: 1200 }`. |

---

## Return value

| Key | Type | Description |
|-----|------|-------------|
| `width` | `number` | Current viewport width (SSR: `0`). |
| `breakpoint` | `string \| null` | Name of the active band (the largest whose min width ≤ `width`). |
| `up(name)` | `(string) => boolean` | `width >= min(name)` — like `@media (min-width)`. |
| `down(name)` | `(string) => boolean` | `width < min(name)` — like `@media (max-width)`. |
| `only(name)` | `(string) => boolean` | The active band is exactly `name`. |
| `between(min, max)` | `(string, string) => boolean` | `min(min) <= width < min(max)`. |

---

## Behavior notes

- **No baked-in bands.** The map is yours; the hook only interprets it. This is why the Bootstrap values live in the app, not the kit.
- **Pass a stable map.** Define `breakpoints` at module scope (or memoize it). An inline object literal changes identity every render and defeats the internal `useMemo`.
- **Tear-free + SSR-safe** via `useSyncExternalStore` (width is `0` on the server, so `breakpoint` resolves to your smallest band until hydration).
- **Self-contained.** Per kit rules it does not import [[useScreen]]; it owns its own width subscription so a single file stays copy-out-able.

---

## Recipe — app-level wrapper with named flags

Wrap it once in your app to expose framework-flavored flags (this is exactly how the AH Wellness Hub app does it):

```js
// app: src/hooks/useResponsive.js
import { useBreakpoint } from '../shared/hooks/useBreakpoint';

const BREAKPOINTS = { xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };

export const useResponsive = () => {
  const { width, breakpoint, up, down, only } = useBreakpoint(BREAKPOINTS);
  return {
    width,
    breakpoint,
    isMobile: down('md'),   // < 768
    isTablet: only('md'),   // 768–992
    isDesktop: up('lg'),    // ≥ 992
  };
};
```

---

## Internal design

### Width → active band

A width subscription (via `useSyncExternalStore`) feeds a memoized derivation: sort the map ascending, pick the last band whose min width is `≤ width`, and build the `up/down/only/between` helpers as closures over that width.

```mermaid
flowchart TD
  W["window resize"] -->|subscribe| S["useSyncExternalStore → width"]
  S --> M{"useMemo(width, breakpoints)"}
  M --> SORT["sort entries asc by min width"]
  SORT --> PICK["active = last band where width >= min"]
  PICK --> OUT["{ width, breakpoint, up, down, only, between }"]
```

---

## React primitives used

| Primitive | Role in the hook |
|-----------|------------------|
| `useSyncExternalStore` | Tear-free, SSR-safe width subscription. |
| `useMemo` | Derive the active band + helper closures from `width` + `breakpoints`. |

---

## See also

- [[useScreen]] — raw size + orientation, no bands
- [[useMediaQuery]] — subscribe to an explicit media query instead
- [[Home]]
