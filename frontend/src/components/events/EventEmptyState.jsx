import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'

export default function EventEmptyState({ onClear }) {
  return (
    <EmptyState
      title="No events found"
      description="Try adjusting your search or filters to discover more events."
      action={onClear ? <Button variant="outline" onClick={onClear}>Clear Filters</Button> : null}
    />
  )
}
