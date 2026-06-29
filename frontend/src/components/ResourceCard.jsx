import { Link } from 'react-router-dom'

export default function ResourceCard({ resource }) {
  const place = [resource.borough, resource.zipCode].filter(Boolean).join(' · ')
  return (
    <article className="card">
      <span className="badge">{resource.category}</span>
      <h3>
        <Link to={`/resources/${resource.id}`}>{resource.name}</Link>
      </h3>
      {resource.description && (
        <p className="desc">{truncate(resource.description, 120)}</p>
      )}
      <div className="meta">{place || 'NYC'}</div>
      {resource.hours && <div className="meta">🕒 {resource.hours}</div>}
    </article>
  )
}

function truncate(text, max) {
  if (text.length <= max) return text
  return text.slice(0, max).trimEnd() + '…'
}
