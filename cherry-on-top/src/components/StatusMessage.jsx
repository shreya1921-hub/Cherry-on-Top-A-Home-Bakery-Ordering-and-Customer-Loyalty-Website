// Loading / error UI used by every page that fetches data
export function Loader({ text = 'Loading...' }) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" /> {text}
    </div>
  )
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="status error-box" role="alert">
      <p>{message}</p>
      {onRetry && <button className="btn btn-sm" onClick={onRetry}>Retry</button>}
    </div>
  )
}
