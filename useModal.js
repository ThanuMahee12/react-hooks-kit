import {
  useReducer,
  useCallback,
  useEffect,
  useRef,
  useId,
  useDeferredValue,
} from 'react';
import { MODAL_ACTIONS, initModalState, modalReducer } from './reducers/useModal';

/**
 * Manage open/close state for a modal (or any dismissible overlay), with
 * optional payload data attached while open.
 *
 * Generic and React-only — no app context (store, router, UI library).
 *
 * The shell state (`isOpen` / `modalData`) updates urgently so the overlay
 * opens instantly. For modals with expensive bodies, read `deferredData`
 * instead: React renders it as a non-blocking transition, so a heavy body
 * never janks the open or a data switch between pages. `isPending` is true
 * while that deferred body is catching up — use it for a subtle loading hint.
 *
 * @param {boolean} [initialOpen=false] Whether the modal starts open.
 * @param {Object} [options]
 * @param {number} [options.closeDelay=150] How long (ms) to retain `modalData`
 *   after `close()` so exit animations can still read it. Pass `0` to clear
 *   immediately (no exit animation).
 * @returns {{
 *   isOpen: boolean,
 *   modalData: any,
 *   deferredData: any,
 *   isPending: boolean,
 *   titleId: string,
 *   open: (data?: any) => void,
 *   close: () => void,
 *   toggle: () => void,
 *   setModalData: (data: any) => void,
 * }} Modal state and handlers.
 */
export const useModal = (initialOpen = false, { closeDelay = 150 } = {}) => {
  const titleId = useId();
  const [state, dispatch] = useReducer(modalReducer, initialOpen, initModalState);

  // Heavy modal bodies read this; it lags behind `state.data` without blocking
  // the (urgent) shell render, keeping opens and page-to-page swaps smooth.
  const deferredData = useDeferredValue(state.data);
  const isPending = state.data !== deferredData;

  // Track the pending "clear data" timer so we can cancel it on re-open and
  // on unmount — avoids the leak/race where a fast close→open gets its fresh
  // data wiped by a stale timeout.
  const clearTimer = useRef(null);

  const cancelClear = useCallback(() => {
    if (clearTimer.current) {
      clearTimeout(clearTimer.current);
      clearTimer.current = null;
    }
  }, []);

  const open = useCallback(
    (data = null) => {
      cancelClear();
      dispatch({ type: MODAL_ACTIONS.OPEN, data });
    },
    [cancelClear]
  );

  const close = useCallback(() => {
    dispatch({ type: MODAL_ACTIONS.CLOSE });
    cancelClear();
    if (closeDelay > 0) {
      clearTimer.current = setTimeout(() => {
        clearTimer.current = null;
        dispatch({ type: MODAL_ACTIONS.CLEAR });
      }, closeDelay);
    } else {
      dispatch({ type: MODAL_ACTIONS.CLEAR });
    }
  }, [cancelClear, closeDelay]);

  const toggle = useCallback(() => {
    dispatch({ type: MODAL_ACTIONS.TOGGLE });
  }, []);

  const setModalData = useCallback((data) => {
    dispatch({ type: MODAL_ACTIONS.SET_DATA, data });
  }, []);

  // Cancel any pending clear when the consumer unmounts.
  useEffect(() => cancelClear, [cancelClear]);

  return {
    // state
    isOpen: state.isOpen,
    modalData: state.data,
    // display helpers (for expensive bodies)
    deferredData,
    isPending,
    titleId,
    // handlers
    open,
    close,
    toggle,
    setModalData,
  };
};

export default useModal;
