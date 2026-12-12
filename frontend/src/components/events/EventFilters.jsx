import { Select, Input, Checkbox, Button } from '../ui'

const categories = [
  { value: 'concert', label: 'Music & Concerts' },
  { value: 'conference', label: 'Technology & Business' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Arts & Culture' },
]

const datePresets = [
  { value: '', label: 'Any date' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'week', label: 'This Week' },
  { value: 'weekend', label: 'This Weekend' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Range' },
]

export default function EventFilters({ filters, onChange, onApply, onClear, activeCount }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-h4 text-foreground">Filters</h3>
        {activeCount > 0 && <span className="text-small text-muted">{activeCount} active</span>}
      </div>

      <div>
        <p className="mb-2 text-small font-medium text-foreground">Category</p>
        <Select
          value={filters.category}
          onChange={(e) => onChange('category', e.target.value)}
          options={categories}
          placeholder="All categories"
        />
      </div>

      <div>
        <p className="mb-2 text-small font-medium text-foreground">Date</p>
        <Select
          value={filters.datePreset}
          onChange={(e) => onChange('datePreset', e.target.value)}
          options={datePresets.filter((o) => o.value !== '')}
          placeholder="Any date"
        />
        {filters.datePreset === 'custom' && (
          <div className="mt-3 grid gap-2">
            <Input type="date" label="From" value={filters.dateFrom} onChange={(e) => onChange('dateFrom', e.target.value)} />
            <Input type="date" label="To" value={filters.dateTo} onChange={(e) => onChange('dateTo', e.target.value)} />
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-small font-medium text-foreground">Price</p>
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" min="0" placeholder="Min" value={filters.minPrice} onChange={(e) => onChange('minPrice', e.target.value)} />
          <Input type="number" min="0" placeholder="Max" value={filters.maxPrice} onChange={(e) => onChange('maxPrice', e.target.value)} />
        </div>
        <div className="mt-2 space-y-1">
          <Checkbox
            label="Free events only"
            checked={filters.freeOnly}
            onChange={(e) => onChange('freeOnly', e.target.checked)}
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-small font-medium text-foreground">Location</p>
        <Input placeholder="Venue" value={filters.venue} onChange={(e) => onChange('venue', e.target.value)} />
      </div>

      <div>
        <p className="mb-2 text-small font-medium text-foreground">Availability</p>
        <Select
          value={filters.availability}
          onChange={(e) => onChange('availability', e.target.value)}
          options={[
            { value: 'all', label: 'All' },
            { value: 'available', label: 'Available Tickets' },
          ]}
          placeholder="All"
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={onApply} className="flex-1">Apply</Button>
        <Button variant="outline" onClick={onClear} className="flex-1">Clear All</Button>
      </div>
    </div>
  )
}
