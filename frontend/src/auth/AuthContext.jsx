import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { userLogin, userSignup, listBookmarks } from '../api.js'

const AuthContext = createContext(null)

const STORAGE_KEY = 'communityaid.auth'

// Load any saved session (username + password) from a previous visit. We store
// the credentials the same way the admin screen does — in the browser — so the
// user stays signed in across refreshes. (A production app would use a token;
// this mirrors the app's existing HTTP Basic pattern for consistency.)
function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [creds, setCreds] = useState(loadSaved)
  const [bookmarks, setBookmarks] = useState(new Set())

  // Persist / clear the session whenever it changes.
  useEffect(() => {
    if (creds) localStorage.setItem(STORAGE_KEY, JSON.stringify(creds))
    else localStorage.removeItem(STORAGE_KEY)
  }, [creds])

  // Whenever we have a session, pull that user's saved bookmarks.
  useEffect(() => {
    if (!creds) {
      setBookmarks(new Set())
      return
    }
    listBookmarks(creds)
      .then((ids) => setBookmarks(new Set(ids)))
      .catch(() => setBookmarks(new Set()))
  }, [creds])

  async function login(username, password) {
    await userLogin({ username, password })
    setCreds({ username, password })
  }

  async function signup(username, password) {
    await userSignup({ username, password })
    setCreds({ username, password })
  }

  function logout() {
    setCreds(null)
  }

  const value = useMemo(
    () => ({
      user: creds ? { username: creds.username } : null,
      creds,
      bookmarks,
      setBookmarks,
      login,
      signup,
      logout,
    }),
    [creds, bookmarks]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
