import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getResource } from '../api.js'

export default function DetailPage() {
  const { id } = useParams()
  const [resource, setResource] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    getResource(id)
      .then(setResource)
      .catch((err) => {
        if (err.status === 404) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="loading">Loading…</div>

  if (notFound || !resource) {
    return (
      <div className="empty">
        <h2>Resource not found</h2>
        <p>This resource may have been removed or is awaiting approval.</p>
        <Link className="back-link" to="/">
          ← Back to all resources
        </Link>
      </div>
    )
  }

  const rows = [
    ['Category', resource.category],
    ['Borough', resource.borough],
    ['Address', resource.address],
    ['ZIP code', resource.zipCode],
    ['Hours', resource.hours],
    ['Phone', resource.phone],
    [
      'Website',
      resource.website ? (
        <a href={resource.website} target="_blank" rel="noreferrer">
          {resource.website}
        </a>
      ) : null,
    ],
  ].filter(([, value]) => value)

  return (
    <div className="detail">
      <span className="badge">{resource.category}</span>
      <h1>{resource.name}</h1>
      {resource.description && <p>{resource.description}</p>}

      <dl className="detail-grid">
        {rows.map(([label, value]) => (
          <DetailRow key={label} label={label} value={value} />
        ))}
      </dl>

      <Link className="back-link" to="/">
        ← Back to all resources
      </Link>
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  )
}
