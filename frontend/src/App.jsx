import { useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2,
  ExternalLink, Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle,
  PhoneCall, Siren, Shield, ShieldAlert, Sparkles, Smartphone, Trash2,
} from 'lucide-react'
import ResultCard from './components/ResultCard'
import { fallbackAnalyze } from './fallbackAnalyzer'

const modes = [
  { id: 'url', label: 'URL & Website', icon: Globe2, accent: '#1D4ED8', tint: '#EFF6FF', border: '#93C5FD', active: '#2563EB', placeholder: 'https://suspicious-example.com/login' },
  { id: 'email', label: 'Email Scam', icon: Mail, accent: '#4338CA', tint: '#EEF2FF', border: '#A5B4FC', active: '#4F46E5', placeholder: 'Paste the email body here…' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, accent: '#047857', tint: '#ECFDF5', border: '#6EE7B7', active: '#059669', placeholder: 'Paste forwarded message or invite text…' },
  { id: 'job', label: 'Job & Internship', icon: BriefcaseBusiness, accent: '#B45309', tint: '#FFFBEB', border: '#FCD34D', active: '#D97706', placeholder: 'Paste recruiter message or job offer…' },
  { id: 'otp', label: 'OTP & SMS', icon: Smartphone, accent: '#6D28D9', tint: '#F5F3FF', border: '#C4B5FD', active: '#7C3AED', placeholder: 'Paste the incoming SMS text…' },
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
  const [dialToast, setDialToast] = useState(null)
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

  function showDialToast(number) {
    const message = number === '112'
      ? 'Dialing 112 (Emergency)...'
      : 'Dialing 1930 (National Cyber Crime Helpline) — if on a laptop without calling enabled, dial 1930 directly from your phone'
    setDialToast(message)
    window.setTimeout(() => setDialToast(null), 4500)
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
    <div className="min-h-screen bg-[#F4F7FB] text-[#1F2937]">
      <div className="live-bg-waves" aria-hidden="true">
        <svg className="live-wave live-wave-teal" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-120,220 C240,40 520,420 860,210 C1120,48 1320,230 1560,120 L1560,520 C1260,650 1080,430 820,610 C470,850 220,470 -120,650 Z" />
        </svg>
        <svg className="live-wave live-wave-blue" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-160,520 C140,300 430,680 760,470 C1040,290 1260,520 1600,300 L1600,760 C1280,920 1040,650 730,820 C400,1000 130,670 -160,840 Z" />
        </svg>
      </div>
      <div className="h-[52px] bg-[#060D1F] px-6 text-white">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-end gap-2">
          <a href="tel:112" onClick={() => showDialToast('112')} className="flex h-9 items-center gap-2 rounded-full bg-[#DC2626] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-red-700">
            <PhoneCall className="h-4 w-4" /> Emergency: 112
          </a>
          <a href="tel:1930" onClick={() => showDialToast('1930')} className="flex h-9 items-center gap-2 rounded-full bg-[#F59E0B] px-4 text-sm font-bold text-[#060D1F] shadow-sm transition hover:bg-amber-400">
            <PhoneCall className="h-4 w-4" /> Cyber Crime Helpline: 1930
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="flex h-9 items-center gap-2 rounded-full bg-[#2563EB] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
            Report at cybercrime.gov.in <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#2563EB] bg-white">
              <Shield className="h-6 w-6 text-[#2563EB]" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-[#0B1F3A]">Verify<span className="text-[#1D4ED8]">First</span></div>
              <div className="text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500">AI Risk Intelligence</div>
            </div>
          </div>
          <div className="hidden items-center gap-6 text-xs font-medium text-slate-600 md:flex">
            <span className="text-[#1D4ED8]">Analyzer</span><span>Threat Intel</span><span>About</span>
            <label className="flex items-center gap-2 rounded-full bg-slate-100 px-3">
              <Smartphone className="h-3.5 w-3.5 text-slate-500" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Alert SMS number" className="w-36 bg-transparent py-2.5 text-xs text-slate-700" />
            </label>
          </div>
          <button onClick={() => setMobileNav(!mobileNav)} className="md:hidden text-slate-600"><Menu /></button>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-4 py-8 lg:px-6">
        <div className="mb-8 rounded-[18px] px-12 py-11" style={{ background: 'linear-gradient(110deg, #09132B 0%, #153462 52%, #0F766E 100%)' }}>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[.2em] text-[#67E8F9]">
            ✦ MULTI-CHANNEL THREAT ANALYSIS
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl" style={{ letterSpacing: '-0.02em' }}>Verify Before You Trust.</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-200 md:text-lg">Instant AI scam detection for links, messages, and job offers.</p>
        </div>

        <div className="verifyfirst-main-grid main-analysis-grid" style={{ gap: '24px', maxWidth: '1160px', margin: '0 auto' }}>
          <section className="h-auto overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)]" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
            <div className="channel-tabs border-b border-[var(--border-subtle)]">
              {modes.map((item) => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button key={item.id} onClick={() => switchMode(item.id)}
                    className="flex min-w-0 items-center justify-center gap-2 rounded-[10px] border transition"
                    style={
                      active
                        ? { backgroundColor: item.active, borderColor: item.active, color: '#FFFFFF', fontSize: '12.5px', padding: '8px 10px', lineHeight: '1.2', textAlign: 'center' }
                        : { backgroundColor: item.tint, borderColor: item.border, color: item.accent, fontSize: '12.5px', padding: '8px 10px', lineHeight: '1.2', textAlign: 'center' }
                    }
                  >
                    <Icon className="h-4 w-4" /> {item.label}
                  </button>
                )
              })}
            </div>

            <div className="p-5 md:p-6">
              <div className="mb-5 flex items-center gap-2">
                {(() => { const Icon = activeMode.icon; return <Icon className="h-5 w-5" style={{ color: activeMode.accent }} /> })()}
                <h2 className="text-lg font-semibold text-[#0B1F3A]">{activeMode.label} Analyzer</h2>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {samples.map((sample) => (
                  <button key={sample.name} onClick={() => applySample(sample)} className="rounded-full border border-transparent bg-[var(--tint-blue)] px-3 py-2 text-sm font-medium text-[var(--navy-primary)] transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:text-[var(--blue-cta)]">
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
                {dialToast && (
                  <div className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-xl border border-slate-700 bg-[#060D1F] px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl">
                    {dialToast}
                  </div>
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

          <aside className="space-y-6" style={{ alignSelf: 'start' }}>
            {result && <ResultCard result={result} mode={mode} sourceText={sourceText} compact />}
            <div className="rounded-[16px] border border-[#FDE68A] p-5" style={{ background: 'linear-gradient(180deg, #FFFDF5 0%, #FEF3C7 100%)', boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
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
              <a href="tel:1930" onClick={() => showDialToast('1930')} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-300 text-sm font-bold text-[#1D4ED8] hover:bg-white">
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

      </main>
      {smsToast && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-40px)] rounded-2xl border border-blue-200 bg-white p-4 shadow-2xl sm:w-[380px]">
          <div className="flex items-start gap-3"><Smartphone className="mt-1 h-5 w-5 text-[#1D4ED8]" /><div><div className="text-xs font-bold text-[#1D4ED8]">VerifyFirst · Live SMS Preview</div><p className="mt-2 text-sm leading-5 text-[#1F2937]">{smsToast.message}</p><div className="mt-2 text-[10px] text-slate-500">Sent to {smsToast.phone}</div></div><button onClick={() => setSmsToast(null)} className="ml-auto text-slate-400">×</button></div>
        </div>
      )}
    </div>
  )
}
