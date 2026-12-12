import { Input, Select, Button } from '../ui'

const CATEGORY_OPTIONS = [
  { value: '', label: 'All categories' },
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
]

export default function EventSearch({ filters, onChange, onSubmit, onClear, loading }) {
  return (
    <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl bg-surface/95 p-4 shadow-xl backdrop-blur md:grid-cols-4">
      <Input
        label="Event name"
        placeholder="Search events"
        value={filters.name}
        onChange={(e) => onChange('name', e.target.value)}
      />
      <Input
        label="Location"
        placeholder="City or venue"
        value={filters.venue}
        onChange={(e) => onChange('venue', e.target.value)}
      />
      <Select
        label="Category"
        value={filters.category}
        onChange={(e) => onChange('category', e.target.value)}
        options={CATEGORY_OPTIONS.filter((o) => o.value !== '')}
        placeholder="All categories"
      />
      <div className="flex items-end gap-2">
        <Button type="submit" loading={loading} className="w-full">Search</Button>
        <Button type="button" variant="ghost" onClick={onClear} className="w-full">Clear</Button>
      </div>
    </form>
  )
}
