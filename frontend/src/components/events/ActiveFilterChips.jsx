export default function ActiveFilterChips({ filters, onRemove }) {
  const chips = []
  if (filters.name) chips.push({ key: 'name', label: `Name: ${filters.name}` })
  if (filters.venue) chips.push({ key: 'venue', label: `Venue: ${filters.venue}` })
  if (filters.category) chips.push({ key: 'category', label: `Category: ${filters.category}` })
  if (filters.minPrice) chips.push({ key: 'minPrice', label: `Min $${filters.minPrice}` })
  if (filters.maxPrice) chips.push({ key: 'maxPrice', label: `Max $${filters.maxPrice}` })
  if (filters.freeOnly) chips.push({ key: 'freeOnly', label: 'Free only' })
  if (filters.datePreset) chips.push({ key: 'datePreset', label: `Date: ${filters.datePreset}` })
  if (filters.availability && filters.availability !== 'all') chips.push({ key: 'availability', label: 'Available only' })

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemove(chip.key)}
          className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-3 py-1 text-small text-primary-700 transition-colors hover:bg-primary-200"
        >
          {chip.label}
          <span aria-hidden="true">×</span>
        </button>
      ))}
    </div>
  )
}
