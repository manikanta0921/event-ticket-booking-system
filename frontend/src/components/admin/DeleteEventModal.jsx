import Modal from '../ui/Modal'
import Button from '../ui/Button'

export default function DeleteEventModal({ open, onClose, onConfirm, loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Delete Event?"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>Confirm Delete</Button>
        </>
      }
    >
      <p className="text-body text-muted">
        Are you sure you want to delete this event? This action may affect existing bookings.
      </p>
    </Modal>
  )
}
