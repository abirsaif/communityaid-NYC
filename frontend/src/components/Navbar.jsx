import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function Navbar() {
  const { user } = useAuth()
  return (
    <header className="navbar">
      <div className="container">
        <Link to="/" className="brand">
          <span className="logo">CA</span>
          CommunityAid NYC
        </Link>
        <nav>
          <NavLink to="/" end>
            Browse
          </NavLink>
          <NavLink to="/submit">Submit a Resource</NavLink>
          <NavLink to="/saved">Saved</NavLink>
          <NavLink to="/admin">Admin</NavLink>
          <NavLink to="/account">{user ? user.username : 'Sign in'}</NavLink>
        </nav>
      </div>
    </header>
  )
}
