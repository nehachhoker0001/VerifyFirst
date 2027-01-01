import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2,
  ExternalLink, Globe2, Loader2, LockKeyhole, Mail, Menu, MessageCircle,
  ClipboardPaste, ImagePlus, Minus, PhoneCall, Plus, QrCode, Shield, ShieldAlert, Sparkles, Smartphone, Trash2, X,
} from 'lucide-react'
import ResultCard from './components/ResultCard'
import ReportScamPage from './components/ReportScamPage'
import ThreatIntelPage from './components/ThreatIntelPage'
import AboutPage from './components/AboutPage'
import FeedbackAdminPage from './components/FeedbackAdminPage'
import PrimaryNavigation from './components/PrimaryNavigation'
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
const ABOUT_PATH = '/about'
const FEEDBACK_ADMIN_URL = '/?admin=feedback'
const faqItems = [
  {
    question: 'What is VerifyFirst?',
    answer: 'VerifyFirst reviews links, messages, emails and offers for potential scam warning signs, then provides an indicative risk assessment.',
  },
  {
    question: 'How does URL scanning work?',
    answer: 'It checks the submitted URL text for configured warning patterns, such as shorteners, insecure transport and some look-alike domains. A low-risk result does not guarantee a site is safe.',
  },
  {
    question: 'Can VerifyFirst detect every scam?',
    answer: 'No. Scams change constantly, and automated checks can miss threats or flag legitimate content. Treat results as guidance and verify independently.',
  },
  {
    question: 'What can I scan?',
    answer: 'You can analyze URLs, emails, WhatsApp messages, job or internship offers, OTP/SMS messages, and QR codes or screenshots.',
  },
  {
    question: 'What happens to the content I submit?',
    answer: 'Submitted content is processed to assess scam risk and may be sent to the configured AI analysis provider. Avoid including sensitive personal information.',
  },
  {
    question: 'What should I do if something looks suspicious?',
    answer: 'Avoid clicking links, paying fees or sharing passwords and OTPs. Contact the organization through a trusted official channel and report suspected fraud to the appropriate authority.',
  },
]

function FAQSection({ id, mobile = false }) {
  const [isOpen, setIsOpen] = useState(false)
  const [openQuestion, setOpenQuestion] = useState(null)

  return (
    <div className={`faq-nav-root ${mobile ? 'faq-nav-root-mobile' : ''}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        onClick={() => setIsOpen((open) => !open)}
        className="faq-nav-trigger"
      >
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        {mobile ? 'Frequently Asked Questions' : 'FAQs'}
        <span className="ml-auto text-[10px] text-slate-400">{isOpen ? 'CLOSE' : 'HELP'}</span>
      </button>
      <section
        id={`${id}-panel`}
        className={`faq-nav-panel ${isOpen ? '' : 'faq-nav-panel-closed'}`}
        aria-label="Frequently Asked Questions"
        aria-hidden={!isOpen}
      >
        <h2 className="mb-3 text-sm font-bold tracking-wide text-white">Frequently Asked Questions</h2>
        <div className="space-y-2">
          {faqItems.map((item, index) => {
            const expanded = openQuestion === index
            const questionId = `${id}-question-${index}`
            const answerId = `${id}-answer-${index}`
            const ToggleIcon = expanded ? Minus : Plus
            return (
              <div key={item.question} className={`faq-accordion-item ${expanded ? 'faq-accordion-item-open' : ''}`}>
                <button
                  id={questionId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={answerId}
                  onClick={() => setOpenQuestion(expanded ? null : index)}
                  className="faq-accordion-question"
                >
                  <span>{item.question}</span>
                  <ToggleIcon className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                </button>
                <div
                  id={answerId}
                  role="region"
                  aria-labelledby={questionId}
                  aria-hidden={!expanded}
                  className={`faq-accordion-panel ${expanded ? 'faq-accordion-panel-open' : ''}`}
                >
                  <div className="faq-accordion-answer">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function isReportPath() {
  return window.location.pathname.replace(/\/+$/, '') === REPORT_PATH
}

function isThreatIntelPath() {
  return window.location.pathname.replace(/\/+$/, '') === THREAT_INTEL_PATH
}

function isAboutPath() {
  return window.location.pathname.replace(/\/+$/, '') === ABOUT_PATH
}

function isFeedbackAdminPath() {
  return window.location.pathname === '/'
    && new URLSearchParams(window.location.search).get('admin') === 'feedback'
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

const verificationErrorMessages = {
  network: 'Unable to connect. Please check your internet connection and try again.',
  unavailable: 'The verification service is temporarily unavailable.',
  timeout: 'The verification request timed out. Please try again.',
  rate_limit: 'Too many requests. Please wait before trying again.',
  invalid_response: "We couldn't process the verification response.",
  general: 'Verification could not be completed at this time.',
}

function createVerificationError(kind, status) {
  const error = new Error(kind)
  error.verificationFailure = kind
  error.status = status
  return error
}

function isAnalysisResponse(data, expectedMode) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  if (!Number.isFinite(data.riskScore) && !(data.riskScore === null && data.verificationStatus === 'partial')) return false
  if (typeof data.riskScore === 'number' && (data.riskScore < 0 || data.riskScore > 100)) return false
  if (typeof data.analysisReferenceId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.analysisReferenceId)) return false
  if (data.mode !== expectedMode || typeof data.verdict !== 'string' || typeof data.summary !== 'string') return false
  if (!['complete', 'partial'].includes(data.verificationStatus)) return false
  if (data.verificationStatus === 'partial' && typeof data.riskScore === 'number' && data.riskScore < 35) return false
  if (!Array.isArray(data.verificationChecks) || data.verificationChecks.length === 0) return false
  if (!data.verificationChecks.every((check) => (
    check
    && typeof check.name === 'string'
    && check.name.trim().length > 0
    && ['completed', 'unavailable'].includes(check.status)
    && (check.status === 'completed' || (typeof check.message === 'string' && check.message.length > 0))
  ))) return false
  const hasUnavailableCheck = data.verificationChecks.some((check) => check.status === 'unavailable')
  if ((data.verificationStatus === 'partial') !== hasUnavailableCheck) return false
  if (!Array.isArray(data.redFlags) || !data.redFlags.every((item) => typeof item === 'string')) return false
  if (!Array.isArray(data.recommendations) || !data.recommendations.every((item) => typeof item === 'string')) return false
  if (!Array.isArray(data.whatWeFound) || !data.whatWeFound.every((item) => typeof item === 'string')) return false
  if (!Array.isArray(data.patternAdvisory) || !data.patternAdvisory.every((item) => typeof item === 'string')) return false
  if (!(data.aiAssessment === null || typeof data.aiAssessment === 'string')) return false
  return data.analysisTier === null || typeof data.analysisTier === 'string'
}

function verificationFailureKind(error) {
  if (error?.verificationFailure) return error.verificationFailure
  if (error?.name === 'AbortError') return 'timeout'
  if (error instanceof TypeError) return 'network'
  return 'general'
}

export default function App() {
  const [mode, setMode] = useState('url')
  const [form, setForm] = useState(emptyForm)
  const [selectedSample, setSelectedSample] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dialToast, setDialToast] = useState(null)
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('VerifyFirst_history') || '[]'))
  const [mobileNav, setMobileNav] = useState(false)
  const [showReportForm, setShowReportForm] = useState(isReportPath)
  const [showThreatIntel, setShowThreatIntel] = useState(isThreatIntelPath)
  const [showAbout, setShowAbout] = useState(isAboutPath)
  const [showFeedbackAdmin, setShowFeedbackAdmin] = useState(isFeedbackAdminPath)
  const [pasteFeedback, setPasteFeedback] = useState(null)
  const [sourceText, setSourceText] = useState('')
  const [scanPreview, setScanPreview] = useState('')
  const [scanStatus, setScanStatus] = useState('')
  const [scanLoading, setScanLoading] = useState(false)
  const fileInputRef = useRef(null)
  const activeMode = useMemo(() => modes.find((m) => m.id === mode), [mode])
  const availableSamples = samples.filter((sample) => sample.mode === mode)
  const activeNavigationPage = showThreatIntel ? 'threat-intel' : showAbout ? 'about' : 'analyzer'

  useEffect(() => {
    if (isReportPath() && !window.history.state?.verifyFirstReportPage) {
      window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
      window.history.pushState({ verifyFirstReportPage: true }, '', REPORT_PATH)
    }
    if (isThreatIntelPath() && !window.history.state?.verifyFirstThreatIntelPage) {
      window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
      window.history.pushState({ verifyFirstThreatIntelPage: true }, '', THREAT_INTEL_PATH)
    }
    if (isAboutPath() && !window.history.state?.verifyFirstAboutPage) {
      window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
      window.history.pushState({ verifyFirstAboutPage: true }, '', ABOUT_PATH)
    }
    if (isFeedbackAdminPath() && !window.history.state?.verifyFirstFeedbackAdminPage) {
      window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
      window.history.pushState({ verifyFirstFeedbackAdminPage: true }, '', FEEDBACK_ADMIN_URL)
    }

    function syncRoute() {
      setShowReportForm(isReportPath())
      setShowThreatIntel(isThreatIntelPath())
      setShowAbout(isAboutPath())
      setShowFeedbackAdmin(isFeedbackAdminPath())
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
    setShowFeedbackAdmin(false)
  }

  function navigatePrimaryPage(page, event) {
    event?.preventDefault()
    const destinations = {
      analyzer: { path: '/', state: { verifyFirstScannerPage: true } },
      'threat-intel': { path: THREAT_INTEL_PATH, state: { verifyFirstThreatIntelPage: true } },
      about: { path: ABOUT_PATH, state: { verifyFirstAboutPage: true } },
    }
    const destination = destinations[page]
    const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'
    if (currentPath !== destination.path) {
      window.history.pushState(destination.state, '', destination.path)
    }
    setShowReportForm(false)
    setShowThreatIntel(page === 'threat-intel')
    setShowAbout(page === 'about')
    setShowFeedbackAdmin(false)
    setMobileNav(false)
    if (page === 'analyzer') {
      window.requestAnimationFrame(() => {
        document.getElementById('analyzer')?.scrollIntoView({ behavior: 'smooth' })
      })
    }
  }

  function returnToScanner() {
    if (
      window.history.state?.verifyFirstReportPage
      || window.history.state?.verifyFirstThreatIntelPage
      || window.history.state?.verifyFirstAboutPage
      || window.history.state?.verifyFirstFeedbackAdminPage
    ) {
      window.history.back()
      return
    }

    window.history.replaceState({ verifyFirstScannerPage: true }, '', '/')
    setShowReportForm(false)
    setShowThreatIntel(false)
    setShowAbout(false)
    setShowFeedbackAdmin(false)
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

  function testThreatSample(sampleId) {
    const sample = samples.find((item) => item.id === sampleId)
    if (sample) {
      setMode(sample.mode)
      applySample(sample)
    }
    navigatePrimaryPage('analyzer')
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
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 35000)
    let data
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      if (!response.ok) {
        if (response.status === 429) throw createVerificationError('rate_limit', response.status)
        if (response.status === 408) throw createVerificationError('timeout', response.status)
        if (response.status === 401 || response.status === 403 || response.status === 404 || response.status >= 500) {
          throw createVerificationError('unavailable', response.status)
        }
        throw createVerificationError('general', response.status)
      }
      try {
        data = await response.json()
      } catch (error) {
        if (error instanceof SyntaxError) throw createVerificationError('invalid_response')
        throw error
      }
      if (!isAnalysisResponse(data, mode)) throw createVerificationError('invalid_response')
    } catch (failure) {
      const kind = verificationFailureKind(failure)
      const message = verificationErrorMessages[kind] || verificationErrorMessages.general
      console.error('Verification request failed', { kind, status: failure?.status })
      setError(message)
      setResult({
        verificationStatus: 'unavailable',
        errorMessage: message,
        verificationChecks: [{ name: 'Verification service', status: 'unavailable', message }],
      })
      return
    } finally {
      window.clearTimeout(timeoutId)
      setLoading(false)
    }
    setResult(data)
    saveHistory(data, snippet)
  }

  if (showFeedbackAdmin) {
    return <FeedbackAdminPage onClose={returnToScanner} />
  }

  if (showReportForm) {
    return <ReportScamPage onClose={returnToScanner} />
  }

  if (showThreatIntel) {
    return (
      <ThreatIntelPage
        onHome={() => navigatePrimaryPage('analyzer')}
        onNavigate={navigatePrimaryPage}
        onTestSample={testThreatSample}
      />
    )
  }

  if (showAbout) {
    return <AboutPage onHome={() => navigatePrimaryPage('analyzer')} onNavigate={navigatePrimaryPage} />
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
        <div className="mx-auto grid w-full max-w-[1160px] grid-cols-3 gap-1.5 sm:flex sm:h-full sm:items-center sm:justify-end sm:gap-2">
          <a href="tel:112" onClick={() => showDialToast('112')} className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-0 rounded-2xl bg-red-600 px-1 py-1 text-center text-[10px] leading-[1.1] font-bold text-white shadow-sm transition hover:bg-red-700 sm:h-9 sm:min-h-0 sm:w-auto sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:py-0 sm:text-sm sm:leading-normal">
            <PhoneCall className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="min-w-0 break-words">Emergency: 112</span>
          </a>
          <a href="tel:1930" onClick={() => showDialToast('1930')} className="flex min-h-14 min-w-0 w-full flex-col items-center justify-center gap-0 rounded-2xl border border-[#A9D7C8] bg-[#D9EFE6] px-1 py-1 text-center text-[10px] leading-[1.1] font-bold text-[#176B58] shadow-sm transition-colors duration-200 hover:bg-[#BFE3D4] sm:h-9 sm:min-h-0 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:py-0 sm:text-sm sm:leading-normal sm:w-[250px]">
            <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[#176B58] sm:h-4 sm:w-4" />
            <span className="min-w-0 break-words">Cyber Crime Helpline: 1930</span>
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="flex min-h-14 min-w-0 w-full flex-col items-center justify-center gap-0 rounded-2xl bg-[#2457D6] px-1 py-1 text-center text-[10px] leading-[1.1] font-bold text-white shadow-sm transition-colors duration-200 hover:bg-[#1D46B8] sm:h-9 sm:min-h-0 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:py-0 sm:text-sm sm:leading-normal sm:w-[250px]">
            <span className="min-w-0 break-words">Report at cybercrime.gov.in</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-white sm:h-4 sm:w-4" />
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-[#1F2D40] bg-[#080F1D]">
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
              <div className="text-base font-bold tracking-tight text-white">Verify<span className="text-[#65E3D0]">First</span></div>
              <div className="text-[9px] font-semibold uppercase tracking-[.25em] text-slate-400">AI Risk Intelligence</div>
            </div>
          </div>
          <nav className="hidden items-center gap-5 md:flex" aria-label="Main navigation">
            <PrimaryNavigation activePage={activeNavigationPage} onNavigate={navigatePrimaryPage} />
            <FAQSection id="desktop-faq" />
          </nav>
          <button onClick={() => setMobileNav(!mobileNav)} aria-expanded={mobileNav} aria-controls="mobile-navigation" aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'} className="rounded-lg p-2 text-slate-300 transition hover:bg-[#142438] hover:text-white md:hidden">
            {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileNav && (
          <div id="mobile-navigation" className="border-t border-[#1F2D40] bg-[#080F1D] px-4 pb-4 md:hidden">
            <nav className="py-2" aria-label="Mobile navigation">
              <PrimaryNavigation activePage={activeNavigationPage} onNavigate={navigatePrimaryPage} mobile />
            </nav>
            <FAQSection id="mobile-faq" mobile />
          </div>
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

              {error && result?.verificationStatus !== 'unavailable' && (
                <div role="alert" className="mt-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#B91C1C] sm:flex-row sm:items-center sm:justify-between">
                  <span>{error}</span>
                  <button type="button" onClick={analyze} disabled={loading} className="shrink-0 font-bold underline underline-offset-2 disabled:opacity-60">Try Again</button>
                </div>
              )}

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

      </main>
      {result && <ResultCard result={result} mode={mode} sourceText={sourceText} modal onClose={() => setResult(null)} onRetry={analyze} />}
    </div>
  )
}
