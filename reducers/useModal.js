/**
 * State machine for `useModal`: closed → open → closing → closed.
 * Kept separate so the transitions are testable in isolation.
 */

/** Action types for the modal reducer. */
export const MODAL_ACTIONS = {
  OPEN: 'OPEN',
  CLOSE: 'CLOSE',
  CLEAR: 'CLEAR',
  TOGGLE: 'TOGGLE',
  SET_DATA: 'SET_DATA',
};

/**
 * Lazy initializer for `useReducer`.
 * @param {boolean} initialOpen Whether the modal starts open.
 */
export const initModalState = (initialOpen = false) => ({
  isOpen: Boolean(initialOpen),
  data: null,
});

/** Reducer for the modal state machine. */
export function modalReducer(state, action) {
  switch (action.type) {
    case MODAL_ACTIONS.OPEN:
      return { isOpen: true, data: action.data ?? null };
    case MODAL_ACTIONS.CLOSE:
      // Keep `data` so the exit animation can still render it.
      return { ...state, isOpen: false };
    case MODAL_ACTIONS.CLEAR:
      return { ...state, data: null };
    case MODAL_ACTIONS.TOGGLE:
      return { ...state, isOpen: !state.isOpen };
    case MODAL_ACTIONS.SET_DATA:
      return { ...state, data: action.data };
    default:
      return state;
  }
}
