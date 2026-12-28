import { useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2, ChevronRight,
  Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle, Shield,
  ShieldAlert, Sparkles, Smartphone, Trash2,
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
    className: 'w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/70 focus:ring-2 focus:ring-cyan-500/10',
  }
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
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
          <span className="text-3xl font-bold text-white">{score}</span>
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
    <div className="min-h-screen grid-bg bg-[#070d17]">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070d17]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10">
              <Shield className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight">Shield<span className="text-cyan-400">Check</span></div>
              <div className="text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500">AI Risk Intelligence</div>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-xs font-medium text-slate-400 md:flex">
            <span className="text-cyan-400">Analyzer</span><span>Threat Intel</span><span>About</span>
            <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2">
              <Smartphone className="h-3.5 w-3.5 text-cyan-400" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Emergency SMS number" className="w-36 bg-transparent py-2 text-xs text-slate-200" />
            </label>
          </div>
          <button onClick={() => setMobileNav(!mobileNav)} className="md:hidden text-slate-300"><Menu /></button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-cyan-400">
            <Sparkles className="h-3.5 w-3.5" /> Multi-channel threat analysis
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Is it real—or a scam?</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Paste suspicious content for instant heuristic and AI-assisted risk analysis.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/55 shadow-2xl shadow-black/20">
            <div className="grid grid-cols-2 border-b border-slate-800 md:grid-cols-4">
              {modes.map((item) => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button key={item.id} onClick={() => switchMode(item.id)}
                    className={`flex items-center justify-center gap-2 border-b-2 px-3 py-4 text-xs font-semibold transition md:border-b-0 md:border-r md:last:border-r-0 ${active ? 'border-cyan-400 bg-cyan-400/[.07] text-cyan-300' : 'border-transparent text-slate-500 hover:bg-slate-800/40 hover:text-slate-300'}`}>
                    <Icon className="h-4 w-4" /> {item.label}
                  </button>
                )
              })}
            </div>

            <div className="p-5 md:p-6">
              <div className="mb-5 flex items-center gap-2">
                {(() => { const Icon = activeMode.icon; return <Icon className="h-5 w-5 text-cyan-400" /> })()}
                <h2 className="font-semibold">{activeMode.label} Analyzer</h2>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {samples.map((sample) => (
                  <button key={sample.name} onClick={() => applySample(sample)} className="rounded-full border border-slate-700 bg-slate-950/50 px-3 py-1.5 text-[11px] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300">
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
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing signals…</> : <>Analyze Risk <ArrowRight className="h-4 w-4" /></>}
              </button>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/55 p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-cyan-400" /> Try Sample Scam</h3>
              <div className="space-y-2">
                {samples.map((sample) => (
                  <button key={sample.name} onClick={() => applySample(sample)}
                    className="group flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-3 text-left text-xs text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/[.04]">
                    <span>{sample.name}</span><ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-cyan-400" />
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/55 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Recent Threat Log</h3>
                {history.length > 0 && <button onClick={() => { setHistory([]); localStorage.removeItem('VerifyFirst_history') }} className="text-slate-500 hover:text-rose-400" title="Clear history"><Trash2 className="h-4 w-4" /></button>}
              </div>
              {history.length === 0 ? <p className="text-xs text-slate-500">No recent scans.</p> : <div className="space-y-2">{history.map((item) => (
                <button key={item.id} onClick={() => { setMode(item.category); setResult(item.result); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }) }} className="w-full rounded-lg border border-slate-800 px-3 py-2 text-left hover:border-cyan-400/40">
                  <div className="flex justify-between text-[10px] text-slate-500"><span>{item.category.toUpperCase()}</span><b className={item.riskScore >= 70 ? 'text-rose-400' : item.riskScore >= 35 ? 'text-amber-400' : 'text-emerald-400'}>{item.riskScore}/100</b></div>
                  <p className="mt-1 truncate text-xs text-slate-300">{item.snippet}</p>
                </button>
              ))}</div>}
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/55 p-5">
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
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-40px)] rounded-2xl border border-emerald-400/30 bg-slate-950 p-4 shadow-2xl sm:w-[380px]">
          <div className="flex items-start gap-3"><Smartphone className="mt-1 h-5 w-5 text-emerald-400" /><div><div className="text-xs font-bold text-emerald-400">VerifyFirst · Live SMS Preview</div><p className="mt-2 text-sm leading-5 text-slate-200">{smsToast.message}</p><div className="mt-2 text-[10px] text-slate-500">Sent to {smsToast.phone}</div></div><button onClick={() => setSmsToast(null)} className="ml-auto text-slate-500">×</button></div>
        </div>
      )}
    </div>
  )
}
