import { useSyncExternalStore, useMemo } from 'react';

/**
 * Subscribe to the facts that define a "device": viewport width plus pointer /
 * hover capability (which can change, e.g. docking a tablet to a mouse).
 */
const subscribe = (callback) => {
  const coarse = window.matchMedia('(pointer: coarse)');
  const hover = window.matchMedia('(hover: hover)');
  window.addEventListener('resize', callback);
  coarse.addEventListener('change', callback);
  hover.addEventListener('change', callback);
  return () => {
    window.removeEventListener('resize', callback);
    coarse.removeEventListener('change', callback);
    hover.removeEventListener('change', callback);
  };
};

// Stable string snapshot: "width,touch,hover" (fresh objects would loop the store).
const getSnapshot = () =>
  `${window.innerWidth},` +
  `${window.matchMedia('(pointer: coarse)').matches ? 1 : 0},` +
  `${window.matchMedia('(hover: hover)').matches ? 1 : 0}`;

const getServerSnapshot = () => '0,0,0';

/**
 * Classify the device by **capability** (touch / hover / pointer) and a coarse
 * width bucket (`mobile` / `tablet` / `desktop`).
 *
 * Capability flags come from media features (`(pointer: coarse)`, `(hover: hover)`)
 * — intrinsic device facts, not styling breakpoints. The width thresholds are
 * **options with sensible defaults**, so the kit bakes in no fixed grid; override
 * them to match your app's idea of a phone/tablet.
 *
 * Tear-free and SSR-safe via `useSyncExternalStore` (assumes `desktop`, no touch,
 * on the server, then re-renders on the client).
 *
 * @param {Object} [options]
 * @param {number} [options.mobileMax=768]  Width (px) below which → `mobile`.
 * @param {number} [options.tabletMax=1024] Width (px) below which (and ≥ mobileMax) → `tablet`.
 * @returns {{
 *   width: number,
 *   type: 'mobile' | 'tablet' | 'desktop',
 *   isMobile: boolean,
 *   isTablet: boolean,
 *   isDesktop: boolean,
 *   isTouch: boolean,
 *   hasHover: boolean,
 * }}
 */
export const useDevice = ({ mobileMax = 768, tabletMax = 1024 } = {}) => {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return useMemo(() => {
    const [width, touch, hover] = snapshot.split(',').map(Number);

    // width 0 = server/pre-hydration → assume desktop to avoid a mobile flash.
    const type =
      width === 0
        ? 'desktop'
        : width < mobileMax
        ? 'mobile'
        : width < tabletMax
        ? 'tablet'
        : 'desktop';

    return {
      width,
      type,
      isMobile: type === 'mobile',
      isTablet: type === 'tablet',
      isDesktop: type === 'desktop',
      isTouch: touch === 1,
      hasHover: hover === 1,
    };
  }, [snapshot, mobileMax, tabletMax]);
};

export default useDevice;
