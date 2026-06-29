import { useState, useEffect } from 'react'
import {
  adminLogin,
  listPending,
  approveResource,
  rejectResource,
} from '../api.js'

export default function AdminPage() {
  // Credentials live only in memory for the session.
  const [creds, setCreds] = useState(null)

  if (!creds) {
    return <LoginForm onLogin={setCreds} />
  }
  return <Dashboard creds={creds} onLogout={() => setCreds(null)} />
}

function LoginForm({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const candidate = { username, password }
    try {
      await adminLogin(candidate)
      onLogin(candidate)
    } catch (err) {
      setError(
        err.status === 401
          ? 'Incorrect username or password.'
          : 'Could not reach the server.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="panel" style={{ maxWidth: 420, margin: '24px auto' }}>
      <h1>Admin sign in</h1>
      <p>Sign in to review and moderate submitted resources.</p>
      {error && <div className="notice notice-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </div>
        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

function Dashboard({ creds, onLogout }) {
  const [pending, setPending] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actingId, setActingId] = useState(null)

  function load() {
    setLoading(true)
    setError(null)
    listPending(creds)
      .then(setPending)
      .catch(() => setError('Could not load the moderation queue.'))
      .finally(() => setLoading(false))
  }

  // Load the queue once when the dashboard mounts.
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function act(id, action) {
    setActingId(id)
    try {
      if (action === 'approve') await approveResource(id, creds)
      else await rejectResource(id, creds)
      // Remove the item from the queue locally for instant feedback.
      setPending((list) => list.filter((r) => r.id !== id))
    } catch {
      setError('That action failed. Please try again.')
    } finally {
      setActingId(null)
    }
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 24,
        }}
      >
        <h1 style={{ margin: 0 }}>Moderation queue</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={load} disabled={loading}>
            Refresh
          </button>
          <button className="btn btn-outline" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div className="notice notice-error" style={{ marginTop: 16 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading…</div>
      ) : !pending || pending.length === 0 ? (
        <div className="empty">
          <h2>All caught up 🎉</h2>
          <p>There are no resources awaiting review.</p>
        </div>
      ) : (
        <div style={{ marginTop: 18 }}>
          <p className="results-meta">
            {pending.length} submission{pending.length === 1 ? '' : 's'} awaiting
            review
          </p>
          {pending.map((r) => (
            <div className="admin-item" key={r.id}>
              <div className="row">
                <div>
                  <span className="badge badge-pending">Pending</span>{' '}
                  <span className="badge">{r.category}</span>
                  <h3 style={{ margin: '8px 0 4px' }}>{r.name}</h3>
                  {r.description && (
                    <p style={{ margin: '0 0 6px', color: 'var(--gray-700)' }}>
                      {r.description}
                    </p>
                  )}
                  <div className="meta" style={{ color: 'var(--gray-500)' }}>
                    {[r.borough, r.zipCode, r.address].filter(Boolean).join(' · ')}
                  </div>
                  {r.submittedBy && (
                    <div className="meta" style={{ color: 'var(--gray-500)' }}>
                      Submitted by: {r.submittedBy}
                    </div>
                  )}
                </div>
                <div className="actions">
                  <button
                    className="btn btn-success"
                    disabled={actingId === r.id}
                    onClick={() => act(r.id, 'approve')}
                  >
                    Approve
                  </button>
                  <button
                    className="btn btn-danger"
                    disabled={actingId === r.id}
                    onClick={() => act(r.id, 'reject')}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
