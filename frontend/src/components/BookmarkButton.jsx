import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { addBookmark, removeBookmark } from '../api.js'

/**
 * Star toggle for saving a resource. If the visitor isn't signed in, clicking
 * sends them to the account page. Saved state comes from the auth context so
 * every card stays in sync.
 */
export default function BookmarkButton({ resource }) {
  const { user, creds, bookmarks, setBookmarks } = useAuth()
  const navigate = useNavigate()
  const saved = bookmarks.has(resource.id)

  async function toggle(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/account')
      return
    }
    // Optimistic update, reverting on failure.
    const next = new Set(bookmarks)
    if (saved) next.delete(resource.id)
    else next.add(resource.id)
    setBookmarks(next)
    try {
      if (saved) await removeBookmark(resource.id, creds)
      else await addBookmark(resource.id, creds)
    } catch {
      setBookmarks(bookmarks) // revert
    }
  }

  return (
    <button
      type="button"
      className={`bookmark-btn${saved ? ' is-saved' : ''}`}
      onClick={toggle}
      title={
        !user ? 'Sign in to save' : saved ? 'Remove from saved' : 'Save resource'
      }
      aria-pressed={saved}
    >
      {saved ? '★' : '☆'}
    </button>
  )
}
