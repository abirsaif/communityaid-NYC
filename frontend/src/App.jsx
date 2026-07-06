import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import BrowsePage from './pages/BrowsePage.jsx'
import DetailPage from './pages/DetailPage.jsx'
import SubmitPage from './pages/SubmitPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import SavedPage from './pages/SavedPage.jsx'

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<BrowsePage />} />
          <Route path="/resources/:id" element={<DetailPage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          CommunityAid NYC — a student project connecting New Yorkers to free
          meals, shelter, health care, clothing, and community events.
        </div>
      </footer>
    </div>
  )
}

function NotFound() {
  return (
    <div className="empty">
      <h2>Page not found</h2>
      <p>The page you’re looking for doesn’t exist.</p>
    </div>
  )
}
