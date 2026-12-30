import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2,
  ExternalLink, Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle,
  ClipboardPaste, ImagePlus, PhoneCall, QrCode, Siren, Shield, ShieldAlert, Sparkles, Smartphone, Trash2, X,
} from 'lucide-react'
import ResultCard from './components/ResultCard'
import { fallbackAnalyze } from './fallbackAnalyzer'
import jsQR from 'jsqr'
import { recognize } from 'tesseract.js'

const modes = [
  { id: 'url', label: 'URL & Website', icon: Globe2, accent: '#1D4ED8', tint: '#EFF6FF', border: '#93C5FD', active: '#2563EB', placeholder: 'https://suspicious-example.com/login' },
  { id: 'email', label: 'Email Scam', icon: Mail, accent: '#1E40AF', tint: '#EFF6FF', border: '#93C5FD', active: '#1D4ED8', placeholder: 'Paste the email body here…' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, accent: '#0369A1', tint: '#EFF9FF', border: '#7DD3FC', active: '#0284C7', placeholder: 'Paste forwarded message or invite text…' },
  { id: 'job', label: 'Job & Internship', icon: BriefcaseBusiness, accent: '#1E3A8A', tint: '#F0F7FF', border: '#BFDBFE', active: '#1E40AF', placeholder: 'Paste recruiter message or job offer…' },
  { id: 'otp', label: 'OTP & SMS', icon: Smartphone, accent: '#2563EB', tint: '#EEF4FF', border: '#A5C6FA', active: '#2563EB', placeholder: 'Paste the incoming SMS text…' },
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
  const [pasteFeedback, setPasteFeedback] = useState(null)
  const [sourceText, setSourceText] = useState('')
  const [scanPreview, setScanPreview] = useState('')
  const [scanStatus, setScanStatus] = useState('')
  const [scanLoading, setScanLoading] = useState(false)
  const fileInputRef = useRef(null)
  const activeMode = useMemo(() => modes.find((m) => m.id === mode), [mode])

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function pasteUrl() {
    if (!navigator.clipboard?.readText) {
      setPasteFeedback({ type: 'error', message: 'Clipboard access is unavailable. Paste with Ctrl+V instead.' })
      return
    }

    try {
      const clipboardText = await navigator.clipboard.readText()
      if (!clipboardText) {
        setPasteFeedback({ type: 'error', message: 'Your clipboard is empty.' })
        return
      }
      update('url', clipboardText)
      setPasteFeedback({ type: 'success', message: 'Pasted!' })
    } catch {
      setPasteFeedback({ type: 'error', message: 'Clipboard permission denied. Paste with Ctrl+V instead.' })
    }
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

  useEffect(() => {
    function handlePaste(event) {
      const image = [...(event.clipboardData?.items || [])].find((item) => item.type.startsWith('image/'))
      if (image) {
        event.preventDefault()
        const file = image.getAsFile()
        if (file) processImage(file)
      }
    }
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [])

  async function processImage(file) {
    setScanLoading(true)
    setScanStatus('Scanning QR & extracting text...')
    setScanPreview(URL.createObjectURL(file))
    setResult(null)

    try {
      const imageUrl = URL.createObjectURL(file)
      const image = await new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = imageUrl
      })

      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const qrCode = jsQR(imageData.data, imageData.width, imageData.height)

      if (qrCode?.data) {
        const decoded = qrCode.data.trim()
        if (/^upi:\/\/pay/i.test(decoded)) {
          setMode('url')
          setForm((prev) => ({ ...prev, url: `[UPI QR Payment Request Detected] ${decoded}`, body: '', subject: '', sender: '' }))
          setScanStatus('✓ QR Code decoded — UPI payment warning added')
        } else {
          setMode('url')
          setForm((prev) => ({ ...prev, url: decoded, body: '', subject: '', sender: '' }))
          setScanStatus('✓ QR Code decoded')
        }
      }

      const result = await recognize(file, 'eng', {
        logger: ({ progress }) => {
          if (typeof progress === 'number') setScanStatus(`Extracting text... ${Math.round(progress * 100)}%`)
        },
      })
      const cleanedText = (result?.data?.text || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
      if (cleanedText) {
        if (!qrCode?.data) {
          setForm((prev) => mode === 'url'
            ? { ...prev, url: cleanedText, sender: '', subject: '', body: '' }
            : { ...prev, body: cleanedText, sender: '', subject: '' })
        }
        setScanStatus(qrCode?.data ? '✓ QR decoded; screenshot text also extracted' : '✓ Text extracted from screenshot')
      } else if (!qrCode?.data) {
        setScanStatus('No QR code or readable text found')
      }
      URL.revokeObjectURL(imageUrl)
    } catch (error) {
      setScanStatus('Unable to scan this image')
    } finally {
      setScanLoading(false)
    }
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
    <div className="min-h-screen bg-white text-[#1F2937]">
      <div className="live-bg-waves" aria-hidden="true">
        <svg className="live-wave live-wave-teal" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-120,220 C240,40 520,420 860,210 C1120,48 1320,230 1560,120 L1560,520 C1260,650 1080,430 820,610 C470,850 220,470 -120,650 Z" />
        </svg>
        <svg className="live-wave live-wave-blue" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-160,520 C140,300 430,680 760,470 C1040,290 1260,520 1600,300 L1600,760 C1280,920 1040,650 730,820 C400,1000 130,670 -160,840 Z" />
        </svg>
      </div>
      <div className="min-h-[52px] bg-[#060D1F] px-3 py-2 text-white sm:px-6">
        <div className="mx-auto grid w-full max-w-[1160px] grid-cols-2 gap-2 sm:flex sm:h-full sm:items-center sm:justify-end">
          <a href="tel:112" onClick={() => showDialToast('112')} className="flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-red-600 px-2 py-2 text-center text-xs font-bold text-white shadow-sm transition hover:bg-red-700 sm:h-9 sm:gap-2 sm:px-4 sm:py-0 sm:text-sm">
            <PhoneCall className="h-4 w-4" /> Emergency: 112
          </a>
          <a href="tel:1930" onClick={() => showDialToast('1930')} className="flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-blue-400 bg-[#1D4ED8] px-2 py-2 text-center text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:h-9 sm:gap-2 sm:px-4 sm:py-0 sm:text-sm">
            <PhoneCall className="h-4 w-4" /> Cyber Crime Helpline: 1930
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="col-span-2 flex min-h-9 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-3 py-2 text-center text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:col-span-1 sm:h-9 sm:px-4 sm:py-0 sm:text-sm">
            Report at cybercrime.gov.in <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <svg className="h-11 w-11 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="VerifyFirst security logo">
              <defs>
                <linearGradient id="shieldBorder" x1="10" y1="7" x2="54" y2="58" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#67E8F9" />
                  <stop offset="0.48" stopColor="#2563EB" />
                  <stop offset="1" stopColor="#FACC15" />
                </linearGradient>
                <radialGradient id="shieldFill" cx="0" cy="0" r="1" gradientTransform="translate(32 31) rotate(90) scale(25)">
                  <stop stopColor="#1D4ED8" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#0F1E45" stopOpacity="0.98" />
                </radialGradient>
              </defs>
              <path d="M32 5L53 13V29C53 43 44.5 52.5 32 59C19.5 52.5 11 43 11 29V13L32 5Z" fill="url(#shieldFill)" stroke="url(#shieldBorder)" strokeWidth="2.2" />
              <path d="M32 10L48.5 16.5V29C48.5 39.5 42.5 47.2 32 53C21.5 47.2 15.5 39.5 15.5 29V16.5L32 10Z" stroke="#67E8F9" strokeOpacity="0.75" strokeWidth="1" />
              <circle cx="32" cy="31" r="14" fill="#1E3A8A" stroke="#67E8F9" strokeWidth="1.8" />
              <path d="M32 14V20M32 42V49M15 31H21M43 31H49" stroke="#67E8F9" strokeOpacity="0.8" strokeWidth="1.2" />
              <path d="M24.5 31.5L30.5 37.5L43.5 21.5" stroke="#67E8F9" strokeWidth="5.5" strokeLinecap="square" strokeLinejoin="round" />
              <path d="M41 41L53 53" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="52.5" cy="52.5" r="3.5" stroke="#67E8F9" strokeWidth="2" />
              <path d="M23 22H21V25M41 20H43V23M23 42H21V39M41 44H43V41" stroke="#FACC15" strokeWidth="1.2" />
            </svg>
            <div>
              <div className="text-base font-bold tracking-tight text-[#0B1F3A]">Verify<span className="text-[#1D4ED8]">First</span></div>
              <div className="text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500">AI Risk Intelligence</div>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-xs font-medium text-slate-600 md:flex" aria-label="Main navigation">
            <a href="#analyzer" className="text-[#1D4ED8] hover:text-blue-700">Analyzer</a>
            <a href="#threat-intel" className="hover:text-blue-700">Threat Intel</a>
            <a href="#about" className="hover:text-blue-700">About</a>
            <label className="flex items-center gap-2 rounded-full bg-slate-100 px-3">
              <Smartphone className="h-3.5 w-3.5 text-slate-500" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Alert SMS number" className="w-36 bg-transparent py-2.5 text-xs text-slate-700" />
            </label>
          </nav>
          <button onClick={() => setMobileNav(!mobileNav)} aria-expanded={mobileNav} aria-controls="mobile-navigation" aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'} className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden">
            {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileNav && (
          <div id="mobile-navigation" className="border-t border-slate-200 px-4 pb-4 md:hidden">
            <nav className="grid grid-cols-3 gap-1 py-2" aria-label="Mobile navigation">
              <a href="#analyzer" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-3 text-center text-xs font-semibold text-[#1D4ED8] hover:bg-slate-100">Analyzer</a>
              <a href="#threat-intel" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-3 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100">Threat Intel</a>
              <a href="#about" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-3 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100">About</a>
            </nav>
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
              <Smartphone className="h-4 w-4 shrink-0 text-slate-500" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Alert SMS number" aria-label="Alert SMS number" className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-700 placeholder:text-slate-400" />
            </label>
          </div>
        )}
      </header>

      <main id="analyzer" className="mx-auto max-w-[1160px] scroll-mt-24 px-4 py-8 lg:px-6">
        <div className="mb-8 rounded-[18px] px-12 py-11" style={{ background: 'linear-gradient(110deg, #09132B 0%, #153462 52%, #2563EB 100%)' }}>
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
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-w-0 items-center justify-center gap-2 rounded-[10px] border border-[#93C5FD] bg-[#F8FAFC] text-[#2563EB] transition hover:bg-blue-50"
              >
                <span className="flex items-center gap-1"><QrCode className="h-4 w-4" /><ImagePlus className="h-4 w-4" /></span>
                Scan QR / Screenshot
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) processImage(file)
                  event.target.value = ''
                }}
              />
            </div>

            {scanPreview && (
              <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] bg-[#F8FAFC] px-4 py-2">
                <img src={scanPreview} alt="Uploaded scan preview" className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-700">
                    {scanLoading ? 'Scanning QR & extracting text...' : scanStatus}
                  </p>
                  {scanLoading && <p className="mt-1 text-[10px] text-slate-500">{scanStatus}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(scanPreview)
                    setScanPreview('')
                    setScanStatus('')
                  }}
                  className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-[#B91C1C]"
                >
                  Remove
                </button>
              </div>
            )}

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
                {mode === 'url' && (
                  <div>
                    <label htmlFor="suspicious-url" className="mb-2 block text-sm font-semibold uppercase tracking-wider text-[#0B1F3A]/70">Suspicious URL or domain</label>
                    <div className="relative">
                      <input
                        id="suspicious-url"
                        value={form.url}
                        onChange={(event) => {
                          update('url', event.target.value)
                          setPasteFeedback(null)
                        }}
                        placeholder={activeMode.placeholder}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-base text-[#1F2937] placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/10"
                      />
                      <button
                        type="button"
                        onClick={pasteUrl}
                        aria-label="Paste URL from clipboard"
                        title="Paste from clipboard"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#2563EB] transition hover:bg-blue-50 hover:text-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                      >
                        <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {pasteFeedback && (
                      <p
                        role={pasteFeedback.type === 'error' ? 'alert' : 'status'}
                        className={`mt-1.5 text-xs ${pasteFeedback.type === 'error' ? 'text-red-600' : 'text-[#1D4ED8]'}`}
                      >
                        {pasteFeedback.message}
                      </p>
                    )}
                  </div>
                )}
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
              <p id="about" className="mt-3 flex scroll-mt-24 items-center justify-center gap-1.5 text-center text-xs leading-5 text-slate-500">
                <LockKeyhole className="h-3.5 w-3.5 text-[var(--teal-accent)]" />
                🔒 Zero-storage analysis: Your messages and links are scanned in real time and never stored.
              </p>
            </div>
          </section>

          <aside id="threat-intel" className="scroll-mt-24" style={{ alignSelf: 'start' }}>
            <div className="rounded-[16px] border border-[#BFDBFE] p-5" style={{ background: 'linear-gradient(180deg, #F8FBFF 0%, #EFF6FF 100%)', boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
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
          </aside>
        </div>

      </main>
      {result && <ResultCard result={result} mode={mode} sourceText={sourceText} modal onClose={() => setResult(null)} />}
      {smsToast && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-40px)] rounded-2xl border border-blue-200 bg-white p-4 shadow-2xl sm:w-[380px]">
          <div className="flex items-start gap-3"><Smartphone className="mt-1 h-5 w-5 text-[#1D4ED8]" /><div><div className="text-xs font-bold text-[#1D4ED8]">VerifyFirst · Live SMS Preview</div><p className="mt-2 text-sm leading-5 text-[#1F2937]">{smsToast.message}</p><div className="mt-2 text-[10px] text-slate-500">Sent to {smsToast.phone}</div></div><button onClick={() => setSmsToast(null)} className="ml-auto text-slate-400">×</button></div>
        </div>
      )}
    </div>
  )
}
