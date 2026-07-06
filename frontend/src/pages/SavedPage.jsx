import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { listBookmarkedResources } from '../api.js'
import ResourceCard from '../components/ResourceCard.jsx'

export default function SavedPage() {
  const { user, creds, bookmarks } = useAuth()
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)

  // Reload the saved list when the user or their bookmark set changes.
  useEffect(() => {
    if (!creds) return
    setLoading(true)
    listBookmarkedResources(creds)
      .then((data) => setResources(data))
      .catch(() => setResources([]))
      .finally(() => setLoading(false))
  }, [creds, bookmarks.size])

  if (!user) {
    return (
      <div className="empty">
        <h2>Sign in to see your saved resources</h2>
        <p>
          <Link to="/account">Sign in or create an account →</Link>
        </p>
      </div>
    )
  }

  return (
    <div>
      <section className="hero">
        <h1>Your saved resources</h1>
        <p>Resources you’ve bookmarked, kept to your account.</p>
      </section>

      {loading ? (
        <div className="loading">Loading…</div>
      ) : resources.length === 0 ? (
        <div className="empty">
          <h2>Nothing saved yet</h2>
          <p>
            Tap the ☆ on any resource to save it here.{' '}
            <Link to="/">Browse resources →</Link>
          </p>
        </div>
      ) : (
        <>
          <p className="results-meta">
            {resources.length} saved resource{resources.length === 1 ? '' : 's'}
          </p>
          <div className="card-grid">
            {resources.map((r) => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
