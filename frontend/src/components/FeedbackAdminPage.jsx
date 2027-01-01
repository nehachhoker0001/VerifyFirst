import { useState } from 'react'
import { ArrowLeft, Loader2, RefreshCw, ShieldCheck } from 'lucide-react'

const statuses = ['Pending', 'Reviewed', 'Resolved']

async function readResponse(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

export default function FeedbackAdminPage({ onClose }) {
  const [token, setToken] = useState('')
  const [reports, setReports] = useState([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [updatingId, setUpdatingId] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  async function loadReports(event, offset = 0) {
    event?.preventDefault()
    if (!token.trim() || loading) {
      if (!token.trim()) setError('Enter the admin token to view feedback reports.')
      return
    }

    setLoading(true)
    setError('')
    try {
      const query = new URLSearchParams({ limit: '100', offset: String(offset) })
      const response = await fetch(`/api/feedback?${query}`, {
        headers: { Authorization: `Bearer ${token.trim()}` },
      })
      const data = await readResponse(response)
      if (!response.ok) {
        setError(typeof data?.detail === 'string' ? data.detail : 'Feedback reports could not be loaded.')
        return
      }
      if (!Array.isArray(data?.items) || !Number.isSafeInteger(data.total)) {
        setError('The feedback service returned an invalid response.')
        return
      }
      setReports((current) => offset ? [...current, ...data.items] : data.items)
      setTotal(data.total)
      setHasMore(offset + data.items.length < data.total)
      setLoaded(true)
    } catch {
      setError('The feedback service could not be reached. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(report, status) {
    if (updatingId) return
    setUpdatingId(report.feedbackId)
    setError('')
    try {
      const response = await fetch('/api/feedback', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ feedbackId: report.feedbackId, status }),
      })
      const data = await readResponse(response)
      if (!response.ok) {
        setError(typeof data?.detail === 'string' ? data.detail : 'Feedback status could not be updated.')
        return
      }
      setReports((current) => current.map((item) => (
        item.feedbackId === report.feedbackId ? { ...item, status: data.status } : item
      )))
    } catch {
      setError('The feedback service could not be reached. Please try again.')
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="min-h-screen bg-[#080F1D] px-4 py-8 text-slate-100 sm:px-6 lg:py-12">
      <main className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={onClose}
          className="mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-teal-200 transition hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to VerifyFirst
        </button>

        <header className="mb-7 flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-teal-300/25 bg-teal-300/10 text-teal-200">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-300">Restricted access</p>
            <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Feedback review</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              View reports and update their review status. Report details are available only after backend authorization.
            </p>
          </div>
        </header>

        <form onSubmit={loadReports} className="rounded-2xl border border-teal-300/20 bg-[#0D1728] p-4 sm:p-5">
          <label htmlFor="feedback-admin-token" className="block text-sm font-semibold text-slate-100">
            Admin token
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="feedback-admin-token"
              type="password"
              autoComplete="current-password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-[#080F1D] px-3 py-2.5 text-sm text-white outline-none focus:border-teal-300 focus:ring-2 focus:ring-teal-300/20"
              placeholder="Enter the configured admin token"
            />
            <button
              type="submit"
              disabled={loading || !token.trim()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-300 px-4 text-sm font-bold text-[#062020] transition hover:bg-teal-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {loading ? 'Loading…' : loaded ? 'Refresh reports' : 'Load reports'}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">The token is held only in this page’s memory and is not saved in browser storage.</p>
          {error && <p role="alert" className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{error}</p>}
        </form>

        {loaded && (
          <section className="mt-6 space-y-4" aria-label="Feedback reports">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-200">
              Showing {reports.length} of {total} {total === 1 ? 'report' : 'reports'}
            </h2>
            {reports.length === 0 && (
              <p className="rounded-xl border border-slate-700 bg-[#0D1728] p-5 text-sm text-slate-300">
                No feedback reports have been submitted yet.
              </p>
            )}
            {reports.map((report) => (
              <article key={report.feedbackId} className="rounded-2xl border border-slate-700 bg-[#0D1728] p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-teal-300/20 bg-teal-300/10 px-2.5 py-1 text-xs font-semibold capitalize text-teal-100">
                        {report.analysisType}
                      </span>
                      <span className="text-xs text-slate-400">
                        {Number.isNaN(Date.parse(report.submittedAt)) ? report.submittedAt : new Date(report.submittedAt).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="mt-3 break-words text-base font-bold text-white">{report.issueCategory}</h3>
                    <p className="mt-2 text-sm text-slate-300">
                      Result: {report.analysisResult?.verdict}
                      {Number.isFinite(report.analysisResult?.riskScore) ? ` · Risk ${report.analysisResult.riskScore}/100` : ''}
                    </p>
                    {report.details && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-200">{report.details}</p>}
                    {report.reportedContent && (
                      <details className="mt-4 rounded-lg border border-slate-700 bg-[#080F1D] p-3">
                        <summary className="cursor-pointer text-sm font-semibold text-teal-200">View analyzed content</summary>
                        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words font-sans text-xs leading-5 text-slate-300">{report.reportedContent}</pre>
                      </details>
                    )}
                    <p className="mt-3 break-all text-xs text-slate-500">Reference: {report.analysisReferenceId}</p>
                  </div>
                  <label className="flex shrink-0 flex-col gap-1.5 text-xs font-semibold text-slate-300">
                    Review status
                    <select
                      value={report.status}
                      disabled={updatingId === report.feedbackId}
                      onChange={(event) => updateStatus(report, event.target.value)}
                      className="min-h-10 rounded-lg border border-slate-600 bg-[#080F1D] px-3 text-sm text-white focus:border-teal-300 focus:outline-none disabled:opacity-60"
                    >
                      {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </label>
                </div>
                {updatingId === report.feedbackId && (
                  <p role="status" className="mt-3 flex items-center gap-2 text-xs text-teal-200">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving status…
                  </p>
                )}
              </article>
            ))}
            {hasMore && (
              <button
                type="button"
                disabled={loading}
                onClick={() => loadReports(null, reports.length)}
                className="min-h-10 rounded-lg border border-teal-300/30 px-4 text-sm font-semibold text-teal-100 transition hover:bg-teal-300/10 disabled:opacity-60"
              >
                {loading ? 'Loading…' : 'Load more reports'}
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
