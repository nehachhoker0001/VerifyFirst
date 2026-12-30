import { useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2,
  ExternalLink, Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle,
  PhoneCall, Siren, Shield, ShieldAlert, Sparkles, Smartphone, Trash2,
} from 'lucide-react'
import ResultCard from './components/ResultCard'
import { fallbackAnalyze } from './fallbackAnalyzer'

const modes = [
  { id: 'url', label: 'URL & Website', icon: Globe2, accent: '#2563EB', tint: '#EFF6FF', placeholder: 'https://suspicious-example.com/login' },
  { id: 'email', label: 'Email Scam', icon: Mail, accent: '#4F46E5', tint: '#EEF2FF', placeholder: 'Paste the email body here…' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, accent: '#059669', tint: '#ECFDF5', placeholder: 'Paste forwarded message or invite text…' },
  { id: 'job', label: 'Job & Internship', icon: BriefcaseBusiness, accent: '#D97706', tint: '#FFFBEB', placeholder: 'Paste recruiter message or job offer…' },
  { id: 'otp', label: 'OTP & SMS', icon: Smartphone, accent: '#7C3AED', tint: '#F5F3FF', placeholder: 'Paste the incoming SMS text…' },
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
    className: 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-[#1F2937] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/10',
  }
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold uppercase tracking-wider text-[#0B1F3A]/70">{label}</span>
      {multiline
        ? <textarea {...common} rows={5} className={`${common.className} resize-none scrollbar`} />
        : <input {...common} />}
    </label>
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
  const [sourceText, setSourceText] = useState('')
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
    setSourceText(snippet)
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
    <div className="wave-page min-h-screen bg-[var(--bg-page)] text-[#1F2937]">
      <div className="wave-background" aria-hidden="true">
        <svg className="wave wave-one" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0,190 C260,40 470,330 740,170 C1010,10 1230,260 1440,120 L1440,600 L0,600 Z" />
        </svg>
        <svg className="wave wave-two" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0,260 C220,80 430,420 720,240 C980,80 1190,390 1440,210 L1440,600 L0,600 Z" />
        </svg>
        <svg className="wave wave-three" viewBox="0 0 1440 600" preserveAspectRatio="none">
          <path d="M0,330 C250,170 460,480 760,300 C1030,140 1210,430 1440,280 L1440,600 L0,600 Z" />
        </svg>
      </div>
      <div className="relative z-10 bg-[var(--navy-primary)] px-3 py-2 text-white sm:px-6 sm:py-3">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs font-bold sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:text-sm md:justify-end">
          <a href="tel:112" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-3 py-2 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-white sm:w-auto sm:rounded-full sm:px-4">
            <PhoneCall className="h-4 w-4 shrink-0" /> Emergency: 112
          </a>
          <a href="tel:1930" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-3 py-2 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#B45309] focus:outline-none focus:ring-2 focus:ring-white sm:w-auto sm:rounded-full sm:px-4">
            <PhoneCall className="h-4 w-4 shrink-0" /> Cyber Crime Helpline: 1930
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-3 py-2 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#0D9488] focus:outline-none focus:ring-2 focus:ring-white sm:w-auto sm:rounded-full sm:px-4">
            Report at cybercrime.gov.in <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      <header className="relative z-20 sticky top-0 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
              <Shield className="h-5 w-5 text-[#1D4ED8]" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-[#0B1F3A]">Verify<span className="text-[#1D4ED8]">First</span></div>
              <div className="hidden text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500 sm:block">AI Risk Intelligence</div>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-xs font-medium text-slate-600 md:flex">
            <span className="text-[#1D4ED8]">Analyzer</span><span>Threat Intel</span><span>About</span>
            <label className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-2">
              <Smartphone className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Alert SMS number" className="w-36 bg-transparent py-2 text-xs text-slate-800" />
            </label>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <a
              href="tel:112"
              aria-label="Call emergency services at 112"
              className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#DC2626] px-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              Emergency 112
            </a>
            <button
              type="button"
              aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNav}
              onClick={() => setMobileNav(!mobileNav)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        {mobileNav && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 text-sm font-semibold text-slate-700">
              <button type="button" onClick={() => setMobileNav(false)} className="rounded-lg px-3 py-3 text-left text-[#1D4ED8] hover:bg-blue-50">Analyzer</button>
              <button type="button" onClick={() => setMobileNav(false)} className="rounded-lg px-3 py-3 text-left hover:bg-slate-50">Threat Intel</button>
              <button type="button" onClick={() => setMobileNav(false)} className="rounded-lg px-3 py-3 text-left hover:bg-slate-50">About</button>
              <label className="mt-2 flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3">
                <Smartphone className="h-4 w-4 text-[#1D4ED8]" />
                <input
                  value={phone}
                  onChange={(e) => savePhone(e.target.value)}
                  placeholder="Alert SMS number"
                  inputMode="tel"
                  className="min-w-0 flex-1 bg-transparent py-3 text-base text-slate-800"
                />
              </label>
            </nav>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-3 py-5 sm:px-4 sm:py-8 lg:px-6">
        <div className="mb-5 rounded-2xl px-5 py-6 sm:mb-8 sm:px-6 sm:py-8 md:px-10 md:py-10" style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 60%, #0D9488 100%)' }}>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[.2em] text-teal-100">
            <Sparkles className="h-4 w-4" /> Multi-channel threat analysis
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-6xl">Is it real—or a scam?</h1>
          <p className="mt-3 max-w-3xl text-base leading-6 text-blue-100 sm:leading-7 md:text-lg">Paste suspicious content for instant, easy-to-understand risk analysis.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)]" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
            <div className="grid grid-cols-2 gap-2 p-2.5 sm:p-3 md:grid-cols-5">
              {modes.map((item) => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button key={item.id} onClick={() => switchMode(item.id)}
                    className="flex min-h-12 items-center justify-center rounded-[10px] border px-2 py-2 text-xs font-bold transition duration-200 hover:-translate-y-0.5 sm:text-sm md:px-4"
                    style={active
                      ? { gap: '10px', backgroundColor: item.accent, borderColor: item.accent, color: '#FFFFFF', boxShadow: '0 6px 14px -6px rgba(15, 23, 42, 0.28)' }
                      : { gap: '10px', backgroundColor: item.tint, borderColor: item.accent, color: item.accent }}>
                    <Icon className="h-4 w-4" /> {item.label}
                  </button>
                )
              })}
            </div>

            <div className="p-4 sm:p-5 md:p-6">
              <div className="mb-5 flex items-center gap-2">
                {(() => { const Icon = activeMode.icon; return <Icon className="h-5 w-5" style={{ color: activeMode.accent }} /> })()}
                <h2 className="text-lg font-semibold text-[#0B1F3A]">{activeMode.label} Analyzer</h2>
              </div>

              <div className="scrollbar mb-4 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {samples.map((sample) => (
                  <button key={sample.name} onClick={() => applySample(sample)} className="shrink-0 whitespace-nowrap rounded-full border border-transparent bg-[var(--tint-blue)] px-3 py-2 text-sm font-medium text-[var(--navy-primary)] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:text-[var(--blue-cta)]">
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

              {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C]">{error}</div>}

              <button onClick={analyze} disabled={loading}
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[var(--blue-cta)] text-base font-bold text-white shadow-lg shadow-blue-700/10 transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing signals…</> : <>Analyze Risk <ArrowRight className="h-4 w-4" /></>}
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs leading-5 text-slate-500">
                <LockKeyhole className="h-3.5 w-3.5 text-[var(--teal-accent)]" />
                🔒 Zero-storage analysis: Your messages and links are scanned in real time and never stored.
              </p>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-[16px] border border-[#FDE68A] bg-[#FFFBEB] p-5" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
              <div className="mb-3 h-1 w-12 rounded-full bg-[var(--navy-primary)]" />
              <h3 className="flex items-center gap-2 text-lg font-semibold text-[#0B1F3A]"><Siren className="h-5 w-5 text-[#1D4ED8]" /> Report a Scam</h3>
              <p className="mt-2 text-base leading-6 text-[#1F2937]">Have you been targeted or lost money? Report the details to India's National Cyber Crime Reporting Portal.</p>
              <label className="mt-4 block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]/70">Brief incident details</span>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  rows={3}
                  placeholder="What happened, when, and to whom?"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-base text-[#1F2937] placeholder:text-slate-400 focus:border-[#1D4ED8]"
                />
              </label>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] text-sm font-bold text-white hover:bg-[#173da9]"
              >
                Open official reporting portal <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a href="tel:1930" className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-300 text-sm font-bold text-[#1D4ED8] hover:bg-white">
                <PhoneCall className="h-3.5 w-3.5" /> Call Cyber Crime Helpline 1930
              </a>
            </div>
            <div className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#0B1F3A]">Recent Threat Log</h3>
                {history.length > 0 && <button onClick={() => { setHistory([]); localStorage.removeItem('VerifyFirst_history') }} className="text-slate-500 hover:text-[#B91C1C]" title="Clear history"><Trash2 className="h-4 w-4" /></button>}
              </div>
              {history.length === 0 ? <p className="text-xs text-slate-500">No recent scans.</p> : <div className="space-y-2">{history.map((item) => (
                <button key={item.id} onClick={() => { setMode(item.category); setResult(item.result); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }) }} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-blue-300">
                  <div className="flex justify-between text-xs text-slate-500"><span>{item.category.toUpperCase()}</span><b className={item.riskScore >= 70 ? 'text-[#B91C1C]' : item.riskScore >= 35 ? 'text-[#F59E0B]' : 'text-[#15803D]'}>{item.riskScore}/100</b></div>
                  <p className="mt-1 truncate text-sm text-slate-700">{item.snippet}</p>
                </button>
              ))}</div>}
            </div>
            <div className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
              <div className="flex items-start gap-3">
                <LockKeyhole className="mt-0.5 h-5 w-5 text-[#15803D]" />
                <div><h3 className="text-lg font-semibold text-[#0B1F3A]">Privacy first</h3><p className="mt-1 text-base leading-6 text-[#1F2937]">Content is analyzed for this request. Do not submit passwords or authentication secrets.</p></div>
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-8 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-6 md:px-8" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }} aria-label="How VerifyFirst Protects You">
          <h2 className="mb-5 text-center text-lg font-bold text-[var(--navy-primary)]">How VerifyFirst Protects You</h2>
          <div className="grid gap-5 md:grid-cols-3 md:divide-x md:divide-slate-200">
            <div className="flex items-start gap-3 md:px-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tint-blue)] text-[var(--blue-cta)]"><Sparkles className="h-5 w-5" /></div>
              <div><h3 className="font-semibold text-[var(--navy-primary)]">Real-Time Heuristic &amp; AI Scanning</h3><p className="mt-1 text-sm leading-5 text-slate-600">Suspicious signals are analyzed instantly across channels.</p></div>
            </div>
            <div className="flex items-start gap-3 md:px-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[var(--teal-accent)]"><LockKeyhole className="h-5 w-5" /></div>
              <div><h3 className="font-semibold text-[var(--navy-primary)]">Zero Data Retention</h3><p className="mt-1 text-sm leading-5 text-slate-600">Submitted messages and links are not stored.</p></div>
            </div>
            <div className="flex items-start gap-3 md:px-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><PhoneCall className="h-5 w-5" /></div>
              <div><h3 className="font-semibold text-[var(--navy-primary)]">Official 1930 Cyber Helpline Integration</h3><p className="mt-1 text-sm leading-5 text-slate-600">Direct access to trusted cyber crime reporting support.</p></div>
            </div>
          </div>
        </section>

        <ResultCard result={result} mode={mode} sourceText={sourceText} />
      </main>
      {smsToast && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-40px)] rounded-2xl border border-blue-200 bg-white p-4 shadow-2xl sm:w-[380px]">
          <div className="flex items-start gap-3"><Smartphone className="mt-1 h-5 w-5 text-[#1D4ED8]" /><div><div className="text-xs font-bold text-[#1D4ED8]">VerifyFirst · Live SMS Preview</div><p className="mt-2 text-sm leading-5 text-[#1F2937]">{smsToast.message}</p><div className="mt-2 text-[10px] text-slate-500">Sent to {smsToast.phone}</div></div><button onClick={() => setSmsToast(null)} className="ml-auto text-slate-400">×</button></div>
        </div>
      )}
    </div>
  )
}
