import { useSyncExternalStore, useMemo } from 'react';

/**
 * Subscribe to viewport changes (resize + orientation change).
 * Shared module-level subscription — React fans it out to every consumer.
 */
const subscribe = (callback) => {
  window.addEventListener('resize', callback);
  window.addEventListener('orientationchange', callback);
  return () => {
    window.removeEventListener('resize', callback);
    window.removeEventListener('orientationchange', callback);
  };
};

// Snapshot must be a referentially-stable primitive, so we encode W,H as a
// string and parse it (memoized) in the hook — returning a fresh object here
// would loop useSyncExternalStore.
const getSnapshot = () => `${window.innerWidth},${window.innerHeight}`;
const getServerSnapshot = () => '0,0';

/**
 * Track the viewport size — generic and breakpoint-free.
 *
 * Reports only raw dimensions and orientation; deciding what counts as
 * "mobile" is a consumer concern (see `useBreakpoint` or `useMediaQuery`).
 *
 * Tear-free and SSR-safe via `useSyncExternalStore` (falls back to 0×0 on the
 * server, then re-renders with the real size on the client).
 *
 * @returns {{ width: number, height: number, orientation: 'portrait' | 'landscape' }}
 */
export const useScreen = () => {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return useMemo(() => {
    const [width, height] = snapshot.split(',').map(Number);
    return {
      width,
      height,
      orientation: height >= width ? 'portrait' : 'landscape',
    };
  }, [snapshot]);
};

export default useScreen;
