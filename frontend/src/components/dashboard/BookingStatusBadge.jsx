import Badge from '../ui/Badge'

const statusMap = {
  confirmed: 'success',
  pending: 'warning',
  cancelled: 'danger',
  completed: 'default',
}

export default function BookingStatusBadge({ status }) {
  const normalized = (status || '').toLowerCase()
  return <Badge variant={statusMap[normalized] || 'default'}>{status || 'Unknown'}</Badge>
}
