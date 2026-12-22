export function LoadingState() {
  return (
    <div className="loading-state" role="status">
      <span className="spinner" aria-hidden="true" />
      Loading products…
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-panel" role="alert">
      <h2>Unable to load products</h2>
      <p>{message}</p>
      <button type="button" className="primary-button" onClick={onRetry}>Try again</button>
    </div>
  );
}

export function EmptyState({ onClear }: { onClear?: () => void }) {
  return (
    <div className="state-panel" role="status">
      <h2>No products found</h2>
      <p>{onClear ? "Try another category or clear the filter." : "The catalog is currently empty."}</p>
      {onClear && <button type="button" className="primary-button" onClick={onClear}>Clear filter</button>}
    </div>
  );
}
