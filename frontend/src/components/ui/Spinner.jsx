const sizes = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-4',
  lg: 'h-12 w-12 border-4',
}

export default function Spinner({ size = 'md', className = '', label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center" role="status" aria-label={label}>
      <div className={`${sizes[size] || sizes.md} animate-spin rounded-full border-primary-200 border-t-primary-600 ${className}`} />
      <span className="sr-only">{label}</span>
    </div>
  )
}
