export default function EmptyState({ title = 'Nothing here yet', description, action, icon, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center ${className}`}>
      {icon && <div className="mb-4 text-muted">{icon}</div>}
      <h3 className="text-h4 text-foreground">{title}</h3>
      {description && <p className="mt-2 max-w-md text-small text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
