import { useEffect, useState } from 'react'
import { apiFetch, readApiError } from '../lib/api'
import { useAuth } from '../context/useAuth'

function Reviews({ imdbId, onChanged }) {
  const { credentials, user } = useAuth()
  const [reviewBody, setReviewBody] = useState('')
  const [rating, setRating] = useState('5')
  const [reviews, setReviews] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editBody, setEditBody] = useState('')
  const [editRating, setEditRating] = useState('5')
  const [reportingId, setReportingId] = useState(null)
  const [reportReason, setReportReason] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const requestKey = `${imdbId}:${page}`
    apiFetch(`/api/v1/reviews/movie/${encodeURIComponent(imdbId)}?page=${page}&size=10`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response, 'Could not load reviews.'))
        return response.json()
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setReviews(Array.isArray(data.content) ? data.content : [])
          setTotalPages(data.totalPages || 0)
          setLoadedKey(requestKey)
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setMessage(error.message)
          setLoadedKey(requestKey)
        }
      })
    return () => controller.abort()
  }, [imdbId, page])

  const loading = loadedKey !== `${imdbId}:${page}`

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!reviewBody.trim()) return setMessage('Please enter a review.')
    if (!user) return setMessage('Sign in to submit a review.')
    setSubmitting(true)
    setMessage('')
    try {
      const response = await apiFetch('/api/v1/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imdbId, body: reviewBody.trim(), rating: Number(rating) }),
      }, credentials)
      if (!response.ok) throw new Error(await readApiError(response, 'Failed to submit review.'))
      const created = await response.json()
      if (page === 0) setReviews((current) => [created, ...current].slice(0, 10))
      setReviewBody('')
      setMessage('Review submitted.')
      onChanged()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const startEditing = (review) => {
    setEditingId(review.id)
    setEditBody(review.body)
    setEditRating(String(review.rating || 5))
    setMessage('')
  }

  const saveEdit = async (reviewId) => {
    try {
      const response = await apiFetch(`/api/v1/reviews/${reviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: editBody.trim(), rating: Number(editRating) }),
      }, credentials)
      if (!response.ok) throw new Error(await readApiError(response, 'Could not update review.'))
      const updated = await response.json()
      setReviews((current) => current.map((review) => review.id === reviewId ? updated : review))
      setEditingId(null)
      setMessage('Review updated.')
      onChanged()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const deleteReview = async (reviewId) => {
    try {
      const response = await apiFetch(`/api/v1/reviews/${reviewId}`, { method: 'DELETE' }, credentials)
      if (!response.ok) throw new Error(await readApiError(response, 'Could not delete review.'))
      setReviews((current) => current.filter((review) => review.id !== reviewId))
      setMessage('Review deleted.')
      onChanged()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const sendReport = async (reviewId) => {
    try {
      const response = await apiFetch(`/api/v1/reviews/${reviewId}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reportReason.trim() }),
      }, credentials)
      if (!response.ok) throw new Error(await readApiError(response, 'Could not report review.'))
      setReportingId(null)
      setReportReason('')
      setMessage('Report sent to the moderation team.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="reviews">
      <h2>Reviews</h2>
      {loading && <p role="status">Loading reviews…</p>}
      {!loading && reviews.length === 0 && <p>No reviews yet.</p>}
      <div className="review-list">
        {reviews.map((review) => (
          <article className="review-card" key={review.id}>
            <div className="review-heading">
              <strong>{review.authorDisplayName || 'Previous reviewer'}</strong>
              <span>{review.rating > 0 ? `★ ${review.rating} / 5` : 'Unrated'}</span>
              {review.createdAt && <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>}
            </div>
            {editingId === review.id ? (
              <div className="review-edit-form">
                <textarea maxLength={500} value={editBody} onChange={(event) => setEditBody(event.target.value)} />
                <label>Rating
                  <select value={editRating} onChange={(event) => setEditRating(event.target.value)}>
                    {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} / 5</option>)}
                  </select>
                </label>
                <button type="button" disabled={!editBody.trim()} onClick={() => saveEdit(review.id)}>Save</button>
                <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            ) : (
              <p>{review.body}</p>
            )}
            {review.ownedByCurrentUser && editingId !== review.id && (
              <div className="review-actions">
                <button type="button" onClick={() => startEditing(review)}>Edit</button>
                <button type="button" onClick={() => deleteReview(review.id)}>Delete</button>
              </div>
            )}
            {user && !review.ownedByCurrentUser && editingId !== review.id && (
              reportingId === review.id ? (
                <div className="review-report-form">
                  <label htmlFor={`report-${review.id}`}>Why are you reporting this review?</label>
                  <input id={`report-${review.id}`} maxLength={500} value={reportReason}
                    onChange={(event) => setReportReason(event.target.value)} />
                  <button type="button" disabled={!reportReason.trim()} onClick={() => sendReport(review.id)}>Send report</button>
                  <button type="button" onClick={() => setReportingId(null)}>Cancel</button>
                </div>
              ) : (
                <button type="button" className="report-button" onClick={() => setReportingId(review.id)}>Report</button>
              )
            )}
          </article>
        ))}
      </div>
      {totalPages > 1 && (
        <div className="pagination" aria-label="Review pages">
          <button type="button" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Previous</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button type="button" disabled={page + 1 >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="review-body">Your review</label>
        <textarea id="review-body" value={reviewBody} onChange={(event) => setReviewBody(event.target.value)}
          placeholder="Write your review..." rows="5" maxLength={500} />
        <div className="review-form-row">
          <label htmlFor="review-rating">Your rating</label>
          <select id="review-rating" value={rating} onChange={(event) => setRating(event.target.value)}>
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
          </select>
          <span className={reviewBody.length >= 450 ? 'character-count character-count-warning' : 'character-count'}>
            {reviewBody.length}/500 characters
          </span>
        </div>
        <button type="submit" disabled={submitting || !reviewBody.trim() || !user}>
          {submitting ? 'Submitting…' : user ? 'Submit review' : 'Sign in to review'}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  )
}

export default Reviews
