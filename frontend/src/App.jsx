import { useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2, ChevronRight,
  ExternalLink, Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle,
  PhoneCall, Siren, Shield, ShieldAlert, Sparkles, Smartphone, Trash2,
} from 'lucide-react'
import ResultCard from './components/ResultCard'
import { fallbackAnalyze } from './fallbackAnalyzer'

const modes = [
  { id: 'url', label: 'URL & Website', icon: Globe2, placeholder: 'https://suspicious-example.com/login' },
  { id: 'email', label: 'Email Scam', icon: Mail, placeholder: 'Paste the email body here…' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, placeholder: 'Paste forwarded message or invite text…' },
  { id: 'job', label: 'Job & Internship', icon: BriefcaseBusiness, placeholder: 'Paste recruiter message or job offer…' },
  { id: 'otp', label: 'OTP & SMS', icon: Smartphone, placeholder: 'Paste the incoming SMS text…' },
]

const samples = [
  {
    name: 'Fake Internship (₹500 fee)',
    mode: 'job',
    sender: 'careers.hr@gmail.com',
    body: 'URGENT: Selected for internship! Pay ₹500 registration fee to confirm. WhatsApp interview today. Earn ₹80,000 per week with no experience.',
  },
  {
    name: 'OTP Phishing Trap',
    mode: 'otp',
    body: 'URGENT: Your bank account will be blocked in 2 hours. Share OTP 482913 to receive refund. KYC update: http://bit.ly/kyc-now',
  },
  {
    name: 'Fraud WhatsApp Crypto',
    mode: 'whatsapp',
    body: 'Join https://chat.whatsapp.com/crypto-task for guaranteed daily profit. Complete crypto tasks and investment will double your money.',
  },
  {
    name: 'Phishing URL',
    mode: 'url',
    url: 'http://amaz0n-security-verify.xyz',
  },
  {
    name: 'Safe / Authentic',
    mode: 'url',
    url: 'https://github.com',
  },
]

const emptyForm = { url: '', sender: '', subject: '', body: '' }

function Field({ label, value, onChange, placeholder, multiline = false }) {
  const common = {
    value,
    onChange: (e) => onChange(e.target.value),
    placeholder,
    className: 'w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10',
  }
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-emerald-800/70">{label}</span>
      {multiline
        ? <textarea {...common} rows={5} className={`${common.className} resize-none scrollbar`} />
        : <input {...common} />}
    </label>
  )
}

function RiskGauge({ score, verdict }) {
  const color = score >= 70 ? '#fb7185' : score >= 35 ? '#f59e0b' : '#34d399'
  const circumference = 2 * Math.PI * 54
  const dash = circumference * score / 100
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 120 120" className="-rotate-90">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference - dash}`} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-slate-900">{score}</span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500">/ 100</span>
        </div>
      </div>
      <span className="mt-1 rounded-full px-3 py-1 text-xs font-bold" style={{ color, backgroundColor: `${color}18` }}>
        {verdict}
      </span>
    </div>
  )
}

export default function App() {
  const [mode, setMode] = useState('url')
  const [form, setForm] = useState(emptyForm)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState(() => localStorage.getItem('VerifyFirst_phone') || '')
  const [smsToast, setSmsToast] = useState(null)
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('VerifyFirst_history') || '[]'))
  const [mobileNav, setMobileNav] = useState(false)
  const [reportDetails, setReportDetails] = useState('')
  const activeMode = useMemo(() => modes.find((m) => m.id === mode), [mode])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function switchMode(next) {
    setMode(next)
    setResult(null)
    setError('')
  }

  function applySample(sample) {
    setMode(sample.mode)
    setForm({
      url: sample.url || '',
      sender: sample.sender || '',
      subject: sample.subject || '',
      body: sample.body || '',
    })
    setResult(null)
    setError('')
  }

  function savePhone(value) {
    setPhone(value)
    localStorage.setItem('VerifyFirst_phone', value)
  }

  function saveHistory(data, snippet) {
    const item = { id: Date.now(), timestamp: new Date().toISOString(), category: mode, snippet: snippet.slice(0, 90), riskScore: data.riskScore, verdict: data.verdict, result: data }
    const next = [item, ...history].slice(0, 5)
    setHistory(next)
    localStorage.setItem('VerifyFirst_history', JSON.stringify(next))
  }

  async function triggerAlert(data) {
    if (!phone) return
    const otpDanger = data.mode === 'otp' && data.redFlags?.some((f) => /OTP|authentication/i.test(f))
    const message = otpDanger
      ? 'VerifyFirst ALERT: High-risk OTP/Link scam detected! Do NOT click or share OTP.'
      : `VerifyFirst ALERT: High-risk scam detected (${data.riskScore}/100). Do not click, pay, or share sensitive information.`
    try {
      const response = await fetch('/api/send-alert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, message, riskScore: data.riskScore, mode: data.mode }) })
      await response.json()
    } catch (_) {}
    setSmsToast({ message, phone })
  }

  async function analyze() {
    setLoading(true)
    setError('')
    setResult(null)
    const payload = mode === 'url'
      ? { mode, url: form.url }
      : { mode, sender: form.sender, subject: form.subject, body: form.body }
    const snippet = mode === 'url'
      ? form.url
      : `${form.sender ? form.sender + ' ' : ''}${form.subject ? form.subject + ' ' : ''}${form.body}`
    let data
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail || 'Analysis request failed')
      }
      data = await response.json()
    } catch (_) {
      data = fallbackAnalyze(payload)
    }
    setResult(data)
    saveHistory(data, snippet)
    if (data.riskScore >= 70 || (mode === 'otp' && /OTP|authentication/i.test(data.redFlags?.join(' ') || ''))) {
      triggerAlert(data)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen grid-bg bg-[#f4f8f5] text-[#18322a]">
      <div className="bg-[#166534] px-4 py-2 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-semibold md:justify-end">
          <span className="flex items-center gap-1.5"><Siren className="h-3.5 w-3.5" /> Emergency: <a href="tel:112" className="underline decoration-white/50 underline-offset-2">112</a></span>
          <span className="flex items-center gap-1.5"><PhoneCall className="h-3.5 w-3.5" /> Cyber Crime Helpline: <a href="tel:1930" className="underline decoration-white/50 underline-offset-2">1930</a></span>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-emerald-100">Report at cybercrime.gov.in <ExternalLink className="h-3 w-3" /></a>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50">
              <Shield className="h-5 w-5 text-emerald-700" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-800">Verify<span className="text-emerald-600">First</span></div>
              <div className="text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500">AI Risk Intelligence</div>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-xs font-medium text-slate-600 md:flex">
            <span className="text-emerald-700">Analyzer</span><span>Threat Intel</span><span>About</span>
            <label className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2">
              <Smartphone className="h-3.5 w-3.5 text-emerald-700" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Alert SMS number" className="w-36 bg-transparent py-2 text-xs text-slate-800" />
            </label>
          </div>
          <button onClick={() => setMobileNav(!mobileNav)} className="md:hidden text-slate-600"><Menu /></button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" /> Multi-channel threat analysis
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Is it real—or a scam?</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Paste suspicious content for instant heuristic and AI-assisted risk analysis.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="overflow-hidden rounded-2xl border border-emerald-100 bg-white/90 shadow-xl shadow-emerald-900/5">
            <div className="grid grid-cols-2 border-b border-emerald-100 md:grid-cols-5">
              {modes.map((item) => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button key={item.id} onClick={() => switchMode(item.id)}
                    className={`flex items-center justify-center gap-2 border-b-2 px-3 py-4 text-xs font-semibold transition md:border-b-0 md:border-r md:last:border-r-0 ${active ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-transparent text-slate-500 hover:bg-emerald-50/70 hover:text-slate-700'}`}>
                    <Icon className="h-4 w-4" /> {item.label}
                  </button>
                )
              })}
            </div>

            <div className="p-5 md:p-6">
              <div className="mb-5 flex items-center gap-2">
                {(() => { const Icon = activeMode.icon; return <Icon className="h-5 w-5 text-emerald-700" /> })()}
                <h2 className="font-semibold text-slate-800">{activeMode.label} Analyzer</h2>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {samples.map((sample) => (
                  <button key={sample.name} onClick={() => applySample(sample)} className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-[11px] text-emerald-800 hover:border-emerald-400">
                    {sample.name}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {mode === 'url' && <Field label="Suspicious URL or domain" value={form.url} onChange={(v) => update('url', v)} placeholder={activeMode.placeholder} />}
                {mode === 'email' && (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Sender address" value={form.sender} onChange={(v) => update('sender', v)} placeholder="security@example.com" />
                      <Field label="Subject" value={form.subject} onChange={(v) => update('subject', v)} placeholder="Account notice" />
                    </div>
                    <Field label="Email body" value={form.body} onChange={(v) => update('body', v)} placeholder={activeMode.placeholder} multiline />
                  </>
                )}
                {(mode === 'whatsapp' || mode === 'job' || mode === 'otp') && (
                  mode === 'job'
                    ? <>
                        <Field label="Recruiter sender / email" value={form.sender} onChange={(v) => update('sender', v)} placeholder="recruiter@company-domain.com" />
                        <Field label="Message or offer" value={form.body} onChange={(v) => update('body', v)} placeholder={activeMode.placeholder} multiline />
                      </>
                    : <Field label={mode === 'otp' ? 'Incoming SMS' : 'Message or invite'} value={form.body} onChange={(v) => update('body', v)} placeholder={activeMode.placeholder} multiline />
                )}
              </div>

              {error && <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>}

              <button onClick={analyze} disabled={loading}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-bold text-white shadow-lg shadow-emerald-700/10 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing signals…</> : <>Analyze Risk <ArrowRight className="h-4 w-4" /></>}
              </button>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-emerald-100 bg-white/90 p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800"><Sparkles className="h-4 w-4 text-emerald-700" /> Try Sample Scam</h3>
              <div className="space-y-2">
                {samples.map((sample) => (
                  <button key={sample.name} onClick={() => applySample(sample)}
                    className="group flex w-full items-center justify-between rounded-lg border border-emerald-100 bg-[#f8fbf9] px-3 py-3 text-left text-xs text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50">
                    <span>{sample.name}</span><ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700" />
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-900"><Siren className="h-4 w-4" /> Report a Scam</h3>
              <p className="mt-2 text-xs leading-5 text-emerald-800/80">Have you been targeted or lost money? Report the details to India's National Cyber Crime Reporting Portal.</p>
              <label className="mt-4 block">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-emerald-800/70">Brief incident details</span>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  rows={3}
                  placeholder="What happened, when, and to whom?"
                  className="w-full resize-none rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500"
                />
              </label>
              <a
                href={`https://cybercrime.gov.in/${reportDetails ? `?details=${encodeURIComponent(reportDetails.slice(0, 500))}` : ''}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Open official reporting portal <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a href="tel:1930" className="mt-2 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 text-xs font-bold text-emerald-800 hover:bg-white">
                <PhoneCall className="h-3.5 w-3.5" /> Call Cyber Crime Helpline 1930
              </a>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white/90 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Recent Threat Log</h3>
                {history.length > 0 && <button onClick={() => { setHistory([]); localStorage.removeItem('VerifyFirst_history') }} className="text-slate-500 hover:text-rose-400" title="Clear history"><Trash2 className="h-4 w-4" /></button>}
              </div>
              {history.length === 0 ? <p className="text-xs text-slate-500">No recent scans.</p> : <div className="space-y-2">{history.map((item) => (
                <button key={item.id} onClick={() => { setMode(item.category); setResult(item.result); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }) }} className="w-full rounded-lg border border-emerald-100 px-3 py-2 text-left hover:border-emerald-300">
                  <div className="flex justify-between text-[10px] text-slate-500"><span>{item.category.toUpperCase()}</span><b className={item.riskScore >= 70 ? 'text-rose-400' : item.riskScore >= 35 ? 'text-amber-400' : 'text-emerald-400'}>{item.riskScore}/100</b></div>
                  <p className="mt-1 truncate text-xs text-slate-700">{item.snippet}</p>
                </button>
              ))}</div>}
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-white/90 p-5">
              <div className="flex items-start gap-3">
                <LockKeyhole className="mt-0.5 h-5 w-5 text-emerald-400" />
                <div><h3 className="text-sm font-semibold">Privacy first</h3><p className="mt-1 text-xs leading-5 text-slate-500">Content is analyzed for this request. Do not submit passwords or authentication secrets.</p></div>
              </div>
            </div>
          </aside>
        </div>

        <ResultCard result={result} />
      </main>
      {smsToast && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-40px)] rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl sm:w-[380px]">
          <div className="flex items-start gap-3"><Smartphone className="mt-1 h-5 w-5 text-emerald-700" /><div><div className="text-xs font-bold text-emerald-700">VerifyFirst · Live SMS Preview</div><p className="mt-2 text-sm leading-5 text-slate-700">{smsToast.message}</p><div className="mt-2 text-[10px] text-slate-500">Sent to {smsToast.phone}</div></div><button onClick={() => setSmsToast(null)} className="ml-auto text-slate-400">×</button></div>
        </div>
      )}
    </div>
  )
}
