import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'

export default function ResultCard({ result }) {
  if (!result) return null
  const score = result.riskScore
  const color = score >= 70 ? '#fb7185' : score >= 35 ? '#f59e0b' : '#34d399'
  const circumference = 2 * Math.PI * 54
  const dash = circumference * score / 100
  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-emerald-100 bg-white/95">
      <div className="border-b border-emerald-100 px-5 py-4">
        <h2 className="flex items-center gap-2 font-semibold text-slate-800"><ShieldAlert className="h-5 w-5 text-emerald-700" /> Analysis Report</h2>
      </div>
      <div className="grid gap-8 p-5 md:grid-cols-[220px_1fr] md:p-6">
        <div className="flex flex-col items-center border-emerald-100 md:border-r md:pr-6">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 120 120" className="-rotate-90">
              <circle cx="60" cy="60" r="54" fill="none" stroke="#1e293b" strokeWidth="8" />
              <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${dash} ${circumference - dash}`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-900">{score}</span><span className="text-[10px] uppercase tracking-widest text-slate-500">/ 100</span>
            </div>
          </div>
          <span className="mt-1 rounded-full px-3 py-1 text-xs font-bold" style={{ color, backgroundColor: `${color}18` }}>{result.verdict}</span>
        </div>
        <div>
          <p className="text-sm leading-6 text-slate-700">{result.summary}</p>
          {result.aiAssessment && <div className="mt-3 rounded-lg border border-violet-400/20 bg-violet-400/[.05] p-3 text-xs text-violet-200"><b>AI assessment:</b> {result.aiAssessment}</div>}
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-300"><AlertTriangle className="h-4 w-4" /> Red flags detected</h3>
              <ul className="space-y-2">{result.redFlags.map((flag) => <li key={flag} className="flex gap-2 text-xs leading-5 text-slate-400"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-rose-400" />{flag}</li>)}</ul>
            </div>
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Safety recommendations</h3>
              <ul className="space-y-2">{result.recommendations.map((rec) => <li key={rec} className="flex gap-2 text-xs leading-5 text-slate-400"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />{rec}</li>)}</ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
