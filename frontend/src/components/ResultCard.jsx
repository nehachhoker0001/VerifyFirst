import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'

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

export default function ResultCard({ result, mode, sourceText, compact = false }) {
  if (!result) return null
  const score = result.riskScore
  const color = score >= 70 ? 'var(--status-danger)' : score >= 35 ? 'var(--status-warn)' : 'var(--status-safe)'
  const riskLabel = score >= 70 ? 'SCAM / HIGH RISK' : score >= 35 ? 'SUSPICIOUS' : 'SAFE'
  const riskBackground = score >= 70 ? '#FEF2F2' : score >= 35 ? '#FFFBEB' : '#F0FDF4'
  const badgeBackground = score >= 70 ? '#FEE2E2' : score >= 35 ? '#FEF3C7' : '#DCFCE7'
  const circumference = 2 * Math.PI * 54
  const dash = circumference * score / 100

  return (
    <section className="mt-6 overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)]" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0F172A]"><ShieldAlert className="h-6 w-6 text-[#2563EB]" /> Analysis Report</h2>
      </div>

      {compact ? (
        <div className="compact-report-body">
          {mode === 'otp' && sourceText && (
            <div className="compact-section border-[#B91C1C]/20 bg-[#FFF7F7]">
              <h3 className="mb-2 font-bold uppercase tracking-wider text-[#B91C1C]">SMS warning words</h3>
              <HighlightedMessage text={sourceText} />
            </div>
          )}

          <div className="compact-section" style={{ backgroundColor: riskBackground }}>
            <div className="flex items-center gap-3">
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 120 120" className="-rotate-90">
                  <circle cx="60" cy="60" r="54" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                  <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${dash} ${circumference - dash}`} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black" style={{ color }}>{score}</span>
                  <span className="text-[9px] font-bold uppercase text-slate-500">/ 100</span>
                </div>
              </div>
              <div className="min-w-0">
                <span className="rounded-full px-3 py-1 text-xs font-black" style={{ color, backgroundColor: badgeBackground }}>{riskLabel}</span>
                <p className="mt-2 text-[13px] leading-5 text-[#1F2937]">{result.summary}</p>
              </div>
            </div>
          </div>

          <div className="compact-section">
            <h3 className="mb-2 flex items-center gap-2 font-bold text-[#B91C1C]"><AlertTriangle className="h-4 w-4" /> Red flags detected</h3>
            <ul className="space-y-2">
              {result.redFlags.map((flag) => (
                <li key={flag} className="flex gap-2"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B91C1C]" /><b>{flag}</b></li>
              ))}
            </ul>
          </div>

          <div className="compact-section">
            <h3 className="mb-2 flex items-center gap-2 font-bold text-[#15803D]"><CheckCircle2 className="h-4 w-4" /> Recommended actions</h3>
            <ul className="space-y-2">
              {result.recommendations.map((rec) => (
                <li key={rec} className="flex gap-2"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#15803D]" />{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 p-5 md:grid-cols-[260px_1fr] md:p-8">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 p-5" style={{ backgroundColor: riskBackground, alignSelf: 'start' }}>
            <div className="relative h-44 w-44">
              <svg viewBox="0 0 120 120" className="-rotate-90">
                <circle cx="60" cy="60" r="54" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${dash} ${circumference - dash}`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-6xl font-black" style={{ color }}>{score}</span>
                <span className="mt-1 text-sm font-bold uppercase tracking-widest text-slate-500">/ 100</span>
              </div>
            </div>
            <span className="mt-3 rounded-full px-5 py-2 text-base font-black" style={{ color, backgroundColor: badgeBackground }}>{riskLabel}</span>
          </div>

          <div>
            {mode === 'otp' && sourceText && (
              <div className="mb-5 rounded-xl border border-[#B91C1C]/20 bg-[#FFF7F7] p-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#B91C1C]">SMS message — warning words highlighted</h3>
                <HighlightedMessage text={sourceText} />
              </div>
            )}
            <p className="text-base leading-7 text-[#1F2937]">{result.summary}</p>
            {result.aiAssessment && <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-base leading-6 text-[#1F2937]"><b className="text-[#0F172A]">AI assessment:</b> {result.aiAssessment}</div>}
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[#B91C1C]"><AlertTriangle className="h-5 w-5" /> Red flags detected</h3>
                <ul className="space-y-3">
                  {result.redFlags.map((flag) => (
                    <li key={flag} className="flex gap-2 text-base leading-6 text-[#1F2937]"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#B91C1C]" /><b>{flag}</b></li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[#15803D]"><CheckCircle2 className="h-5 w-5" /> Safety recommendations</h3>
                <ul className="space-y-3">
                  {result.recommendations.map((rec) => (
                    <li key={rec} className="flex gap-2 text-base leading-6 text-[#1F2937]"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#15803D]" />{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
