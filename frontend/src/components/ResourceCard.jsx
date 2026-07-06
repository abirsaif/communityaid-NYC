import { Link } from 'react-router-dom'
import { formatMiles } from '../utils/geo.js'
import BookmarkButton from './BookmarkButton.jsx'

export default function ResourceCard({ resource }) {
  const place = [resource.borough, resource.zipCode].filter(Boolean).join(' · ')
  return (
    <article className="card">
      <div className="card-top">
        <span className="badge">{resource.category}</span>
        <BookmarkButton resource={resource} />
      </div>
      <h3>
        <Link to={`/resources/${resource.id}`}>{resource.name}</Link>
      </h3>
      {resource.description && (
        <p className="desc">{truncate(resource.description, 120)}</p>
      )}
      <div className="meta">{place || 'NYC'}</div>
      {resource.hours && <div className="meta">🕒 {resource.hours}</div>}
      {resource._distance != null && (
        <div className="meta distance">📍 {formatMiles(resource._distance)} away</div>
      )}
    </article>
  )
}

function truncate(text, max) {
  if (text.length <= max) return text
  return text.slice(0, max).trimEnd() + '…'
}
