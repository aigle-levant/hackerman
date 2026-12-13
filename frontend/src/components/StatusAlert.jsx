export function StatusAlert({ type = 'info', message }) {
  if (!message) return null;

  const className =
    type === 'error'
      ? 'alert alert-error'
      : type === 'success'
        ? 'alert alert-success'
        : 'alert alert-info';

  return (
    <div className={className} role={type === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  );
}

export function LoadingBox({ message = 'Loading...' }) {
  return (
    <div className="surface-card loading-box" role="status">
      {message}
    </div>
  );
}
