import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Leaflet's default marker images don't survive a bundler (Vite) build, so we
// wire them up explicitly from the package assets. Without this, pins render as
// broken images.
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'

L.Marker.prototype.options.icon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

// Center of NYC — the map's starting position when nothing is filtered.
const NYC_CENTER = [40.7128, -74.006]

export default function MapView({ resources, userLocation }) {
  const withCoords = resources.filter(
    (r) => typeof r.latitude === 'number' && typeof r.longitude === 'number'
  )

  return (
    <div className="map-wrap">
      <MapContainer center={NYC_CENTER} zoom={11} className="map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}

        {withCoords.map((r) => (
          <Marker key={r.id} position={[r.latitude, r.longitude]}>
            <Popup>
              <strong>{r.name}</strong>
              <br />
              <span className="badge">{r.category}</span>
              {r.address && <div style={{ marginTop: 4 }}>{r.address}</div>}
              <div style={{ marginTop: 6 }}>
                <Link to={`/resources/${r.id}`}>View details →</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {withCoords.length === 0 && (
        <p className="results-meta">No mappable resources match your filters.</p>
      )}
    </div>
  )
}

// A distinct blue dot for the user's own location ("near me").
const userIcon = L.divIcon({
  className: 'user-location-dot',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})
