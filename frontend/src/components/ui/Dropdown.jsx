import { useEffect, useRef, useState } from 'react'

export default function Dropdown({ trigger, items = [], align = 'right', className = '' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const alignment = align === 'right' ? 'right-0' : 'left-0'

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div className={`absolute ${alignment} z-40 mt-2 min-w-[180px] rounded-lg border border-border bg-surface py-1 shadow-lg`}>
          {items.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                item.onClick?.()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-small text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              disabled={item.disabled}
            >
              {item.icon && <span className="text-muted">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
