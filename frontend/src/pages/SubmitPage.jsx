import { useState } from 'react'
import { submitResource, BOROUGHS, CATEGORIES } from '../api.js'

const EMPTY = {
  name: '',
  category: '',
  borough: '',
  zipCode: '',
  address: '',
  description: '',
  phone: '',
  website: '',
  hours: '',
  submittedBy: '',
}

export default function SubmitPage() {
  const [form, setForm] = useState(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [status, setStatus] = useState(null) // 'success' | 'error'

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setFieldErrors({})
    setStatus(null)
    try {
      await submitResource(form)
      setStatus('success')
      setForm(EMPTY)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      if (err.status === 400 && err.body && err.body.fields) {
        setFieldErrors(err.body.fields)
      } else {
        setStatus('error')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="panel">
      <h1>Submit a resource</h1>
      <p>
        Know a free service or event that should be listed? Share the details
        below. Submissions are reviewed by a moderator before they appear
        publicly — no account needed.
      </p>

      {status === 'success' && (
        <div className="notice notice-success">
          Thank you! Your submission was received and is now awaiting review.
        </div>
      )}
      {status === 'error' && (
        <div className="notice notice-error">
          Something went wrong submitting the form. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Field
            className="full"
            label="Name *"
            value={form.name}
            onChange={(v) => update('name', v)}
            error={fieldErrors.name}
            placeholder="e.g. Sunrise Community Food Pantry"
          />

          <div className="field">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <span className="error-text">{fieldErrors.category}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="borough">Borough</label>
            <select
              id="borough"
              value={form.borough}
              onChange={(e) => update('borough', e.target.value)}
            >
              <option value="">Select a borough…</option>
              {BOROUGHS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <Field
            label="Address"
            value={form.address}
            onChange={(v) => update('address', v)}
            placeholder="Street address"
          />
          <Field
            label="ZIP code"
            value={form.zipCode}
            onChange={(v) => update('zipCode', v)}
            error={fieldErrors.zipCode}
            placeholder="e.g. 11201"
          />

          <Field
            className="full"
            label="Description"
            value={form.description}
            onChange={(v) => update('description', v)}
            error={fieldErrors.description}
            textarea
            placeholder="What does this resource offer? Who is it for?"
          />

          <Field
            label="Phone"
            value={form.phone}
            onChange={(v) => update('phone', v)}
            placeholder="(212) 555-0100"
          />
          <Field
            label="Website"
            value={form.website}
            onChange={(v) => update('website', v)}
            placeholder="https://…"
          />

          <Field
            label="Hours"
            value={form.hours}
            onChange={(v) => update('hours', v)}
            placeholder="e.g. Mon–Fri 9am–5pm"
          />
          <Field
            label="Your name or email (optional)"
            value={form.submittedBy}
            onChange={(v) => update('submittedBy', v)}
            placeholder="So we can follow up if needed"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit for review'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, value, onChange, error, placeholder, textarea, className }) {
  const id = label.replace(/\W+/g, '-').toLowerCase()
  return (
    <div className={`field ${className || ''}`}>
      <label htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea
          id={id}
          rows={4}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}
