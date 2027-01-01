import { useState } from 'react'
import { CheckCircle2, Flag, Loader2, X } from 'lucide-react'

const issueCategories = [
  'A genuine link/message was marked as suspicious.',
  'A scam or fraudulent link/message was marked as safe.',
  'The risk level or analysis result is incorrect.',
  'The explanation or warning signs are incorrect.',
  'Other.',
]

export default function IncorrectResultFeedback({ analysisType, analysisReferenceId, result, reportedContent }) {
  const [open, setOpen] = useState(false)
  const [issueCategory, setIssueCategory] = useState('')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  async function submitFeedback(event) {
    event.preventDefault()
    if (!issueCategory || submitting || submitted) return

    setSubmitting(true)
    setError('')
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 15000)

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          analysisType,
          analysisReferenceId,
          analysisResult: {
            verdict: result.verdict,
            riskScore: Number.isFinite(result.riskScore) ? result.riskScore : null,
            verificationStatus: result.verificationStatus,
          },
          issueCategory,
          details: details.trim() || null,
          reportedContent: reportedContent || null,
        }),
      })
      let responseData = null
      try {
        responseData = await response.json()
      } catch {
        responseData = null
      }

      if (response.status === 409) {
        setError('Feedback for this analysis has already been submitted.')
        return
      }
      if (!response.ok) {
        setError(
          response.status === 422
            ? 'Some report fields are invalid or too long. Please review them and try again.'
            : typeof responseData?.detail === 'string'
              ? responseData.detail
              : 'We couldn’t submit your feedback. Please try again.',
        )
        return
      }
      if (responseData?.status !== 'received') {
        setError('We couldn’t confirm that your feedback was saved. Please try again.')
        return
      }
      setSubmitted(true)
    } catch (submissionError) {
      setError(
        submissionError?.name === 'AbortError'
          ? 'Feedback submission timed out. Please try again.'
          : 'We couldn’t submit your feedback. Please check your connection and try again.',
      )
    } finally {
      window.clearTimeout(timeoutId)
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="mt-1 border-t border-slate-200 pt-4">
        <button
          type="button"
          disabled={submitted}
          onClick={() => {
            setError('')
            setOpen(true)
          }}
          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0D746E] hover:bg-[#F0FAF8] hover:text-[#0F4C4C] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitted ? <CheckCircle2 className="h-4 w-4 text-emerald-700" /> : <Flag className="h-4 w-4 text-[#0D746E]" />}
          {submitted ? 'Feedback submitted' : 'Report Incorrect Result'}
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
          style={{ background: 'rgba(15, 23, 42, 0.68)', backdropFilter: 'blur(4px)' }}
          onMouseDown={(event) => {
            if (!submitting && event.target === event.currentTarget) setOpen(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="incorrect-result-heading"
            className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                if (!submitting) setOpen(false)
              }
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 id="incorrect-result-heading" className="text-lg font-bold text-[#101D3A]">Report Incorrect Result</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">Your report will be reviewed and won’t change this analysis result.</p>
                <p className="mt-2 text-xs leading-5 text-slate-500">The analyzed URL or message is attached for authorized review. Do not submit content containing passwords, one-time codes, or other secrets.</p>
              </div>
              <button
                type="button"
                aria-label="Close feedback form"
                disabled={submitting}
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="flex items-start gap-2 text-sm leading-6 text-emerald-900">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" />
                  Thank you! Your feedback has been submitted and will help us improve VerifyFirst.
                </p>
                <button type="button" onClick={() => setOpen(false)} className="mt-4 h-10 rounded-lg bg-[#0F4C4C] px-4 text-sm font-bold text-white transition hover:bg-[#0D746E]">Close</button>
              </div>
            ) : (
              <form onSubmit={submitFeedback} className="mt-5">
                <fieldset>
                  <legend className="text-sm font-bold text-[#101D3A]">What went wrong?</legend>
                  <div className="mt-3 space-y-2">
                    {issueCategories.map((category, index) => (
                      <label key={category} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-5 text-slate-700 transition hover:border-[#9BC7B6] hover:bg-[#F7FBFA]">
                        <input
                          required
                          type="radio"
                          name="incorrect-result-category"
                          value={category}
                          checked={issueCategory === category}
                          onChange={() => setIssueCategory(category)}
                          className="mt-1 h-4 w-4 shrink-0 accent-[#0D746E]"
                          aria-label={`${index + 1}. ${category}`}
                        />
                        <span>{category}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label htmlFor="incorrect-result-details" className="mt-4 block text-sm font-semibold text-[#101D3A]">
                  Tell us more about the issue... <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <textarea
                  id="incorrect-result-details"
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="Describe the issue without including the original link or message."
                  className="mt-2 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-5 text-[#1F2937] placeholder:text-slate-400 focus:border-[#0D746E] focus:outline-none focus:ring-2 focus:ring-[#0D746E]/20"
                />
                <p className="mt-1 text-xs leading-5 text-slate-500">Avoid adding passwords, one-time codes, or unrelated personal information.</p>

                {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm leading-5 text-red-800">{error}</p>}

                <div className="mt-5 flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setOpen(false)}
                    className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!issueCategory || submitting}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0F4C4C] px-4 text-sm font-bold text-white transition hover:bg-[#0D746E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting ? 'Submitting…' : 'Submit Feedback'}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  )
}
