const variants = {
  default: 'bg-background text-foreground border border-border',
  primary: 'bg-primary-100 text-primary-700',
  secondary: 'bg-secondary-100 text-secondary-700',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  danger: 'bg-danger-50 text-danger-700',
  outline: 'border border-border text-muted bg-transparent',
}

const sizes = {
  sm: 'px-2 py-0.5 text-caption',
  md: 'px-2.5 py-1 text-small',
}

export default function Badge({ children, variant = 'default', size = 'md', className = '', ...props }) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full font-medium',
        variants[variant] || variants.default,
        sizes[size] || sizes.md,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </span>
  )
}
