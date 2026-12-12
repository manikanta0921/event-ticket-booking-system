import PageLayout from '../components/layout/PageLayout'
import { useAuth } from '../context/AuthContext'

export default function PlaceholderPage({ title = 'Page', description = 'This section is coming soon.' }) {
  const { user, isAuthenticated } = useAuth()
  return (
    <PageLayout>
      <div className="mx-auto max-w-2xl rounded-xl border border-border bg-surface p-8 text-center shadow-sm">
        <h1 className="text-h2 text-foreground">{title}</h1>
        <p className="mt-3 text-body text-muted">{description}</p>
        {isAuthenticated && user && (
          <p className="mt-4 text-small text-muted">Signed in as {user.email || user.sub}</p>
        )}
      </div>
    </PageLayout>
  )
}
