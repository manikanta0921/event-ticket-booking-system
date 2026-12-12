export default function Card({ title, subtitle, children, footer, className = '', headerClassName = '', bodyClassName = '', ...props }) {
  return (
    <div className={`rounded-xl border border-border bg-surface shadow-sm ${className}`} {...props}>
      {(title || subtitle) && (
        <div className={`border-b border-border px-5 py-4 ${headerClassName}`}>
          {title && <h3 className="text-h4 text-foreground">{title}</h3>}
          {subtitle && <p className="mt-1 text-small text-muted">{subtitle}</p>}
        </div>
      )}
      <div className={`px-5 py-4 ${bodyClassName}`}>{children}</div>
      {footer && <div className="border-t border-border px-5 py-4">{footer}</div>}
    </div>
  )
}
