import { forwardRef } from 'react'

const Checkbox = forwardRef(function Checkbox(
  { label, error, className = '', containerClassName = '', ...props },
  ref
) {
  const id = props.id || props.name
  return (
    <div className={`flex items-start gap-2 ${containerClassName}`}>
      <input
        ref={ref}
        id={id}
        type="checkbox"
        className={[
          'mt-1 h-4 w-4 rounded border-border text-primary-600',
          'focus:ring-2 focus:ring-primary-500',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className,
        ].join(' ')}
        {...props}
      />
      {label && (
        <label htmlFor={id} className="text-small text-foreground">
          {label}
        </label>
      )}
      {error && <p className="text-caption text-danger-600" role="alert">{error}</p>}
    </div>
  )
})

export default Checkbox
