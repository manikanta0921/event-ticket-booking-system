import { forwardRef } from 'react'

const Select = forwardRef(function Select(
  { label, error, helperText, required = false, options = [], placeholder, className = '', containerClassName = '', children, ...props },
  ref
) {
  const id = props.id || props.name
  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      {label && (
        <label htmlFor={id} className="text-small font-medium text-foreground">
          {label}
          {required && <span className="ml-1 text-danger-600" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        aria-invalid={!!error}
        className={[
          'w-full rounded-lg border bg-surface px-3 py-2 text-body text-foreground',
          'transition-colors duration-150',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
          'disabled:cursor-not-allowed disabled:bg-background disabled:text-muted',
          error ? 'border-danger-500 focus:ring-danger-500 focus:border-danger-500' : 'border-border',
          className,
        ].join(' ')}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
        {children}
      </select>
      {error && <p className="text-caption text-danger-600" role="alert">{error}</p>}
      {!error && helperText && <p className="text-caption text-muted">{helperText}</p>}
    </div>
  )
})

export default Select
