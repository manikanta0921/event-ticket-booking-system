import { forwardRef } from 'react'

const Radio = forwardRef(function Radio(
  { label, className = '', containerClassName = '', ...props },
  ref
) {
  const id = props.id || props.name
  return (
    <div className={`flex items-center gap-2 ${containerClassName}`}>
      <input
        ref={ref}
        id={id}
        type="radio"
        className={[
          'h-4 w-4 border-border text-primary-600',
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
    </div>
  )
})

export default Radio
