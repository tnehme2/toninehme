export function LoadingState() {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>Loading products…</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state error-state" role="alert">
      <h2>Unable to load products</h2>
      <p>{message}</p>
      <button className="secondary-button" type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}

export function EmptyState({ onClear }: { onClear?: () => void }) {
  return (
    <div className="state">
      <h2>No products found</h2>
      <p>{onClear ? "Try selecting a different category." : "There are no products available right now."}</p>
      {onClear && <button className="secondary-button" type="button" onClick={onClear}>Clear filter</button>}
    </div>
  );
}
