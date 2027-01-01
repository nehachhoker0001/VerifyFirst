import { useEffect } from 'react'
import { AlertTriangle, CheckCircle2, ExternalLink, ShieldAlert, X } from 'lucide-react'
import IncorrectResultFeedback from './IncorrectResultFeedback'

function HighlightedMessage({ text }) {
  if (!text) return null
  const pattern = /(URGENT|OTP|one[- ]?time password|verification code|bit\.ly|tinyurl\.com|t\.co|http:\/\/[^\s]+)/gi
  const parts = text.split(pattern)
  return (
    <p className="mt-3 whitespace-pre-wrap break-words text-[13px] leading-5 text-[#1F2937]">
      {parts.map((part, index) => /^(URGENT|OTP|one[- ]?time password|verification code|bit\.ly|tinyurl\.com|t\.co|http:\/\/)/i.test(part)
        ? <mark key={index} className="rounded px-1 font-bold text-[#B91C1C]" style={{ backgroundColor: '#FEE2E2' }}>{part}</mark>
        : <span key={index}>{part}</span>)}
    </p>
  )
}

export default function ResultCard({ result, mode, sourceText, modal = false, onClose, onRetry }) {
  if (!result) return null
  const partial = result.verificationStatus === 'partial'
  const scoreAvailable = Number.isFinite(result.riskScore) && !(partial && result.riskScore < 35)
  const score = scoreAvailable ? result.riskScore : 0
  const unavailable = result.verificationStatus === 'unavailable'
  const caution = result.analysisTier === 'CAUTION / UNVERIFIED FUNNEL' || (score >= 55 && score < 70)
  const color = !scoreAvailable ? '#D97706' : score >= 70 ? 'var(--status-danger)' : caution ? '#D97706' : score >= 35 ? 'var(--status-warn)' : 'var(--status-safe)'
  const riskLabel = !scoreAvailable ? 'PARTIAL CHECK' : score >= 70 ? 'SCAM / HIGH RISK' : caution ? 'CAUTION / UNVERIFIED FUNNEL' : score >= 35 ? 'SUSPICIOUS' : 'SAFE'
  const riskBackground = !scoreAvailable ? '#FFF7ED' : score >= 70 ? '#FEF2F2' : caution ? '#FFF7ED' : score >= 35 ? '#FFF4DE' : '#F0F9F2'
  const badgeBackground = !scoreAvailable ? '#FFEDD5' : score >= 70 ? '#FEE2E2' : caution ? '#FFEDD5' : score >= 35 ? '#FFE7B0' : '#DCFCE7'
  const circumference = 2 * Math.PI * 54
  const dash = circumference * score / 100

  useEffect(() => {
    if (!modal) return undefined
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [modal, onClose])

  if (unavailable && modal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-5"
        style={{ background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)' }}
      >
        <section
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="verification-error-heading"
          className="w-full max-w-lg rounded-[18px] bg-white p-6 shadow-2xl sm:p-8"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <div>
              <h2 id="verification-error-heading" className="text-xl font-bold text-[#101D3A]">Couldn't Check</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {result.errorMessage || 'Verification could not be completed at this time.'}
              </p>
            </div>
          </div>
          <ul className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {result.verificationChecks?.map((check) => (
              <li key={check.name} className="text-sm">
                <p className="font-semibold text-[#101D3A]">{check.name}: Unavailable</p>
                {check.message && <p className="mt-1 leading-5 text-slate-600">{check.message}</p>}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="h-11 rounded-xl border border-slate-300 px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">Close</button>
            <button type="button" onClick={onRetry} className="h-11 rounded-xl bg-[#0F4C4C] px-5 text-sm font-bold text-white transition hover:bg-[#0D746E]">Try Again</button>
          </div>
        </section>
      </div>
    )
  }

  if (modal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-5"
        style={{ background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(4px)' }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose?.()
        }}
      >
        <section
          id="analysis-report"
          role="dialog"
          aria-modal="true"
          aria-label="Analysis Report"
          className="w-full overflow-y-auto rounded-[18px] bg-white"
          style={{ maxWidth: '680px', maxHeight: '88vh', padding: '28px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#101D3A]"><ShieldAlert className="h-6 w-6 text-[#2457D6]" /> Analysis Report</h2>
            <button type="button" onClick={onClose} aria-label="Close analysis report" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X className="h-5 w-5" /></button>
          </div>

          <div className="mt-5 grid gap-4">
            {mode === 'otp' && sourceText && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FFF7F7] p-4">
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-[#B91C1C]">Highlighted warning words</h3>
                <HighlightedMessage text={sourceText} />
              </div>
            )}

            <div className="grid items-center gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-[150px_1fr]" style={{ backgroundColor: riskBackground }}>
              <div className="relative mx-auto h-32 w-32">
                {scoreAvailable ? (
                  <svg viewBox="0 0 120 120" className="-rotate-90">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                    <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${dash} ${circumference - dash}`} />
                  </svg>
                ) : (
                  <div className="absolute inset-2 flex flex-col items-center justify-center rounded-full border-2 border-dashed border-amber-300">
                    <span className="text-4xl font-black text-amber-700">—</span>
                    <span className="text-[10px] font-bold uppercase text-slate-500">Not scored</span>
                  </div>
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {scoreAvailable && (
                    <>
                      <span className="text-4xl font-black" style={{ color }}>{score}</span>
                      <span className="text-[10px] font-bold uppercase text-slate-500">{partial ? 'Partial / 100' : '/ 100'}</span>
                    </>
                  )}
                </div>
              </div>
              <div>
                <span className="rounded-full px-3 py-1 text-sm font-black" style={{ color, backgroundColor: badgeBackground }}>{riskLabel}</span>
                <p className="mt-3 text-sm leading-6 text-[#1F2937]">{result.summary}</p>
              </div>
            </div>

            {partial && (
              <div role="status" className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900">
                      <AlertTriangle className="h-4 w-4" /> Partial verification
                    </h3>
                    <p className="mt-1 text-sm leading-5 text-amber-900/80">Findings and any score reflect completed checks only. An unavailable check is not a safe result.</p>
                  </div>
                  <button type="button" onClick={onRetry} className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-bold text-amber-900 transition hover:bg-amber-100">Try Again</button>
                </div>
                <ul className="mt-4 space-y-3 border-t border-amber-200 pt-3">
                  {result.verificationChecks?.map((check) => (
                    <li key={check.name} className="flex items-start gap-2 text-sm">
                      {check.status === 'completed'
                        ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />}
                      <div>
                        <p className="font-semibold text-[#101D3A]">{check.name}: {check.status === 'completed' ? 'Completed' : 'Unavailable'}</p>
                        {check.message && <p className="mt-0.5 leading-5 text-slate-600">{check.message}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(result.whatWeFound?.length > 0 || result.patternAdvisory?.length > 0) && (
              <div className="grid gap-4 md:grid-cols-2">
                {result.whatWeFound?.length > 0 && (
                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0F4C4C]">
                      <CheckCircle2 className="h-4 w-4" /> What We Found (Factual)
                    </h3>
                    <ul className="space-y-2">
                      {result.whatWeFound.map((finding) => (
                        <li key={finding} className="flex gap-2 text-sm leading-5 text-[#1F2937]">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D746E]" />
                          {finding}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {result.patternAdvisory?.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-900">
                      <AlertTriangle className="h-4 w-4" /> Why This Is Not Recommended
                    </h3>
                    <ul className="space-y-2">
                      {result.patternAdvisory.map((advice) => (
                        <li key={advice} className="flex gap-2 text-sm leading-5 text-[#1F2937]">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                          {advice}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#B91C1C]"><AlertTriangle className="h-4 w-4" /> Red flags detected</h3>
                <ul className="space-y-2">
                  {result.redFlags.map((flag) => <li key={flag} className="flex gap-2 text-sm leading-5 text-[#1F2937]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B91C1C]" /><b>{flag}</b></li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#2457D6]"><CheckCircle2 className="h-4 w-4" /> Recommended next steps</h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec) => <li key={rec} className="flex gap-2 text-sm leading-5 text-[#1F2937]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2457D6]" />{rec}</li>)}
                </ul>
              </div>
            </div>

            {['url', 'email', 'whatsapp'].includes(mode) && result.analysisReferenceId && (
              <IncorrectResultFeedback
                analysisType={mode}
                analysisReferenceId={result.analysisReferenceId}
                result={result}
                reportedContent={sourceText}
              />
            )}
          </div>

          <div className="mt-5 flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="h-11 rounded-xl border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50">Close</button>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2457D6] px-5 text-sm font-bold text-white transition hover:bg-[#1D46B8]">
              Report on cybercrime.gov.in <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>
    )
  }

  return null
}
