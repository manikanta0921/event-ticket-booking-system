const variants = {
  info: 'border-primary-200 bg-primary-50 text-primary-700',
  success: 'border-success-600/30 bg-success-50 text-success-700',
  warning: 'border-warning-600/30 bg-warning-50 text-warning-700',
  error: 'border-danger-600/30 bg-danger-50 text-danger-700',
}

export default function Alert({ variant = 'info', message, title, className = '', ...props }) {
  if (!message && !title) return null
  return (
    <div className={`rounded-lg border px-4 py-3 text-small ${variants[variant] || variants.info} ${className}`} role="alert" {...props}>
      {title && <p className="font-medium">{title}</p>}
      {message && <p className={title ? 'mt-1' : ''}>{message}</p>}
    </div>
  )
}
