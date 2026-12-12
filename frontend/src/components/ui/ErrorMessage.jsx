import Alert from './Alert'

export default function ErrorMessage({ message, className = '' }) {
  return <Alert variant="error" message={message} className={className} />
}
