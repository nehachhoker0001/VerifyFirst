import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2, ChevronDown,
  ExternalLink, Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle,
  ClipboardPaste, ImagePlus, PhoneCall, QrCode, Shield, ShieldAlert, Sparkles, Smartphone, Trash2, X,
} from 'lucide-react'
import ResultCard from './components/ResultCard'
import ReportScamPage from './components/ReportScamPage'
import ThreatIntelPage from './components/ThreatIntelPage'
import { fallbackAnalyze } from './fallbackAnalyzer'
import jsQR from 'jsqr'
import { recognize } from 'tesseract.js'

const modes = [
  { id: 'url', label: 'URL & Website', icon: Globe2, accent: '#3568C8', textColor: '#244887', tabColor: '#DCE8FA', border: '#A9BFE5', active: '#3568C8', focusRing: 'rgba(53, 104, 200, 0.22)', placeholder: 'https://suspicious-example.com/login' },
  { id: 'email', label: 'Email Scam', icon: Mail, accent: '#8060B5', textColor: '#563C7C', tabColor: '#E9DFF5', border: '#B9A5D1', active: '#8060B5', focusRing: 'rgba(128, 96, 181, 0.22)', placeholder: 'Paste the email body here…' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, accent: '#27866F', textColor: '#164A3E', tabColor: '#D9EFE6', border: '#9BC7B6', active: '#27866F', focusRing: 'rgba(39, 134, 111, 0.22)', placeholder: 'Paste forwarded message or invite text…' },
  { id: 'job', label: 'Job & Internship', icon: BriefcaseBusiness, accent: '#C8793D', textColor: '#78411D', tabColor: '#F7E2D2', border: '#D8AE8C', active: '#C8793D', focusRing: 'rgba(200, 121, 61, 0.24)', placeholder: 'Paste recruiter message or job offer…' },
  { id: 'otp', label: 'OTP & SMS', icon: Smartphone, accent: '#2457D6', tabColor: '#EAF2FF', border: '#C9D8FA', active: '#C8D8FF', placeholder: 'Paste the incoming SMS text…' },
]

const samples = [
  {
    id: 'job-fee-internship',
    name: 'Fee-based internship offer',
    mode: 'job',
    sender: 'talent@brightpath-careers.example',
    subject: 'Selected: Remote Data Internship',
    body: 'Congratulations, you are selected without an interview. Pay a ₹500 registration fee today to reserve your place and earn ₹80,000 per week. Reply with your payment receipt and ID details.',
  },
  {
    id: 'otp-share-code',
    name: 'Urgent OTP request',
    mode: 'otp',
    body: 'ExampleBank alert: Your account will be blocked within 10 minutes. Share OTP 481920 with the verification agent or use https://examplebank-security.example/restore now to keep access.',
  },
  {
    id: 'whatsapp-investment-pitch',
    name: 'Guaranteed-return investment pitch',
    mode: 'whatsapp',
    body: 'Join the private group at https://daily-growth.example/invite for guaranteed 25% weekly returns. Send a small deposit today to unlock the starter tier; only 12 spots left.',
  },
  {
    id: 'url-lookalike-login',
    name: 'Look-alike sign-in page',
    mode: 'url',
    url: 'http://northstarbank-verify.example/login?session=expired',
  },
  {
    id: 'url-routine-account',
    name: 'Routine account page',
    mode: 'url',
    url: 'https://portal.example.com/account/overview',
  },
  {
    id: 'email-urgent-signin',
    name: 'Urgent account alert',
    mode: 'email',
    sender: 'security@northstar-access.example',
    subject: 'Action required: confirm recent sign-in',
    body: 'We detected a sign-in attempt from a new device. Confirm your account within 30 minutes at http://northstar-access.example/verify or access may be restricted. We will never ask for your password by phone.',
  },
  {
    id: 'email-monthly-summary',
    name: 'Monthly account summary',
    mode: 'email',
    sender: 'updates@harborlight.example',
    subject: 'Your monthly summary is ready',
    body: 'Your April account summary is available in the Harborlight app. Open the app directly or type harborlight.example into your browser. Support will never ask you to share your password or sign-in code.',
  },
  {
    id: 'whatsapp-library-reminder',
    name: 'Community book-club reminder',
    mode: 'whatsapp',
    body: 'Reminder: the Maple Street Library book club meets Thursday at 6 PM in Meeting Room 2. Bring any mystery novel. Registration is free; check the library noticeboard for updates.',
  },
  {
    id: 'job-product-intern',
    name: 'Product internship interview',
    mode: 'job',
    sender: 'recruiting@northstar-labs.example',
    subject: 'Interview invitation: Product Intern',
    body: 'Thanks for applying to the Product Intern role. We would like to schedule a 30-minute interview next Tuesday. There is no application or training fee. Reply to this email to choose a time; no payment or passwords are required.',
  },
  {
    id: 'otp-signin-code',
    name: 'Standard sign-in code',
    mode: 'otp',
    body: 'Example Credit Union: Your sign-in code is 621904. It expires in 5 minutes. Never share it, including with staff. If you did not request this, open the official app directly.',
  },
]

const emptyForm = { url: '', sender: '', subject: '', body: '' }
const REPORT_PATH = '/report'
const THREAT_INTEL_PATH = '/threat-intel'

function isReportPath() {
  return window.location.pathname.replace(/\/+$/, '') === REPORT_PATH
}

function isThreatIntelPath() {
  return window.location.pathname.replace(/\/+$/, '') === THREAT_INTEL_PATH
}

function Field({ label, value, onChange, placeholder, multiline = false, accent, focusRing }) {
  const common = {
    value,
    onChange: (e) => onChange(e.target.value),
    placeholder,
    className: 'category-input w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-[#1F2937] placeholder:text-slate-500',
    style: { '--category-accent': accent, '--category-focus-ring': focusRing },
  }
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold uppercase tracking-wider text-[#101D3A]">{label}</span>
      {multiline
        ? <textarea {...common} rows={5} className={`${common.className} resize-none scrollbar`} />
        : <input {...common} />}
    </label>
  )
}

export default function App() {
  const [mode, setMode] = useState('url')
  const [form, setForm] = useState(emptyForm)
  const [selectedSample, setSelectedSample] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState(() => localStorage.getItem('VerifyFirst_phone') || '')
  const [smsToast, setSmsToast] = useState(null)
  const [dialToast, setDialToast] = useState(null)
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('VerifyFirst_history') || '[]'))
  const [mobileNav, setMobileNav] = useState(false)
<<<<<<< HEAD
  const [showReportForm, setShowReportForm] = useState(isReportPath)
  const [showThreatIntel, setShowThreatIntel] = useState(isThreatIntelPath)
  const [pasteFeedback, setPasteFeedback] = useState(null)
=======
  const [openTutorial, setOpenTutorial] = useState(0)
  const [reportDetails, setReportDetails] = useState('')
>>>>>>> 1d5590d (Add Threat Intel sections and How to Report tutorials)
  const [sourceText, setSourceText] = useState('')
  const [scanPreview, setScanPreview] = useState('')
  const [scanStatus, setScanStatus] = useState('')
  const [scanLoading, setScanLoading] = useState(false)
  const fileInputRef = useRef(null)
  const activeMode = useMemo(() => modes.find((m) => m.id === mode), [mode])
  const availableSamples = samples.filter((sample) => sample.mode === mode)

  useEffect(() => {
    if (isReportPath() && !window.history.state?.verifyFirstReportPage) {
      window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
      window.history.pushState({ verifyFirstReportPage: true }, '', REPORT_PATH)
    }
    if (isThreatIntelPath() && !window.history.state?.verifyFirstThreatIntelPage) {
      window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
      window.history.pushState({ verifyFirstThreatIntelPage: true }, '', THREAT_INTEL_PATH)
    }

    function syncRoute() {
      setShowReportForm(isReportPath())
      setShowThreatIntel(isThreatIntelPath())
    }

    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  function update(field, value) {
    setSelectedSample('')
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
    setSelectedSample('')
    setResult(null)
    setError('')
  }

  function openReportForm() {
    if (!isReportPath()) {
      window.history.pushState({ verifyFirstReportPage: true }, '', REPORT_PATH)
    }
    setShowReportForm(true)
    setShowThreatIntel(false)
  }

  function openThreatIntel(event) {
    event?.preventDefault()
    if (!isThreatIntelPath()) {
      window.history.pushState({ verifyFirstThreatIntelPage: true }, '', THREAT_INTEL_PATH)
    }
    setShowReportForm(false)
    setShowThreatIntel(true)
    setMobileNav(false)
  }

  function returnToScanner() {
    if (window.history.state?.verifyFirstReportPage || window.history.state?.verifyFirstThreatIntelPage) {
      window.history.back()
      return
    }

    window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
    setShowReportForm(false)
    setShowThreatIntel(false)
  }

  function applySample(sample) {
    setSelectedSample(sample.id)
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
    setSelectedSample('')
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

  if (showReportForm) {
    return <ReportScamPage onClose={returnToScanner} />
  }

  if (showThreatIntel) {
    return <ThreatIntelPage onHome={returnToScanner} />
  }

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[#1F2937]">
      <div className="live-bg-waves" aria-hidden="true">
        <svg className="live-wave live-wave-teal" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-120,220 C240,40 520,420 860,210 C1120,48 1320,230 1560,120 L1560,520 C1260,650 1080,430 820,610 C470,850 220,470 -120,650 Z" />
        </svg>
        <svg className="live-wave live-wave-blue" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <path d="M-160,520 C140,300 430,680 760,470 C1040,290 1260,520 1600,300 L1600,760 C1280,920 1040,650 730,820 C400,1000 130,670 -160,840 Z" />
        </svg>
      </div>
      <div className="min-h-[52px] bg-[#101D3A] px-3 py-2 text-white sm:px-6">
        <div className="mx-auto grid w-full max-w-[1160px] grid-cols-2 gap-2 sm:flex sm:h-full sm:items-center sm:justify-end">
          <a href="tel:112" onClick={() => showDialToast('112')} className="flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-red-600 px-2 py-2 text-center text-xs font-bold text-white shadow-sm transition hover:bg-red-700 sm:h-9 sm:gap-2 sm:px-4 sm:py-0 sm:text-sm">
            <PhoneCall className="h-4 w-4" /> Emergency: 112
          </a>
          <a href="tel:1930" onClick={() => showDialToast('1930')} className="col-span-2 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#A9D7C8] bg-[#D9EFE6] px-3 py-2 text-center text-xs font-bold text-[#176B58] shadow-sm transition-colors duration-200 hover:bg-[#BFE3D4] sm:col-span-1 sm:h-9 sm:w-[250px] sm:px-4 sm:py-0 sm:text-sm">
            <PhoneCall className="h-4 w-4 text-[#176B58]" /> Cyber Crime Helpline: 1930
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="col-span-2 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#2457D6] px-3 py-2 text-center text-xs font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#1D46B8] sm:col-span-1 sm:h-9 sm:w-[250px] sm:px-4 sm:py-0 sm:text-sm">
            Report at cybercrime.gov.in <ExternalLink className="h-4 w-4 text-white" />
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <svg className="h-11 w-11 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="VerifyFirst security logo">
              <defs>
                <linearGradient id="shieldBorder" x1="10" y1="7" x2="54" y2="58" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#A7DCD1" />
                  <stop offset="0.48" stopColor="#2457D6" />
                  <stop offset="1" stopColor="#087F70" />
                </linearGradient>
                <radialGradient id="shieldFill" cx="0" cy="0" r="1" gradientTransform="translate(32 31) rotate(90) scale(25)">
                  <stop stopColor="#2457D6" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#101D3A" stopOpacity="0.98" />
                </radialGradient>
              </defs>
              <path d="M32 5L53 13V29C53 43 44.5 52.5 32 59C19.5 52.5 11 43 11 29V13L32 5Z" fill="url(#shieldFill)" stroke="url(#shieldBorder)" strokeWidth="2.2" />
              <path d="M32 10L48.5 16.5V29C48.5 39.5 42.5 47.2 32 53C21.5 47.2 15.5 39.5 15.5 29V16.5L32 10Z" stroke="#A7DCD1" strokeOpacity="0.75" strokeWidth="1" />
              <circle cx="32" cy="31" r="14" fill="#153A70" stroke="#A7DCD1" strokeWidth="1.8" />
              <path d="M32 14V20M32 42V49M15 31H21M43 31H49" stroke="#A7DCD1" strokeOpacity="0.8" strokeWidth="1.2" />
              <path d="M24.5 31.5L30.5 37.5L43.5 21.5" stroke="#A7DCD1" strokeWidth="5.5" strokeLinecap="square" strokeLinejoin="round" />
              <path d="M41 41L53 53" stroke="#4FC0A6" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="52.5" cy="52.5" r="3.5" stroke="#A7DCD1" strokeWidth="2" />
              <path d="M23 22H21V25M41 20H43V23M23 42H21V39M41 44H43V41" stroke="#4FC0A6" strokeWidth="1.2" />
            </svg>
            <div>
              <div className="text-base font-bold tracking-tight text-[#101D3A]">Verify<span className="text-[#2457D6]">First</span></div>
              <div className="text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500">AI Risk Intelligence</div>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-xs font-medium text-[#101D3A] md:flex" aria-label="Main navigation">
            <a href="#analyzer" className="text-[#2457D6] hover:text-blue-700">Analyzer</a>
            <a href={THREAT_INTEL_PATH} onClick={openThreatIntel} className="hover:text-blue-700">Threat Intel</a>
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
              <a href="#analyzer" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-3 text-center text-xs font-semibold text-[#2457D6] hover:bg-slate-100">Analyzer</a>
              <a href={THREAT_INTEL_PATH} onClick={openThreatIntel} className="rounded-lg px-2 py-3 text-center text-xs font-semibold text-[#101D3A] hover:bg-slate-100">Threat Intel</a>
              <a href="#about" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-3 text-center text-xs font-semibold text-[#101D3A] hover:bg-slate-100">About</a>
            </nav>
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
              <Smartphone className="h-4 w-4 shrink-0 text-slate-500" />
              <input value={phone} onChange={(e) => savePhone(e.target.value)} placeholder="Alert SMS number" aria-label="Alert SMS number" className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-700 placeholder:text-slate-400" />
            </label>
          </div>
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 text-xs font-medium text-slate-600 md:flex">
            <a href="#analyzer" className="text-[#1D4ED8] transition hover:text-blue-700">Analyzer</a>
            <a href="#threat-intel" className="transition hover:text-[#1D4ED8]">Threat Intel</a>
            <a href="#how-to-report" className="transition hover:text-[#1D4ED8]">How to Report</a>
          </nav>
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={mobileNav}
            onClick={() => setMobileNav(!mobileNav)}
            className="rounded-lg p-2 text-slate-600 md:hidden"
          >
            <Menu />
          </button>
        </div>
        {mobileNav && (
          <nav aria-label="Mobile navigation" className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
            <div className="mx-auto flex max-w-[1160px] flex-col gap-1 text-sm font-semibold text-slate-700">
              <a href="#analyzer" onClick={() => setMobileNav(false)} className="rounded-lg px-3 py-3 hover:bg-blue-50 hover:text-[#1D4ED8]">Analyzer</a>
              <a href="#threat-intel" onClick={() => setMobileNav(false)} className="rounded-lg px-3 py-3 hover:bg-blue-50 hover:text-[#1D4ED8]">Threat Intel</a>
              <a href="#how-to-report" onClick={() => setMobileNav(false)} className="rounded-lg px-3 py-3 hover:bg-blue-50 hover:text-[#1D4ED8]">How to Report</a>
            </div>
          </nav>
        )}
      </header>

      <main id="analyzer" className="mx-auto max-w-[1160px] scroll-mt-24 px-4 py-8 lg:px-6">
        <div className="mb-8 rounded-[18px] px-5 py-8 shadow-sm md:px-12 md:py-11" style={{ background: 'linear-gradient(90deg, #101D3A 0%, #087F70 100%)' }}>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[.2em] text-[#D1FAE5]">
            ✦ MULTI-CHANNEL THREAT ANALYSIS
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl" style={{ letterSpacing: '-0.02em' }}>Verify Before You Trust.</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-200 md:text-lg">Instant AI scam detection for links, messages, and job offers.</p>
        </div>

        <div className="verifyfirst-main-grid main-analysis-grid" style={{ gap: '24px', maxWidth: '1160px', margin: '0 auto' }}>
          <section className="h-auto overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)] transition-colors duration-200" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)', borderColor: activeMode.border }}>
        <div id="analyzer" className="verifyfirst-main-grid main-analysis-grid scroll-mt-28" style={{ gap: '24px', maxWidth: '1160px', margin: '0 auto' }}>
          <section className="h-auto overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-card)]" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
            <div className="channel-tabs border-b border-[var(--border-subtle)]">
              {modes.map((item) => {
                const Icon = item.icon
                const active = mode === item.id
                return (
                  <button key={item.id} onClick={() => switchMode(item.id)}
                    className={`flex min-w-0 items-center justify-center gap-2 rounded-[10px] border transition duration-200 hover:shadow-md ${item.id === 'otp' ? '' : 'shadow-sm'}`}
                    style={
                      active
                        ? { backgroundColor: item.active, borderColor: item.active, color: item.id === 'otp' ? item.accent : '#FFFFFF', boxShadow: item.id === 'otp' ? undefined : '0 3px 8px rgba(16, 29, 58, 0.16)', fontSize: '12.5px', padding: '8px 10px', lineHeight: '1.2', textAlign: 'center' }
                        : { backgroundColor: item.tabColor, borderColor: item.border, color: item.textColor || item.accent, fontSize: '12.5px', padding: '8px 10px', lineHeight: '1.2', textAlign: 'center' }
                    }
                  >
                    <Icon className="h-4 w-4" /> {item.label}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-w-0 items-center justify-center gap-2 rounded-[10px] border border-[#D5DEEB] bg-white text-[#2457D6] transition hover:bg-[#F4F7FC]"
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
                {(() => { const Icon = activeMode.icon; return <Icon className="h-5 w-5" style={{ color: activeMode.textColor || activeMode.accent }} /> })()}
                <h2 className="text-lg font-semibold" style={{ color: activeMode.textColor || activeMode.accent }}>{activeMode.label} Analyzer</h2>
              </div>
              <div className="-mt-2 mb-5 h-1 w-12 rounded-full" style={{ backgroundColor: activeMode.accent }} />

              <div className="mb-3 flex justify-end">
                <select
                  id="demo-example"
                  aria-label="Try a sample"
                  value={selectedSample}
                  onChange={(event) => {
                    const sample = availableSamples.find((item) => item.id === event.target.value)
                    if (sample) applySample(sample)
                    else setSelectedSample('')
                  }}
                  className="category-input ml-auto w-56 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm"
                  style={{ '--category-accent': activeMode.accent, '--category-focus-ring': activeMode.focusRing || 'rgba(36, 87, 214, 0.15)' }}
                >
                  <option value="">Try a sample...</option>
                  {availableSamples.map((sample) => (
                    <option key={sample.id} value={sample.id}>{sample.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {mode === 'url' && (
                  <div>
                    <label htmlFor="suspicious-url" className="mb-2 block text-base font-bold uppercase tracking-wider text-[#101D3A]">Suspicious URL or domain</label>
                    <div className="relative" style={{ '--category-accent': activeMode.accent, '--category-focus-ring': activeMode.focusRing }}>
                      <input
                        id="suspicious-url"
                        value={form.url}
                        onChange={(event) => {
                          update('url', event.target.value)
                          setPasteFeedback(null)
                        }}
                        placeholder={activeMode.placeholder}
                        className="category-input w-full rounded-xl border border-slate-300 bg-white px-4 py-4 pr-14 text-lg text-[#1F2937] placeholder:text-slate-500 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={pasteUrl}
                        aria-label="Paste URL from clipboard"
                        title="Paste from clipboard"
                        className="category-action-button absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2"
                        style={{ color: activeMode.textColor || activeMode.accent }}
                      >
                        <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {pasteFeedback && (
                      <p
                        role={pasteFeedback.type === 'error' ? 'alert' : 'status'}
                        className={`mt-1.5 text-xs ${pasteFeedback.type === 'error' ? 'text-red-600' : 'text-[#2457D6]'}`}
                      >
                        {pasteFeedback.message}
                      </p>
                    )}
                  </div>
                )}
                {mode === 'email' && (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Sender address" value={form.sender} onChange={(v) => update('sender', v)} placeholder="security@example.com" accent={activeMode.accent} focusRing={activeMode.focusRing} />
                      <Field label="Subject" value={form.subject} onChange={(v) => update('subject', v)} placeholder="Account notice" accent={activeMode.accent} focusRing={activeMode.focusRing} />
                    </div>
                    <Field label="Email body" value={form.body} onChange={(v) => update('body', v)} placeholder={activeMode.placeholder} multiline accent={activeMode.accent} focusRing={activeMode.focusRing} />
                  </>
                )}
                {dialToast && (
                  <div className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-xl border border-slate-700 bg-[#101D3A] px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl">
                    {dialToast}
                  </div>
                )}
                {(mode === 'whatsapp' || mode === 'job' || mode === 'otp') && (
                  mode === 'job'
                    ? <>
                        <Field label="Recruiter sender / email" value={form.sender} onChange={(v) => update('sender', v)} placeholder="recruiter@company-domain.com" accent={activeMode.accent} focusRing={activeMode.focusRing} />
                        <Field label="Message or offer" value={form.body} onChange={(v) => update('body', v)} placeholder={activeMode.placeholder} multiline accent={activeMode.accent} focusRing={activeMode.focusRing} />
                      </>
                    : <Field label={mode === 'otp' ? 'Incoming SMS' : 'Message or invite'} value={form.body} onChange={(v) => update('body', v)} placeholder={activeMode.placeholder} multiline accent={activeMode.accent} focusRing={activeMode.focusRing || 'rgba(36, 87, 214, 0.15)'} />
                )}
              </div>

              {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C]">{error}</div>}

              <button onClick={analyze} disabled={loading}
                className="category-primary mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl text-base font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing signals…</> : <>Analyze Risk <ArrowRight className="h-4 w-4" /></>}
              </button>
              <p id="about" className="mt-3 flex scroll-mt-24 items-center justify-center gap-1.5 text-center text-xs leading-5 text-slate-500">
                <LockKeyhole className="h-3.5 w-3.5 text-[var(--teal-accent)]" />
                Your Privacy Matters: Submitted content is processed to assess scam risk and may be sent to our AI analysis provider. Avoid including sensitive personal information.
              </p>
            </div>
          </section>

          <aside id="threat-intel" className="scroll-mt-24" style={{ alignSelf: 'start' }}>
            <div className="rounded-[16px] border border-[#F0E4BD] p-5 shadow-sm" style={{ background: '#FFF9E8' }}>
              <h3 className="flex items-center gap-2 text-lg font-semibold text-[#101D3A]">
                <ShieldAlert className="h-5 w-5 shrink-0 text-[#A86B12]" />
                Help Us Detect More Scams
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#1F2937]">
                Encountered a suspicious link, message or fraudulent opportunity? Share your experience and help us improve scam detection.
              </p>
              <button
                type="button"
                onClick={openReportForm}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2457D6] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D46B8]"
              >
                Report a Scam <ArrowRight className="h-4 w-4" />
              </button>
              <div className="my-4 border-t border-[#E8DDB8]" />
              <h4 className="text-sm font-semibold text-[#101D3A]">Why report a scam?</h4>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-slate-700">
                <li className="flex items-start gap-2">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#087F70]" />
                  <span>Help protect other users.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3568C8]" />
                  <span>Raise awareness about new scam tactics.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#27866F]" />
                  <span>Contribute to safer online experiences.</span>
                </li>
              </ul>
              <p className="mt-4 flex items-start gap-2 border-t border-[#E8DDB8] pt-3 text-xs leading-5 text-slate-600">
                <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#087F70]" />
                <span>Never share passwords, OTPs or financial credentials.</span>
              </p>
            </div>
          </aside>
        </div>

        <section id="threat-intel" className="mt-10 scroll-mt-28">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#2563EB]">Threat intelligence</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1F3A] md:text-3xl">Threat Intel</h2>
          </div>

          <div className="rounded-[16px] border border-[var(--border-subtle)] bg-white p-5 md:p-6" style={{ boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.06)' }}>
            <h3 className="text-lg font-semibold text-[#0B1F3A]">Common Scams Right Now</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Fake KYC / Electricity Bill SMS',
                  description: 'A message claims an account or essential service will stop unless you act immediately.',
                  flags: ['Urgent deadline or threat', 'Payment or KYC link', 'Unknown sender domain'],
                },
                {
                  title: 'Fake Job & Internship Fee Scams',
                  description: 'A promised role asks for a registration, training, or refundable fee before you start.',
                  flags: ['Fee before an interview', 'Personal Gmail or WhatsApp contact', 'Guaranteed pay or easy work'],
                },
                {
                  title: 'WhatsApp / OTP Impersonation',
                  description: 'Someone impersonates a bank, contact, or support agent and pressures you to share a code.',
                  flags: ['Asks for OTP or UPI PIN', 'Claims to be from a bank', 'Pressure to act in secrecy'],
                },
                {
                  title: 'Fake QR / Refund Lures',
                  description: 'A QR code or refund claim tricks you into entering a payment PIN or scanning a link.',
                  flags: ['Scan to receive a refund', 'QR opens an unfamiliar page', 'UPI PIN requested'],
                },
              ].map((scam) => (
                <article key={scam.title} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <h4 className="text-sm font-bold leading-5 text-[#0B1F3A]">{scam.title}</h4>
                  <p className="mt-2 text-sm leading-5 text-slate-600">{scam.description}</p>
                  <ul className="mt-3 space-y-1.5">
                    {scam.flags.map((flag) => (
                      <li key={flag} className="flex gap-2 text-xs font-medium leading-4 text-slate-700">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626]" />
                        {flag}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-[#0B1F3A]">Red Flags We Check</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">The risk percentage is calculated when the app finds matches across these plain-language rule categories:</p>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                {[
                  ['Suspicious urgency words', 'Looks for phrases such as “urgent”, “account blocked”, “pay now”, and “KYC expired”.'],
                  ['Weird or shortened URLs', 'Checks shortened links and lookalike domains that mimic familiar brands or banking sites.'],
                  ['Sensitive requests', 'Flags requests for OTPs, UPI PINs, passwords, or registration fees.'],
                ].map(([title, description]) => (
                  <div key={title} className="rounded-xl border border-blue-100 bg-[#EFF6FF] p-4">
                    <h4 className="text-sm font-bold text-[#0B1F3A]">{title}</h4>
                    <p className="mt-1.5 text-sm leading-5 text-slate-600">{description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Where Data Comes From</p>
                <p className="mt-1 text-sm leading-5 text-slate-600">Demo status: Currently runs on local text and link rules; external threat intelligence feeds are planned for a future update.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="how-to-report" className="mt-10 scroll-mt-28">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#2563EB]">Take action safely</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0B1F3A] md:text-3xl">How to Report a Scam</h2>
          </div>
          <div className="grid gap-3">
            {[
              {
                title: 'Lost Money? Call 1930 & File on cybercrime.gov.in',
                content: (
                  <>
                    <ol className="space-y-3 text-sm leading-6 text-slate-700">
                      <li><span className="mr-2 font-bold text-[#1D4ED8]">Step 1:</span>Call 1930 immediately (24x7 helpline) to report the transaction so banks/wallets can try to hold the funds.</li>
                      <li><span className="mr-2 font-bold text-[#1D4ED8]">Step 2:</span>Keep your transaction details, UPI ID/account number, and screenshots ready. Do NOT share your OTP, PIN, or password with anyone.</li>
                      <li><span className="mr-2 font-bold text-[#1D4ED8]">Step 3:</span>Save the SMS acknowledgement number and complete the full written complaint on <a className="font-semibold text-[#2563EB] underline" href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a> within 24 hours.</li>
                    </ol>
                    <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                      Open cybercrime.gov.in <ExternalLink className="h-4 w-4" />
                    </a>
                  </>
                ),
              },
              {
                title: 'Received a Suspicious Call, SMS, or WhatsApp? (No Money Lost)',
                content: (
                  <>
                    <ol className="space-y-3 text-sm leading-6 text-slate-700">
                      <li><span className="mr-2 font-bold text-[#1D4ED8]">Step 1:</span>Open the official Sanchar Saathi Chakshu portal at <a className="font-semibold text-[#2563EB] underline" href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer">sancharsaathi.gov.in/sfc</a>.</li>
                      <li><span className="mr-2 font-bold text-[#1D4ED8]">Step 2:</span>Choose the communication type (Call, SMS, or WhatsApp) and pick the fraud category (e.g., Fake KYC, Job/Loan offer, Impersonation).</li>
                      <li><span className="mr-2 font-bold text-[#1D4ED8]">Step 3:</span>Enter the sender number/header, date &amp; time (within the last 30 days), upload a screenshot if you have one, and verify via OTP to submit.</li>
                    </ol>
                    <a href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                      Open Sanchar Saathi Chakshu <ExternalLink className="h-4 w-4" />
                    </a>
                  </>
                ),
              },
              {
                title: 'Quick Safety Checklist Before You Close the Page',
                content: (
                  <ul className="space-y-3 text-sm leading-6 text-slate-700">
                    <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0D9488]" />Never share an OTP, UPI PIN, or banking password.</li>
                    <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0D9488]" />Block the sender/number and take a screenshot before deleting anything.</li>
                    <li className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0D9488]" />If a card or bank account is still being used, call your bank first to freeze it, then call 1930.</li>
                  </ul>
                ),
              },
            ].map((tutorial, index) => {
              const isOpen = openTutorial === index
              return (
                <article key={tutorial.title} className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-white">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`tutorial-panel-${index}`}
                    onClick={() => setOpenTutorial(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-[#0B1F3A] transition hover:bg-slate-50"
                  >
                    <span>{tutorial.title}</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-[#2563EB] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <div
                    id={`tutorial-panel-${index}`}
                    className={`tutorial-panel ${isOpen ? 'tutorial-panel-open' : ''}`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-slate-100 px-5 py-4">{tutorial.content}</div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

      </main>
      {result && <ResultCard result={result} mode={mode} sourceText={sourceText} modal onClose={() => setResult(null)} />}
      {smsToast && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100%-40px)] rounded-2xl border border-blue-200 bg-white p-4 shadow-2xl sm:w-[380px]">
          <div className="flex items-start gap-3"><Smartphone className="mt-1 h-5 w-5 text-[#2457D6]" /><div><div className="text-xs font-bold text-[#2457D6]">VerifyFirst · Live SMS Preview</div><p className="mt-2 text-sm leading-5 text-[#1F2937]">{smsToast.message}</p><div className="mt-2 text-[10px] text-slate-500">Sent to {smsToast.phone}</div></div><button onClick={() => setSmsToast(null)} className="ml-auto text-slate-400">×</button></div>
        </div>
      )}
    </div>
  )
}
