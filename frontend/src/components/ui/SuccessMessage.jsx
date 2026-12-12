import Alert from './Alert'

export default function SuccessMessage({ message, className = '' }) {
  return <Alert variant="success" message={message} className={className} />
}
