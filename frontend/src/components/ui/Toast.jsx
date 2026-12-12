const variants = {
  success: 'border-success-600 bg-success-50 text-success-700',
  error: 'border-danger-600 bg-danger-50 text-danger-700',
  warning: 'border-warning-600 bg-warning-50 text-warning-700',
  info: 'border-primary-600 bg-primary-50 text-primary-700',
}

export default function Toast({ message, type = 'info', onClose, className = '' }) {
  if (!message) return null
  return (
    <div className={`flex items-start justify-between gap-3 rounded-lg border-l-4 bg-surface px-4 py-3 shadow-lg ${variants[type] || variants.info} ${className}`} role="status">
      <p className="text-small">{message}</p>
      {onClose && (
        <button type="button" onClick={onClose} className="text-muted hover:text-foreground" aria-label="Dismiss notification">
          ✕
        </button>
      )}
    </div>
  )
}
