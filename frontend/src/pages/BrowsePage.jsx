import { useEffect, useState } from 'react'
import { listResources, getCategories, BOROUGHS } from '../api.js'
import ResourceCard from '../components/ResourceCard.jsx'
import MapView from '../components/MapView.jsx'
import { rankByDistance } from '../utils/geo.js'

export default function BrowsePage() {
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState({ category: '', borough: '', zip: '' })
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Stretch features: view mode, the user's location, and geolocation status.
  // Initial view can be set via "?view=map" so a map link is shareable.
  const [view, setView] = useState(
    () =>
      new URLSearchParams(window.location.search).get('view') === 'map'
        ? 'map'
        : 'list'
  ) // 'list' | 'map'
  const [userLocation, setUserLocation] = useState(null) // { lat, lng }
  const [geoStatus, setGeoStatus] = useState(null) // null | 'locating' | 'error'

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

  // "Near me": ask the browser for the user's location, then rank by distance.
  function findNearMe() {
    if (!navigator.geolocation) {
      setGeoStatus('error')
      return
    }
    setGeoStatus('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoStatus(null)
      },
      () => setGeoStatus('error'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  function clearNearMe() {
    setUserLocation(null)
    setGeoStatus(null)
  }

  const hasFilters = filters.category || filters.borough || filters.zip.trim()

  // Smart ranking: when we know where the user is, sort nearest-first and
  // annotate each resource with its distance.
  const ranked = rankByDistance(resources, userLocation)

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

      <section className="toolbar">
        <div className="view-toggle">
          <button
            className={`btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setView('list')}
          >
            List
          </button>
          <button
            className={`btn btn-sm ${view === 'map' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setView('map')}
          >
            Map
          </button>
        </div>

        <div className="near-me">
          {userLocation ? (
            <button className="btn btn-sm btn-outline" onClick={clearNearMe}>
              ✕ Clear “near me”
            </button>
          ) : (
            <button
              className="btn btn-sm btn-primary"
              onClick={findNearMe}
              disabled={geoStatus === 'locating'}
            >
              📍 {geoStatus === 'locating' ? 'Locating…' : 'Near me'}
            </button>
          )}
          {geoStatus === 'error' && (
            <span className="geo-error">Couldn’t get your location.</span>
          )}
          {userLocation && (
            <span className="results-meta" style={{ marginLeft: 8 }}>
              Sorted nearest first
            </span>
          )}
        </div>
      </section>

      {loading ? (
        <div className="loading">Loading resources…</div>
      ) : error ? (
        <div className="empty">
          <h2>Something went wrong</h2>
          <p>{error}</p>
        </div>
      ) : ranked.length === 0 ? (
        <div className="empty">
          <h2>No resources match your filters</h2>
          <p>Try removing a filter or searching a different ZIP code.</p>
        </div>
      ) : view === 'map' ? (
        <MapView resources={ranked} userLocation={userLocation} />
      ) : (
        <>
          <p className="results-meta">
            Showing {ranked.length} resource{ranked.length === 1 ? '' : 's'}
            {hasFilters ? ' matching your filters' : ''}
          </p>
          <div className="card-grid">
            {ranked.map((r) => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
