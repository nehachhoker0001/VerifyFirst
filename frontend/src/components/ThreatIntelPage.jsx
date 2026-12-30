import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Banknote, BriefcaseBusiness, CheckCircle2,
  CircleAlert, Gift, Globe2, KeyRound, Link2, Shield, ShieldAlert,
  TrendingUp, Wallet, Zap,
} from 'lucide-react'
import PrimaryNavigation from './PrimaryNavigation'

const threats = [
  {
    name: 'Fake Job & Internship Offers',
    category: 'Jobs & Internships',
    risk: 'High',
    icon: BriefcaseBusiness,
    summary: 'A too-good-to-be-true role asks you to pay before any real interview or offer.',
    sampleId: 'job-fee-internship',
    sender: 'Recruiter • WhatsApp',
    bait: 'Congratulations! You are selected. Pay a ₹500 registration fee today to reserve your place.',
    highlights: ['₹500 registration fee', 'selected'],
    hooks: ['Promising selection without an interview', 'Creating urgency around a small registration fee', 'Moving the conversation into WhatsApp'],
    flags: ['Upfront fee', 'Unrealistic pay', 'Personal messaging channel'],
  },
  {
    name: 'Fake KYC and Bank Alerts',
    category: 'Banking & Bills',
    risk: 'Critical',
    icon: Banknote,
    summary: 'A bank alert creates panic and pushes you to share a code or open a fake link.',
    sampleId: 'otp-share-code',
    sender: 'Unknown Sender • SMS',
    bait: 'URGENT: Your account will be blocked. Share the OTP to complete KYC now.',
    highlights: ['URGENT', 'blocked', 'Share the OTP'],
    hooks: ['Imitating an official bank or KYC notice', 'Threatening immediate account loss', 'Requesting a one-time verification code'],
    flags: ['Account-block threat', 'OTP request', 'Link outside official app'],
  },
  {
    name: 'Electricity Bill Scams',
    category: 'Banking & Bills',
    risk: 'High',
    icon: Zap,
    summary: 'A disconnection threat directs you to a QR or payment link outside official channels.',
    sampleId: 'url-lookalike-login',
    sender: 'Utility Alert • SMS',
    bait: 'Power cut in 30 minutes. Pay your overdue bill by scanning this QR immediately.',
    highlights: ['Power cut', '30 minutes', 'scanning this QR'],
    hooks: ['Threatening an essential service disruption', 'Using a very short payment deadline', 'Routing payment through an unusual QR'],
    flags: ['Disconnection threat', 'Short deadline', 'Unknown QR or URL'],
  },
  {
    name: 'Phishing Websites',
    category: 'Web & Phishing',
    risk: 'Critical',
    icon: Globe2,
    summary: 'A fake sign-in page copies a familiar brand to collect credentials or payment details.',
    sampleId: 'url-lookalike-login',
    sender: 'Security Notice • SMS',
    bait: 'Security notice: verify your account in 10 minutes at northstarbank-verify.example.',
    highlights: ['verify your account', '10 minutes', 'northstarbank-verify.example'],
    hooks: ['Copying familiar account and security language', 'Shortening the time for careful review', 'Sending a misspelled or look-alike domain'],
    flags: ['Look-alike domain', 'Verification lure', 'Unexpected link'],
  },
  {
    name: 'WhatsApp Giveaway Scams',
    category: 'Messaging & Investment',
    risk: 'High',
    icon: Gift,
    summary: 'An unexpected prize requires a fee, code, or forwarded message to claim it.',
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Unknown Sender • WhatsApp',
    bait: 'You won the lucky draw! Share this message and pay a small claim fee before midnight.',
    highlights: ['You won', 'pay a small claim fee', 'before midnight'],
    hooks: ['Inventing an unexpected prize', 'Asking for a fee before release', 'Pressuring the user to forward the message'],
    flags: ['Unrequested prize', 'Claim fee', 'Forwarding pressure'],
  },
  {
    name: 'Fake Investment Opportunities',
    category: 'Messaging & Investment',
    risk: 'Critical',
    icon: TrendingUp,
    summary: 'A private group promises guaranteed profits and pressures you to transfer money quickly.',
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Investment Group • WhatsApp',
    bait: 'Guaranteed 25% weekly returns. Deposit today before the 12 private spots are gone.',
    highlights: ['Guaranteed', '25% weekly', 'Deposit today'],
    hooks: ['Promising profits that cannot be guaranteed', 'Fabricating scarcity with limited spots', 'Pressing for a fast transfer'],
    flags: ['Guaranteed return', 'Urgent deposit', 'Private payment channel'],
  },
]

const scannerSignals = [
  { title: 'Suspicious urgency language', detail: 'Looks for “act now,” “final notice,” and account-block warnings.', icon: CircleAlert },
  { title: 'Look-alike or shortened URLs', detail: 'Checks shorteners, unusual domain text, and familiar-brand look-alikes.', icon: Link2 },
  { title: 'OTP, PIN, and password requests', detail: 'Flags messages that ask for credentials or verification codes.', icon: KeyRound },
  { title: 'Unexpected payment demands', detail: 'Identifies fees, deposits, prize claims, and investment pressure.', icon: Wallet },
  { title: 'Unverified recruiters', detail: 'Reviews public email domains, fee requests, and mismatched sender details.', icon: BriefcaseBusiness },
  { title: 'Suspicious website behaviour', detail: 'Evaluates submitted URL text only; it does not browse or verify a live site.', icon: Globe2 },
]

function HighlightedBait({ text, highlights }) {
  const pattern = new RegExp(`(${highlights.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return text.split(pattern).map((part, index) =>
    highlights.some((item) => item.toLowerCase() === part.toLowerCase())
      ? <mark key={`${part}-${index}`} className="rounded bg-rose-100 px-1.5 font-semibold text-rose-800">{part}</mark>
      : <span key={`${part}-${index}`}>{part}</span>
  )
}

function ThreatRadar() {
  return (
    <div className="relative flex min-h-[250px] items-center justify-center md:min-h-[330px]" aria-hidden="true">
      <svg viewBox="0 0 360 330" className="h-[250px] w-full max-w-[360px] md:h-[310px]">
        <defs>
          <radialGradient id="radarGlow">
            <stop stopColor="#0d746e" stopOpacity=".12" />
            <stop offset=".62" stopColor="#0d746e" stopOpacity=".04" />
            <stop offset="1" stopColor="#0d746e" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="radarRing" x1="80" y1="40" x2="280" y2="290">
            <stop stopColor="#0d746e" stopOpacity=".8" />
            <stop offset=".55" stopColor="#0f4c4c" stopOpacity=".55" />
            <stop offset="1" stopColor="#5eaaa2" stopOpacity=".65" />
          </linearGradient>
        </defs>
        <circle cx="180" cy="165" r="145" fill="url(#radarGlow)" />
        <circle cx="180" cy="165" r="118" fill="none" stroke="#0d746e" strokeOpacity=".12" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="180" cy="165" r="88" fill="none" stroke="url(#radarRing)" strokeOpacity=".55" strokeWidth="1.5" />
        <circle cx="180" cy="165" r="58" fill="#ffffff" fillOpacity=".72" stroke="#0d746e" strokeOpacity=".25" />
        <path d="M180 165L180 47A118 118 0 0 1 275 85Z" fill="#0d746e" fillOpacity=".06" stroke="#0d746e" strokeOpacity=".22" />
        <path d="M180 165L180 47" stroke="#0d746e" strokeOpacity=".65" strokeWidth="1.5">
          <animateTransform attributeName="transform" type="rotate" from="0 180 165" to="360 180 165" dur="8s" repeatCount="indefinite" />
        </path>
        <circle cx="180" cy="165" r="18" fill="#ffffff" fillOpacity=".9" stroke="#0d746e" strokeWidth="2" />
        <path d="M170 166l7 7 15-18" fill="none" stroke="#0d746e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {[
          [94,110],[262,95],[270,218],[96,240],[180,47],
        ].map(([cx, cy], index) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="8" fill="#ffffff" stroke="#0d746e" strokeOpacity=".24" />
            <circle cx={cx} cy={cy} r="3" fill="#0d746e" fillOpacity=".7">
              {index === 0 && <animate attributeName="opacity" values=".35;.9;.35" dur="3s" repeatCount="indefinite" />}
            </circle>
          </g>
        ))}
      </svg>
    </div>
  )
}

export default function ThreatIntelPage({ onHome, onNavigate, onTestSample }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const canvasRef = useRef(null)
  const selected = threats[selectedIndex]
  const SelectedIcon = selected.icon

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const context = canvas.getContext('2d')
    if (!context) return undefined

    const pointer = { x: -1000, y: -1000, active: false }
    let width = window.innerWidth
    let height = window.innerHeight
    let animationFrame = 0
    let nodes = []

    function createNode() {
      const angle = Math.random() * Math.PI * 2
      const speed = 0.25 + Math.random() * 0.2
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.7,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.006 + Math.random() * 0.008,
      }
    }

    function resize() {
      const previousWidth = width
      const previousHeight = height
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (!nodes.length) nodes = Array.from({ length: 65 }, createNode)
      else if (previousWidth && previousHeight) {
        nodes.forEach((node) => {
          node.x = (node.x / previousWidth) * width
          node.y = (node.y / previousHeight) * height
        })
      }
    }

    function handlePointerMove(event) {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
    }

    function handlePointerLeave() {
      pointer.active = false
    }

    function draw() {
      context.clearRect(0, 0, width, height)
      nodes.forEach((node) => {
        node.phase += node.phaseSpeed
        node.x += node.vx + Math.sin(node.phase) * 0.08
        node.y += node.vy + Math.cos(node.phase * 0.83) * 0.08
        if (node.x < -8) node.x = width + 8
        if (node.x > width + 8) node.x = -8
        if (node.y < -8) node.y = height + 8
        if (node.y > height + 8) node.y = -8
      })

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance < 145) {
            context.beginPath()
            context.moveTo(nodes[i].x, nodes[i].y)
            context.lineTo(nodes[j].x, nodes[j].y)
            context.strokeStyle = `rgba(15, 76, 76, ${0.20 * (1 - distance / 145)})`
            context.lineWidth = 0.75
            context.stroke()
          }
        }
        if (pointer.active) {
          const dx = nodes[i].x - pointer.x
          const dy = nodes[i].y - pointer.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance < 145) {
            context.beginPath()
            context.moveTo(nodes[i].x, nodes[i].y)
            context.lineTo(pointer.x, pointer.y)
            context.strokeStyle = `rgba(13, 116, 110, ${0.28 * (1 - distance / 145)})`
            context.lineWidth = 0.8
            context.stroke()
          }
        }
      }

      nodes.forEach((node) => {
        context.beginPath()
        context.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        context.fillStyle = 'rgba(13, 116, 110, 0.34)'
        context.fill()
      })
      animationFrame = window.requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handlePointerMove)
    document.documentElement.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent text-slate-800">
      <div
        className="pointer-events-none fixed inset-0 -z-20 bg-gradient-to-br from-[#eef7f6] via-[#e1f1ef] to-[#cfe7e4] bg-[radial-gradient(circle_at_top_right,rgba(13,116,110,0.12),transparent_55%)]"
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 h-full w-full -z-10" aria-hidden="true" />

      <header className="sticky top-0 z-30 border-b border-[#0d746e]/15 bg-[#eef7f6]/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-3 py-2 md:grid-cols-[1fr_auto_1fr]">
            <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-slate-900">
              Verify<span className="text-[#0d746e]">First</span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light-emerald-teal" />
            </nav>
            <button type="button" onClick={onHome} className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-[#0d746e]/15 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-white">
              <ArrowLeft className="h-4 w-4" /> Back to homepage
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light-emerald-teal" mobile />
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1160px] px-4 py-8 lg:px-6 lg:py-12">
        <section className="grid md:min-h-[390px] md:grid-cols-[1.08fr_.92fr]">
          <div className="relative z-10 flex flex-col justify-center py-8 md:px-8 md:py-10 lg:px-12">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#0d746e]">
              <Shield className="h-4 w-4" />
              Threat Intelligence &amp; Scam Patterns
            </p>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 lg:text-5xl" style={{ letterSpacing: '-0.035em' }}>
              Recognize the pattern.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Understand common scam signals and pause before trust becomes a costly decision.
            </p>
          </div>
          <div className="relative z-10 flex items-center justify-center">
            <ThreatRadar />
            <div className="absolute right-0 top-8 hidden gap-2 md:flex md:flex-col">
              {[
                ['6 Scam Archetypes', '#0d746e'],
                ['Signal Matrix Active', '#0f4c4c'],
                ['Educational Guide', '#5eaaa2'],
              ].map(([label, color]) => (
                <div key={label} className="flex items-center gap-2 rounded-full border border-[#0d746e]/20 bg-white/85 px-3 py-2 text-[10px] font-bold uppercase tracking-[.08em] text-slate-700 shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-5 border-b border-[#0d746e]/15 py-10 md:grid-cols-[.72fr_1.28fr] md:gap-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0d746e]">Advisory Notice</p>
            <div className="mt-3 flex items-center gap-3">
              <ShieldAlert className="h-8 w-8 text-[#0d746e]" />
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Pattern Reference</h2>
            </div>
          </div>
          <div className="border-l-2 border-[#0d746e] pl-5 md:pl-8">
            <p className="max-w-3xl text-lg leading-8 text-slate-600">
              These patterns highlight common social-engineering tactics so you can pause, verify through official channels, and act with confidence.
            </p>
          </div>
        </section>

        <section className="mt-12 rounded-3xl border border-[#0d746e]/15 bg-white/60 p-6 shadow-[0_20px_50px_rgba(15,76,76,0.06)] backdrop-blur-md lg:p-10">
          <div className="mb-7 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0d746e]">Active Threat Patterns</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Common Scams Right Now</h2>
            </div>
            <p className="text-sm text-slate-600">Select a scam type to inspect its bait, hooks, and instant warning signals.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <nav className="lg:col-span-4" aria-label="Scam types">
              {threats.map((threat, index) => {
                const Icon = threat.icon
                const active = selectedIndex === index
                return (
                  <button
                    key={threat.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedIndex(index)}
                    className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-4 text-left transition ${
                      active
                        ? 'border border-[#0d746e]/25 bg-white shadow-md'
                        : 'border border-transparent hover:bg-white/50'
                    }`}
                  >
                    {active && <span className="absolute right-3 top-3 h-0.5 w-6 bg-[#0d746e]" />}
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0d746e]/15 bg-[#0d746e]/10 text-[#0d746e]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-5 text-slate-900">{threat.name}</span>
                      <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${threat.risk === 'Critical' ? 'bg-red-50 text-red-700' : 'bg-[#0d746e]/10 text-[#0f4c4c]'}`}>
                        {threat.risk}
                      </span>
                    </span>
                  </button>
                )
              })}
            </nav>

            <article className="rounded-2xl border border-[#0d746e]/15 bg-white/95 p-7 lg:col-span-8">
              <div className="flex items-start gap-4 border-b border-[#0d746e]/15 pb-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f4c4c] to-[#0d746e] text-white shadow-sm">
                  <SelectedIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.15em] text-[#0d746e]">{selected.category}</p>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{selected.name}</h3>
                  <p className="mt-2 text-sm leading-5 text-slate-600">{selected.summary}</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#0d746e]/15 bg-[#f4f9f8] p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">Sample bait • {selected.sender}</p>
                <blockquote className="border-l-2 border-[#0d746e] pl-4 text-sm italic leading-6 text-slate-700">
                  “<HighlightedBait text={selected.bait} highlights={selected.highlights} />”
                </blockquote>
              </div>

              <div className="mt-7 grid gap-7 md:grid-cols-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">How They Hook You</h4>
                  <ul className="mt-3 space-y-2.5">
                    {selected.hooks.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-600">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d746e]" />{item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Instant Red Flags</h4>
                  <ul className="mt-3 space-y-2.5">
                    {selected.flags.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-600">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />{item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button type="button" onClick={() => onTestSample?.(selected.sampleId)} className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f4c4c] to-[#0d746e] py-3 text-sm font-semibold text-white shadow-sm transition hover:from-[#0b3b3b] hover:to-[#0a5e59]">
                Test Sample in Analyzer <ArrowRight className="h-4 w-4" />
              </button>
            </article>
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#0d746e]/15 bg-white/75 p-8 lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0d746e]">Detection Signals</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Red Flags We Check</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              VerifyFirst compares submitted text and URL patterns against configured scam signals.
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              A match is a reason to pause and verify, not a definitive scam verdict.
            </p>
            <div className="mt-6 flex items-start gap-3 border-t border-[#0d746e]/15 pt-5 text-sm font-semibold text-slate-700">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#0d746e]" />
              Independent verification remains the safest final step.
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {scannerSignals.map(({ title, detail, icon: Icon }) => (
              <article key={title} className="flex items-center gap-4 rounded-xl border border-[#0d746e]/15 bg-white/85 p-4 transition hover:bg-white">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0d746e]/15 bg-[#0d746e]/10 text-[#0d746e]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 pb-4">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0d746e]">Stay Protected</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">How To Respond</h2>
          </div>
          <div className="relative mt-9 grid gap-6 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-gradient-to-r from-[#0d746e] via-[#0d746e] to-[#0d746e]/30 md:block" />
            {[
              ['01', 'Pause & Inspect', 'Stop, read the message carefully, and identify pressure, payment, or secrecy cues.'],
              ['02', 'Verify via Official Channels', 'Open a known website or call a verified number instead of using the message link.'],
              ['03', 'Report & Block', 'Save screenshots, report the incident, block the sender, and call 1930 if money moved.'],
            ].map(([number, title, detail]) => (
              <article key={number} className="relative z-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#0d746e] bg-white text-sm font-bold text-[#0d746e] shadow-sm">
                  {number}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-600">{detail}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
