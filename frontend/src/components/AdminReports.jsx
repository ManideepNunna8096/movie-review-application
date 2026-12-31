import { useCallback, useEffect, useState } from 'react'
import { apiFetch, readApiError } from '../lib/api'
import { useAuth } from '../context/useAuth'

const toIdString = (val) => {
  if (!val) return ''
  if (typeof val === 'string') return val
  if (typeof val === 'object') {
    return val.$oid || val.toHexString?.() || `${val.timestamp ?? ''}-${val.date ?? ''}`
  }
  return String(val)
}

function AdminReports() {
  const { user, credentials } = useAuth()
  const [reports, setReports] = useState([])
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    const response = await apiFetch('/api/v1/admin/reports', {}, credentials)
    if (!response.ok) throw new Error(await readApiError(response, 'Could not load reports.'))
    setReports(await response.json())
  }, [credentials])

  useEffect(() => {
    if (user?.role !== 'ADMIN') return
    Promise.resolve().then(load).catch((error) => setMessage(error.message))
  }, [load, user])

  const moderate = async (report, action) => {
    const reportId = toIdString(report.id)
    setBusyId(reportId)
    setMessage('')
    try {
      const response = await apiFetch(`/api/v1/admin/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      }, credentials)
      if (!response.ok) throw new Error(await readApiError(response, 'Moderation action failed.'))
      setReports((current) => current.filter((item) => toIdString(item.id) !== reportId))
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusyId('')
    }
  }

  if (!user) return <main><h1>Moderation</h1><p>Sign in with an administrator account.</p></main>
  if (user.role !== 'ADMIN') return <main><h1>Moderation</h1><p>You do not have access to this page.</p></main>

  return (
    <main className="admin-reports">
      <h1>Review reports</h1>
      {message && <p role="alert">{message}</p>}
      {reports.length === 0 && <p>No open reports.</p>}
      {reports.map((report) => {
        const reportId = toIdString(report.id)
        const reviewId = toIdString(report.reviewId)

        return (
          <article className="review-card" key={reportId}>
            <p><strong>Reason:</strong> {report.reason}</p>
            <p><strong>Review ID:</strong> {reviewId}</p>
            <div className="review-actions">
              <button type="button" disabled={busyId === reportId} onClick={() => moderate(report, 'HIDE')}>Hide review</button>
              <button type="button" disabled={busyId === reportId} onClick={() => moderate(report, 'DISMISS')}>Dismiss report</button>
            </div>
          </article>
        )
      })}
    </main>
  )
}

export default AdminReports