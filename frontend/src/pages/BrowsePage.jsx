import { useEffect, useState } from 'react'
import { listResources, getCategories, BOROUGHS } from '../api.js'
import ResourceCard from '../components/ResourceCard.jsx'

export default function BrowsePage() {
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState({ category: '', borough: '', zip: '' })
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load the category list once for the dropdown.
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  // Reload the list whenever a filter changes.
  useEffect(() => {
    setLoading(true)
    setError(null)
    listResources({
      category: filters.category,
      borough: filters.borough,
      zip: filters.zip.trim(),
    })
      .then((data) => setResources(data))
      .catch(() => setError('Could not load resources. Is the server running?'))
      .finally(() => setLoading(false))
  }, [filters])

  function update(field, value) {
    setFilters((f) => ({ ...f, [field]: value }))
  }

  function clearFilters() {
    setFilters({ category: '', borough: '', zip: '' })
  }

  const hasFilters = filters.category || filters.borough || filters.zip.trim()

  return (
    <div>
      <section className="hero">
        <h1>Free resources across all five boroughs</h1>
        <p>
          Find free meals, shelter, health care, clothing, donation centers, and
          community events near you in New York City — all in one place.
        </p>
      </section>

      <section className="filters">
        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={filters.category}
            onChange={(e) => update('category', e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="borough">Borough</label>
          <select
            id="borough"
            value={filters.borough}
            onChange={(e) => update('borough', e.target.value)}
          >
            <option value="">All boroughs</option>
            {BOROUGHS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="zip">ZIP code</label>
          <input
            id="zip"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 10002"
            value={filters.zip}
            onChange={(e) => update('zip', e.target.value)}
          />
        </div>

        <div className="field">
          <label>&nbsp;</label>
          <button
            className="btn btn-outline"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            Clear filters
          </button>
        </div>
      </section>

      {loading ? (
        <div className="loading">Loading resources…</div>
      ) : error ? (
        <div className="empty">
          <h2>Something went wrong</h2>
          <p>{error}</p>
        </div>
      ) : resources.length === 0 ? (
        <div className="empty">
          <h2>No resources match your filters</h2>
          <p>Try removing a filter or searching a different ZIP code.</p>
        </div>
      ) : (
        <>
          <p className="results-meta">
            Showing {resources.length} resource{resources.length === 1 ? '' : 's'}
            {hasFilters ? ' matching your filters' : ''}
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
