import Modal from '../ui/Modal'
import EventFilters from './EventFilters'

export default function FilterDrawer({ open, onClose, filters, onChange, onApply, onClear, activeCount }) {
  return (
    <Modal open={open} onClose={onClose} title="Filters" size="md">
      <EventFilters
        filters={filters}
        onChange={onChange}
        onApply={() => {
          onApply()
          onClose()
        }}
        onClear={onClear}
        activeCount={activeCount}
      />
    </Modal>
  )
}
