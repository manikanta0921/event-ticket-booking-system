import Modal from '../ui/Modal'
import Button from '../ui/Button'

export default function CancelBookingModal({ open, onClose, onConfirm, loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancel Your Booking?"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Keep Booking</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>Confirm Cancellation</Button>
        </>
      }
    >
      <p className="text-body text-muted">
        Are you sure you want to cancel this booking? Please review the cancellation policy before proceeding.
      </p>
    </Modal>
  )
}
