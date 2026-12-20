// Browser history.length includes external pages and about:blank; React Router's
// history index records navigations made within the current app session.
export function canGoBackInApp(historyState) {
  return Number.isInteger(historyState?.idx) && historyState.idx > 0;
}
