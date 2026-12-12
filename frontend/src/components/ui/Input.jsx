import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    required = false,
    className = '',
    containerClassName = '',
    leftIcon = null,
    ...props
  },
  ref
) {
  const inputId = props.id || props.name
  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-small font-medium text-foreground">
          {label}
          {required && <span className="ml-1 text-danger-600" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          className={[
            'w-full rounded-lg border bg-surface px-3 py-2 text-body text-foreground placeholder:text-muted',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
            'disabled:cursor-not-allowed disabled:bg-background disabled:text-muted',
            error ? 'border-danger-500 focus:ring-danger-500 focus:border-danger-500' : 'border-border',
            leftIcon ? 'pl-10' : '',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-caption text-danger-600" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${inputId}-helper`} className="text-caption text-muted">
          {helperText}
        </p>
      )}
    </div>
  )
})

export default Input
