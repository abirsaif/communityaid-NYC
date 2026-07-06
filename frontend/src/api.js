// Thin wrapper around the backend REST API. All paths are relative ("/api/..."),
// so the same code works behind the Vite dev proxy and when served by Spring Boot.

const BASE = '/api'

async function asJson(res) {
  if (!res.ok) {
    let body = null
    try {
      body = await res.json()
    } catch {
      // no JSON body
    }
    const err = new Error((body && body.error) || `Request failed (${res.status})`)
    err.status = res.status
    err.body = body
    throw err
  }
  // Some endpoints (e.g. admin login) return no body.
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

// ---- Public ----

export function listResources({ category, borough, zip } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (borough) params.set('borough', borough)
  if (zip) params.set('zip', zip)
  const qs = params.toString()
  return fetch(`${BASE}/resources${qs ? `?${qs}` : ''}`).then(asJson)
}

export function getResource(id) {
  return fetch(`${BASE}/resources/${id}`).then(asJson)
}

export function getCategories() {
  return fetch(`${BASE}/categories`).then(asJson)
}

export function submitResource(data) {
  return fetch(`${BASE}/resources`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(asJson)
}

// ---- Admin (HTTP Basic auth) ----

// Credentials are passed per-request as a Basic auth header. We keep them only
// in memory (React state) for the session — nothing is persisted.
function authHeader(creds) {
  const token = btoa(`${creds.username}:${creds.password}`)
  return { Authorization: `Basic ${token}` }
}

export function adminLogin(creds) {
  return fetch(`${BASE}/admin/login`, { headers: authHeader(creds) }).then(asJson)
}

export function listPending(creds) {
  return fetch(`${BASE}/admin/resources/pending`, { headers: authHeader(creds) }).then(asJson)
}

export function approveResource(id, creds) {
  return fetch(`${BASE}/admin/resources/${id}/approve`, {
    method: 'POST',
    headers: authHeader(creds),
  }).then(asJson)
}

export function rejectResource(id, creds) {
  return fetch(`${BASE}/admin/resources/${id}/reject`, {
    method: 'POST',
    headers: authHeader(creds),
  }).then(asJson)
}

// ---- User accounts + bookmarks (HTTP Basic auth, same pattern as admin) ----

export function userSignup({ username, password }) {
  return fetch(`${BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  }).then(asJson)
}

export function userLogin(creds) {
  return fetch(`${BASE}/auth/login`, { headers: authHeader(creds) }).then(asJson)
}

// Returns an array of bookmarked resource IDs for the signed-in user.
export function listBookmarks(creds) {
  return fetch(`${BASE}/bookmarks`, { headers: authHeader(creds) }).then(asJson)
}

// Returns the full resource objects the user has bookmarked (for the Saved page).
export function listBookmarkedResources(creds) {
  return fetch(`${BASE}/bookmarks/resources`, { headers: authHeader(creds) }).then(
    asJson
  )
}

export function addBookmark(resourceId, creds) {
  return fetch(`${BASE}/bookmarks/${resourceId}`, {
    method: 'PUT',
    headers: authHeader(creds),
  }).then(asJson)
}

export function removeBookmark(resourceId, creds) {
  return fetch(`${BASE}/bookmarks/${resourceId}`, {
    method: 'DELETE',
    headers: authHeader(creds),
  }).then(asJson)
}

// Shared constant: NYC's five boroughs, used by filters and the submit form.
export const BOROUGHS = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island']

// Categories offered in the submit form (browse filters use live data from the API).
export const CATEGORIES = ['Food', 'Shelter', 'Health', 'Clothing', 'Donations', 'Event']
