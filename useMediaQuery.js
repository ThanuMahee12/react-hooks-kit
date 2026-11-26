import { useSyncExternalStore, useCallback } from 'react';

/**
 * Subscribe to an arbitrary CSS media query.
 *
 * Tear-free and SSR-safe via `useSyncExternalStore` (returns `false` on the
 * server, then re-renders with the real match on the client).
 *
 * @param {string} query CSS media query string, e.g. '(min-width: 768px)'.
 * @returns {boolean} Whether the query currently matches.
 */
export const useMediaQuery = (query) => {
  const subscribe = useCallback(
    (callback) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', callback);
      return () => mql.removeEventListener('change', callback);
    },
    [query]
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  const getServerSnapshot = () => false;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};

export default useMediaQuery;
