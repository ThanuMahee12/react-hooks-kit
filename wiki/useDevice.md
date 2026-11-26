# useDevice

Classify the device by **capability** (touch / hover / pointer) and a coarse width bucket (`mobile` / `tablet` / `desktop`). The capability flags are the part [[useBreakpoint]] and [[useScreen]] can't give you — intrinsic device facts, not styling breakpoints.

```js
import { useDevice } from './shared/hooks/useDevice';
```

---

## Signature

```ts
useDevice(options?: { mobileMax?: number, tabletMax?: number }): DeviceResult
```

---

## Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `options.mobileMax` | `number` | `768` | Width (px) **below** which the device is `mobile`. |
| `options.tabletMax` | `number` | `1024` | Width (px) below which (and ≥ `mobileMax`) the device is `tablet`; at or above → `desktop`. |

Thresholds are overridable options with sensible defaults — the kit bakes in no fixed grid.

---

## Return value

| Key | Type | Description |
|-----|------|-------------|
| `width` | `number` | Current viewport width (SSR: `0`). |
| `type` | `'mobile' \| 'tablet' \| 'desktop'` | Coarse bucket from width (`desktop` on the server). |
| `isMobile` | `boolean` | `type === 'mobile'`. |
| `isTablet` | `boolean` | `type === 'tablet'`. |
| `isDesktop` | `boolean` | `type === 'desktop'`. |
| `isTouch` | `boolean` | `(pointer: coarse)` matches — a touch primary pointer. |
| `hasHover` | `boolean` | `(hover: hover)` matches — the primary pointer can hover. |

---

## Behavior notes

- **Capability ≠ width.** `isTouch` / `hasHover` come from media features, so a large touchscreen reads as touch and a small desktop window doesn't. Use these for interaction decisions (tap targets, hover menus); use the width bucket for layout.
- **Capabilities are live.** Docking a tablet to a mouse flips `hasHover` — the hook re-subscribes to those media queries, not just `resize`.
- **Overridable thresholds.** Defaults are device conventions (768 / 1024), not a CSS framework's grid; pass your own if needed.
- **Tear-free + SSR-safe** via `useSyncExternalStore`; assumes `desktop` + no touch on the server to avoid a mobile flash, then corrects on hydration.
- **vs. [[useBreakpoint]].** Reach for `useBreakpoint(map)` when you need your framework's exact bands (sm/md/lg/…). Reach for `useDevice` when you care about *device class or capability*.

---

## Recipe — layout by width, interaction by capability

```js
function Toolbar() {
  const { isMobile, isTouch } = useDevice();

  return (
    <nav>
      {isMobile ? <Hamburger /> : <FullMenu />}
      {/* bigger hit areas on touch, regardless of width */}
      <button style={{ minHeight: isTouch ? 44 : 32 }}>Action</button>
    </nav>
  );
}
```

---

## Internal design

### Capability + width → device

`useSyncExternalStore` subscribes to `resize` **and** the `(pointer: coarse)` / `(hover: hover)` media queries, reads a stable `"width,touch,hover"` string snapshot, and a `useMemo` derives the bucket + flags.

```mermaid
flowchart TD
  R["window resize"] -->|subscribe| S["useSyncExternalStore"]
  P["matchMedia('(pointer: coarse)')"] -->|change| S
  H["matchMedia('(hover: hover)')"] -->|change| S
  S -->|getSnapshot| SNAP["'width,touch,hover'"]
  SNAP --> M["useMemo"]
  M --> T{"width bucket"}
  T --> OUT["{ type, isMobile/Tablet/Desktop, isTouch, hasHover, width }"]
  SRV["getServerSnapshot → '0,0,0' (desktop)"] -.->|SSR| S
```

---

## React primitives used

| Primitive | Role in the hook |
|-----------|------------------|
| `useSyncExternalStore` | Tear-free, SSR-safe subscription to width + pointer/hover media queries. |
| `useMemo` | Derive the device bucket + capability flags from the snapshot. |

---

## See also

- [[useBreakpoint]] — framework bands from a width map
- [[useScreen]] — raw size + orientation
- [[useMediaQuery]] — any single media query
- [[Home]]
