/**
 * State machine for `usePagination`: `{ page, itemsPerPage }`.
 * Kept separate so the transitions are testable in isolation (React-free).
 */

/** Action types for the pagination reducer. */
export const PAGINATION_ACTIONS = {
  SET_PAGE: 'SET_PAGE',
  SET_PER_PAGE: 'SET_PER_PAGE',
  RESET: 'RESET',
};

/**
 * Lazy initializer for `useReducer`.
 * @param {number} itemsPerPage Initial rows per page.
 */
export const initPaginationState = (itemsPerPage) => ({ page: 1, itemsPerPage });

/** Reducer for the pagination state machine. */
export function paginationReducer(state, action) {
  switch (action.type) {
    case PAGINATION_ACTIONS.SET_PAGE:
      return { ...state, page: action.page };
    case PAGINATION_ACTIONS.SET_PER_PAGE:
      // Changing page size always returns to the first page.
      return { page: 1, itemsPerPage: action.itemsPerPage };
    case PAGINATION_ACTIONS.RESET:
      return { ...state, page: 1 };
    default:
      return state;
  }
}
