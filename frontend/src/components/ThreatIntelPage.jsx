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
    tabLabel: 'Fake Jobs',
    category: 'Jobs & Internships',
    risk: 'High',
    filter: 'Job Scams',
    icon: BriefcaseBusiness,
    summary: 'A too-good-to-be-true role asks you to pay before any real interview or offer.',
    sampleId: 'job-fee-internship',
    sender: 'Recruiter • WhatsApp',
    bait: 'Congratulations! You are selected. Pay a ₹500 registration fee today to reserve your place.',
    highlights: ['₹500 registration fee', 'selected'],
    hooks: ['Promising selection without an interview', 'Creating urgency around a small registration fee', 'Moving the conversation into WhatsApp'],
    flags: ['Upfront fee', 'Unrealistic pay', 'Personal messaging channel'],
    safeSteps: ['Verify the recruiter through the company’s official careers page', 'Never pay to apply or confirm a job'],
    trapExplanations: {
      '₹500 registration fee': 'A real employer does not normally require an upfront fee to reserve or confirm a job.',
      selected: 'Instant selection without a credible interview is designed to create urgency and lower your guard.',
    },
  },
  {
    name: 'Fake KYC and Bank Alerts',
    tabLabel: 'KYC & Bank',
    category: 'UPI & Banking',
    risk: 'Critical',
    filter: 'UPI & Banking',
    icon: Banknote,
    sampleId: 'otp-share-code',
    sender: 'Unknown Sender • SMS',
    bait: 'URGENT: Your account will be blocked. Share the OTP to complete KYC now.',
    highlights: ['URGENT', 'blocked', 'Share the OTP'],
    hooks: ['Imitating an official bank or KYC notice', 'Threatening immediate account loss', 'Requesting a one-time verification code'],
    flags: ['Account-block threat', 'OTP request', 'Link outside official app'],
    safeSteps: ['Open the bank app directly or call the number printed on your card', 'Banks and support staff should never ask you to share an OTP'],
    trapExplanations: {
      URGENT: 'The countdown language pressures you to act before verifying the message.',
      blocked: 'A threat of account loss creates fear and discourages careful review.',
      'Share the OTP': 'Sharing an OTP can let another person authorize a transaction or account change.',
    },
  },
  {
    name: 'Electricity Bill Scams',
    tabLabel: 'Electricity Bill',
    category: 'UPI & Billing',
    risk: 'High',
    filter: 'UPI & Banking',
    icon: Zap,
    sampleId: 'url-lookalike-login',
    sender: 'Utility Alert • SMS',
    bait: 'Power cut in 30 minutes. Pay your overdue bill by scanning this QR immediately.',
    highlights: ['Power cut', '30 minutes', 'scanning this QR'],
    hooks: ['Threatening an essential service disruption', 'Using a very short payment deadline', 'Routing payment through an unusual QR'],
    flags: ['Disconnection threat', 'Short deadline', 'Unknown QR or URL'],
    safeSteps: ['Check the bill through the utility’s official app or website', 'Never scan an unsolicited QR code for a utility payment'],
    trapExplanations: {
      'Power cut': 'A disconnection threat creates fear and pushes you toward an immediate payment.',
      '30 minutes': 'A very short deadline reduces time for independent verification.',
      'scanning this QR': 'A QR code can open a payment request rather than a verified utility account.',
    },
  },
  {
    name: 'Phishing Websites',
    tabLabel: 'Phishing',
    category: 'Web & Phishing',
    risk: 'Critical',
    filter: 'QR Codes',
    icon: Globe2,
    sampleId: 'url-lookalike-login',
    sender: 'Security Notice • SMS',
    bait: 'Security notice: verify your account in 10 minutes at northstarbank-verify.example.',
    highlights: ['verify your account', '10 minutes', 'northstarbank-verify.example'],
    hooks: ['Copying familiar account and security language', 'Shortening the time for careful review', 'Sending a misspelled or look-alike domain'],
    flags: ['Look-alike domain', 'Verification lure', 'Unexpected link'],
    safeSteps: ['Type the official organisation address into your browser yourself', 'Check the domain carefully before entering credentials'],
    trapExplanations: {
      'verify your account': 'Account-verification language disguises an attempt to collect sensitive details.',
      '10 minutes': 'Artificial urgency leaves less time to inspect the domain or offer.',
      'northstarbank-verify.example': 'A misspelled or unfamiliar domain may imitate a trusted brand.',
    },
  },
  {
    name: 'WhatsApp Giveaway Scams',
    tabLabel: 'WhatsApp Giveaway',
    category: 'Messaging & Investment',
    risk: 'High',
    filter: 'WhatsApp / OTP',
    icon: Gift,
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Unknown Sender • WhatsApp',
    bait: 'You won the lucky draw! Share this message and pay a small claim fee before midnight.',
    highlights: ['You won', 'pay a small claim fee', 'before midnight'],
    hooks: ['Inventing an unexpected prize', 'Asking for a fee before release', 'Pressuring the user to forward the message'],
    flags: ['Unrequested prize', 'Claim fee', 'Forwarding pressure'],
    safeSteps: ['Verify prizes directly with the official organiser', 'Do not pay a claim fee or share a verification code'],
    trapExplanations: {
      'You won': 'An unexpected prize creates excitement and makes careful checking less likely.',
      'pay a small claim fee': 'A fee is used to turn a fake prize claim into a real payment.',
      'before midnight': 'The deadline discourages you from checking the claim independently.',
    },
  },
  {
    name: 'Fake Investment Opportunities',
    tabLabel: 'Fake Investment',
    category: 'Messaging & Investment',
    risk: 'Critical',
    filter: 'WhatsApp / OTP',
    icon: TrendingUp,
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Investment Group • WhatsApp',
    bait: 'Guaranteed 25% weekly returns. Deposit today before the 12 private spots are gone.',
    highlights: ['Guaranteed', '25% weekly', 'Deposit today'],
    hooks: ['Promising profits that cannot be guaranteed', 'Fabricating scarcity with limited spots', 'Pressing for a fast transfer'],
    flags: ['Guaranteed return', 'Urgent deposit', 'Private payment channel'],
    safeSteps: ['Verify the firm and registration through an official regulator', 'Never send money after a guaranteed-return promise'],
    trapExplanations: {
      Guaranteed: 'Promises of guaranteed returns are a strong warning sign in investments.',
      '25% weekly': 'Fixed unusually high percentages are used to make a fake opportunity feel credible.',
      'Deposit today': 'Urgency pushes you to transfer money before checking the operator.',
    },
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

function HighlightedBait({ text, highlights, highlightTraps, activeTrigger, onTrigger }) {
  const pattern = new RegExp(`(${highlights.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return text.split(pattern).map((part, index) =>
    highlightTraps && highlights.some((item) => item.toLowerCase() === part.toLowerCase())
      ? (
          <button type="button" key={`${part}-${index}`} onClick={() => onTrigger(part)} onMouseEnter={() => onTrigger(part)}
            aria-pressed={activeTrigger === part} className="rounded border-b-2 border-rose-500 bg-rose-100 px-1.5 py-0.5 font-semibold text-rose-900">
            {part}
          </button>
        )
      : <span key={`${part}-${index}`}>{part}</span>
  )
}

function ThreatRadar() {
  return (
    <div className="relative flex min-h-[250px] items-center justify-center md:min-h-[330px]" aria-hidden="true">
      <svg viewBox="0 0 360 330" className="h-[250px] w-full max-w-[360px] md:h-[310px]">
        <defs>
          <radialGradient id="threatRadarGlow">
            <stop stopColor="#00f3ff" stopOpacity=".11" />
            <stop offset=".65" stopColor="#00f3ff" stopOpacity=".03" />
            <stop offset="1" stopColor="#00f3ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="165" r="145" fill="url(#threatRadarGlow)" />
        <circle cx="180" cy="165" r="118" fill="none" stroke="#00f3ff" strokeOpacity=".18" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="180" cy="165" r="88" fill="none" stroke="#00f3ff" strokeOpacity=".28" strokeWidth="1.5" />
        <circle cx="180" cy="165" r="58" fill="#0A1222" fillOpacity=".72" stroke="#00f3ff" strokeOpacity=".28" />
        <path d="M180 165L180 47A118 118 0 0 1 275 85Z" fill="#00f3ff" fillOpacity=".06" stroke="#00f3ff" strokeOpacity=".22" />
        <path className="threat-radar-sweep" d="M180 165L180 47" stroke="#00f3ff" strokeOpacity=".85" strokeWidth="1.5" />
        <circle cx="180" cy="165" r="18" fill="#0A1222" fillOpacity=".95" stroke="#00f3ff" strokeOpacity=".7" strokeWidth="2" />
        <path d="M170 166l7 7 15-18" fill="none" stroke="#00ff88" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {[[94,110],[262,95],[270,218],[96,240],[180,47]].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="8" fill="#0A1222" stroke="#00f3ff" strokeOpacity=".25" />
            <circle cx={cx} cy={cy} r="3" fill="#00ff88" fillOpacity=".75" />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default function ThreatIntelPage({ onHome, onNavigate, onTestSample }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [quickFilter, setQuickFilter] = useState('All Patterns')
  const [highlightTraps, setHighlightTraps] = useState(true)
  const [activeTrigger, setActiveTrigger] = useState(null)
  const canvasRef = useRef(null)
  const selected = threats[selectedIndex]
  const SelectedIcon = selected.icon
  const filteredThreats = quickFilter === 'All Patterns' ? threats : threats.filter((item) => item.filter === quickFilter)

  useEffect(() => setActiveTrigger(selected.highlights[0] || null), [selectedIndex, selected.highlights])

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
        x: Math.random() * width, y: Math.random() * height,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 1.5, phase: Math.random() * Math.PI * 2,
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

    function handlePointerLeave() { pointer.active = false }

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
            context.strokeStyle = `rgba(0, 243, 255, ${0.13 * (1 - distance / 145)})`
            context.lineWidth = 0.65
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
            context.strokeStyle = `rgba(0, 243, 255, ${0.18 * (1 - distance / 145)})`
            context.lineWidth = 0.7
            context.stroke()
          }
        }
      }
      nodes.forEach((node) => {
        context.beginPath()
        context.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        context.fillStyle = 'rgba(0, 255, 136, 0.28)'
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

  function chooseQuickFilter(filter) {
    setQuickFilter(filter)
    const matches = filter === 'All Patterns' ? threats : threats.filter((item) => item.filter === filter)
    if (matches.length) setSelectedIndex(threats.indexOf(matches[0]))
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050a14] text-slate-300">
      <div className="threat-cyber-grid" aria-hidden="true" />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 h-full w-full" aria-hidden="true" />

      <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-[#050a14]/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-3 py-2 md:grid-cols-[1fr_auto_1fr]">
            <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-white">
              Verify<span className="text-[#00f3ff]">First</span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} />
            </nav>
            <button type="button" onClick={onHome} className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-cyan-400/20 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 shadow-sm transition hover:border-cyan-400/40 hover:bg-cyan-400/10">
              <ArrowLeft className="h-4 w-4" /> Back to homepage
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} mobile />
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1160px] px-4 py-8 lg:px-6 lg:py-12">
        <section className="grid md:min-h-[390px] md:grid-cols-[1.08fr_.92fr]">
          <div className="relative z-10 flex flex-col justify-center py-8 md:px-8 md:py-10 lg:px-12">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#00f3ff]">
              <Shield className="h-4 w-4" />
              Threat Intelligence &amp; Scam Patterns
            </p>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white lg:text-5xl">Recognize the pattern.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
              Understand common scam signals and pause before trust becomes a costly decision.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['All Patterns', 'UPI & Banking', 'Job Scams', 'WhatsApp / OTP', 'QR Codes'].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => chooseQuickFilter(filter)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    quickFilter === filter
                      ? 'border-[#00f3ff]/50 bg-[#00f3ff]/15 text-[#00f3ff] shadow-[0_0_16px_rgba(0,243,255,.12)]'
                      : 'border-cyan-400/15 bg-white/5 text-slate-300 hover:border-cyan-400/35 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          <div className="relative z-10">
            <ThreatRadar />
            <div className="absolute right-0 top-8 hidden flex-col gap-2 md:flex">
              {['6 Scam Archetypes', 'Signal Matrix Active', 'Educational Guide'].map((label, index) => (
                <div key={label} className="flex items-center gap-2 rounded-full border border-cyan-400/20 bg-[#0A1222]/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[.08em] text-slate-200 shadow-sm backdrop-blur-md">
                  <span className={`h-1.5 w-1.5 rounded-full ${index === 1 ? 'bg-[#00ff88]' : 'bg-[#00f3ff]'}`} />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-5 border-l-2 border-[#00f3ff] bg-[#0A1222]/65 px-5 py-6 backdrop-blur-md md:grid-cols-[.72fr_1.28fr] md:gap-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#00f3ff]">Advisory Notice</p>
            <div className="mt-3 flex items-center gap-3">
              <ShieldAlert className="h-8 w-8 text-[#00ff88]" />
              <h2 className="text-3xl font-bold tracking-tight text-white">Pattern Reference</h2>
            </div>
          </div>
          <div className="border-l border-cyan-400/15 pl-5 md:pl-8">
            <p className="max-w-3xl text-lg leading-8 text-slate-300">
              These patterns highlight common social-engineering tactics so you can pause, verify through official channels, and act with confidence.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#00f3ff]">Active Threat Patterns</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">Common Scams Right Now</h2>
          </div>
          <div className="scrollbar mb-6 flex snap-x gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Scam categories">
            {filteredThreats.map((threat) => {
              const Icon = threat.icon
              const globalIndex = threats.indexOf(threat)
              const active = selectedIndex === globalIndex
              return (
                <button key={threat.name} type="button" role="tab" aria-selected={active}
                  onClick={() => setSelectedIndex(globalIndex)}
                  className={`flex min-w-[178px] snap-start items-center gap-2.5 rounded-full px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? 'border border-[#00f3ff]/50 bg-[#00f3ff]/15 text-[#00f3ff] shadow-[0_0_16px_rgba(0,243,255,.12)]'
                      : 'border border-cyan-400/15 bg-[#0A1222]/70 text-slate-300 hover:border-cyan-400/35 hover:text-white'
                  }`}>
                  <Icon className="h-4 w-4 shrink-0 text-[#00f3ff]" />
                  <span className="flex-1">{threat.tabLabel}</span>
                  <span className={`h-2 w-2 shrink-0 rounded-full ${threat.risk === 'Critical' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                </button>
              )
            })}
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <article className="overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#0A1222]/75 shadow-[0_20px_50px_rgba(0,243,255,.06)] backdrop-blur-md">
                <div className="border-b border-cyan-400/15 bg-[#0A1222]/90 px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div><p className="text-xs font-bold text-white">{selected.sender}</p><p className="mt-0.5 text-[10px] text-slate-400">Today • 10:24 AM</p></div>
                    <button type="button" aria-pressed={highlightTraps} onClick={() => setHighlightTraps((value) => !value)} className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
                      Highlight Traps
                      <span className={`relative h-5 w-9 rounded-full transition ${highlightTraps ? 'bg-[#00f3ff]' : 'bg-slate-700'}`}>
                        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#050a14] shadow transition ${highlightTraps ? 'left-[18px]' : 'left-0.5'}`} />
                      </span>
                    </button>
                  </div>
                </div>
                <div className="bg-[#111A2B] p-4">
                  <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-cyan-400/15 bg-[#0A1222] px-4 py-3 text-sm leading-6 text-slate-200 shadow-sm">
                    <HighlightedBait text={selected.bait} highlights={selected.highlights} highlightTraps={highlightTraps}
                      activeTrigger={activeTrigger} onTrigger={setActiveTrigger} />
                  </div>
                </div>
                <div className="min-h-[82px] border-t border-cyan-400/15 bg-[#0A1222]/90 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#00f3ff]">Why This Is A Trap</p>
                  <p className="mt-1.5 text-sm leading-5 text-slate-300">
                    {activeTrigger ? selected.trapExplanations[activeTrigger] : 'Turn on trap highlights, then select a highlighted phrase.'}
                  </p>
                </div>
              </article>
            </div>

            <article className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[.15em] text-[#00ff88]">{selected.category}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h3 className="text-3xl font-bold tracking-tight text-white">{selected.name}</h3>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${
                  selected.risk === 'Critical' ? 'border-rose-400/30 bg-rose-500/10 text-rose-300' : 'border-amber-400/30 bg-amber-500/10 text-amber-300'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${selected.risk === 'Critical' ? 'bg-rose-500' : 'bg-amber-500'}`} />{selected.risk}
                </span>
              </div>
              <p className="mt-3 text-base leading-7 text-slate-300">{selected.summary}</p>
              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <div className="border-t border-cyan-400/15 pt-4">
                  <h4 className="text-sm font-bold text-white">The Psychological Hook</h4>
                  <ul className="mt-3 space-y-2.5">
                    {selected.hooks.slice(0, 3).map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-300"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00f3ff]" />{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="border-t border-cyan-400/15 pt-4">
                  <h4 className="text-sm font-bold text-white">Safe Verification Step</h4>
                  <ul className="mt-3 space-y-2.5">
                    {selected.safeSteps.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-300"><Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#00ff88]" />{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <button type="button" onClick={() => onTestSample?.(selected.sampleId)}
                className="mt-8 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-[#00b8a6] px-6 py-3.5 text-sm font-semibold text-[#050a14] shadow-[0_0_24px_rgba(0,243,255,.16)] transition hover:brightness-110">
                Test Sample in Analyzer <ArrowRight className="ml-1 inline h-4 w-4" />
              </button>
            </article>
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-cyan-400/25 bg-[#0A1222]/75 p-8 backdrop-blur-md lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#00f3ff]">Detection Signals</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">Red Flags We Check</h2>
            <p className="mt-4 text-base leading-7 text-slate-300">VerifyFirst compares submitted text and URL patterns against configured scam signals.</p>
            <p className="mt-3 text-sm leading-6 text-slate-400">A match is a reason to pause and verify, not a definitive scam verdict.</p>
            <div className="mt-6 flex items-start gap-3 border-t border-cyan-400/15 pt-5 text-sm font-semibold text-slate-200">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#00ff88]" />Independent verification remains the safest final step.
            </div>
          </div>
          <div className="space-y-3 lg:col-span-7">
            {scannerSignals.map(({ title, detail, icon: Icon }) => (
              <article key={title} className="flex items-center gap-4 rounded-xl border border-cyan-400/20 bg-[#0A1222]/75 p-4 backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-[#102033]/85">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-[#00f3ff]"><Icon className="h-5 w-5" /></span>
                <div><h3 className="text-sm font-bold text-white">{title}</h3><p className="mt-1 text-sm leading-5 text-slate-300">{detail}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 pb-8">
          <div className="text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#00f3ff]">Stay Protected</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-white">How To Respond</h2></div>
          <div className="relative mt-9 grid gap-6 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-gradient-to-r from-cyan-400/60 via-[#00ff88]/60 to-cyan-400/20 md:block" />
            {[
              ['01', 'Pause & Inspect', 'Stop, read the message carefully, and identify pressure, payment, or secrecy cues.'],
              ['02', 'Verify via Official Channels', 'Open a known website or call a verified number instead of using the message link.'],
              ['03', 'Report & Block', 'Save screenshots, report the incident, block the sender, and call 1930 if money moved.'],
            ].map(([number, title, detail]) => (
              <article key={number} className="relative z-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#00f3ff] bg-[#0A1222] text-sm font-bold text-[#00f3ff] shadow-[0_0_18px_rgba(0,243,255,.12)]">{number}</span>
                <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-300">{detail}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
