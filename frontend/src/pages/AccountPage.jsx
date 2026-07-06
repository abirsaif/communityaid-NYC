import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function AccountPage() {
  const { user, logout } = useAuth()
  if (user) return <AccountSummary user={user} onLogout={logout} />
  return <AuthForm />
}

function AccountSummary({ user, onLogout }) {
  const navigate = useNavigate()
  return (
    <div className="panel" style={{ maxWidth: 420, margin: '24px auto' }}>
      <h1>Your account</h1>
      <p>
        Signed in as <strong>{user.username}</strong>.
      </p>
      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        <button className="btn btn-primary" onClick={() => navigate('/saved')}>
          View saved resources
        </button>
        <button className="btn btn-outline" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </div>
  )
}

function AuthForm() {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') await signup(username.trim(), password)
      else await login(username.trim(), password)
      navigate('/saved')
    } catch (err) {
      if (mode === 'signup' && err.status === 409) {
        setError('That username is already taken.')
      } else if (mode === 'login' && err.status === 401) {
        setError('Incorrect username or password.')
      } else if (err.status === 400) {
        setError('Username and password are required (password min 6 characters).')
      } else {
        setError('Could not reach the server.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="panel" style={{ maxWidth: 420, margin: '24px auto' }}>
      <h1>{mode === 'signup' ? 'Create an account' : 'Sign in'}</h1>
      <p>
        {mode === 'signup'
          ? 'Sign up to save resources to your personal list.'
          : 'Sign in to see your saved resources.'}
      </p>
      {error && <div className="notice notice-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="acct-user">Username</label>
          <input
            id="acct-user"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </div>
        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="acct-pass">Password</label>
          <input
            id="acct-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <p style={{ marginTop: 14 }}>
        {mode === 'signup' ? 'Already have an account? ' : 'New here? '}
        <button
          type="button"
          className="linklike"
          onClick={() => {
            setMode(mode === 'signup' ? 'login' : 'signup')
            setError(null)
          }}
        >
          {mode === 'signup' ? 'Sign in' : 'Create one'}
        </button>
      </p>
    </div>
  )
}
