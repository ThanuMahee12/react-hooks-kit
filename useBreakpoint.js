import { useSyncExternalStore, useMemo } from 'react';

/** Subscribe to viewport width changes. */
const subscribe = (callback) => {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
};

const getWidth = () => window.innerWidth;
const getServerWidth = () => 0;

/**
 * Derive the active responsive band from a **consumer-supplied** breakpoint map
 * — the kit bakes in no breakpoints of its own.
 *
 * Pass a stable (module-level) object of `name → min width (px)`, mirroring
 * `@media (min-width: …)` semantics, e.g.:
 *
 * ```js
 * const BP = { xs: 0, sm: 576, md: 768, lg: 992, xl: 1200 };
 * const { breakpoint, up, down, only } = useBreakpoint(BP);
 * ```
 *
 * Tear-free and SSR-safe via `useSyncExternalStore`.
 *
 * @param {Object<string, number>} breakpoints Map of band name → min width (px).
 * @returns {{
 *   width: number,
 *   breakpoint: string | null,
 *   up: (name: string) => boolean,
 *   down: (name: string) => boolean,
 *   only: (name: string) => boolean,
 *   between: (minName: string, maxName: string) => boolean,
 * }}
 */
export const useBreakpoint = (breakpoints) => {
  const width = useSyncExternalStore(subscribe, getWidth, getServerWidth);

  return useMemo(() => {
    // Ascending by min width so the last match wins.
    const sorted = Object.entries(breakpoints).sort((a, b) => a[1] - b[1]);

    let breakpoint = sorted[0]?.[0] ?? null;
    for (const [name, min] of sorted) {
      if (width >= min) breakpoint = name;
      else break;
    }

    const minOf = (name) => breakpoints[name] ?? 0;

    return {
      width,
      breakpoint,
      // width >= min(name)
      up: (name) => width >= minOf(name),
      // width < min(name)
      down: (name) => width < minOf(name),
      // the active band is exactly `name`
      only: (name) => breakpoint === name,
      // min(minName) <= width < min(maxName)
      between: (minName, maxName) =>
        width >= minOf(minName) && width < minOf(maxName),
    };
  }, [width, breakpoints]);
};

export default useBreakpoint;
