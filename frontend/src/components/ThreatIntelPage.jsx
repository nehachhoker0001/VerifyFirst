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
    icon: BriefcaseBusiness,
    summary: 'A too-good-to-be-true role asks you to pay before any real interview or offer.',
    sampleId: 'job-fee-internship',
    sender: 'Recruiter • WhatsApp',
    bait: 'Congratulations! You are selected for the Remote Data Analyst role. Pay a ₹500 registration fee today to reserve your place. Slots close at 6:00 PM tonight—reply YES to get your offer letter immediately.',
    highlights: ['selected', '₹500 registration fee', 'Slots close at 6:00 PM tonight', 'reply YES'],
    hooks: ['Promising selection without an interview', 'Creating urgency around a small registration fee', 'Moving the conversation into WhatsApp'],
    flags: ['Upfront fee', 'Unrealistic pay', 'Personal messaging channel'],
    safeSteps: ['Verify the recruiter through the company’s official careers page', 'Never pay to apply or confirm a job'],
    trapExplanations: {
      '₹500 registration fee': 'A real employer does not normally require an upfront fee to reserve or confirm a job.',
      selected: 'Instant selection without a credible interview is designed to create urgency and lower your guard.',
      'Slots close at 6:00 PM tonight': 'A fake deadline pressures you to act before an offer can be independently verified.',
      'reply YES': 'A forced quick reply keeps the scam moving and bypasses normal hiring processes.',
    },
  },
  {
    name: 'Fake KYC and Bank Alerts',
    tabLabel: 'KYC & Bank',
    category: 'Banking & Bills',
    risk: 'Critical',
    icon: Banknote,
    summary: 'A bank alert creates panic and pushes you to share a code or open a fake link.',
    sampleId: 'otp-share-code',
    sender: 'Unknown Sender • SMS',
    bait: 'Dear Customer, your bank account will be suspended within 2 hours due to pending PAN/KYC verification. Click the official-kyc-update link below and enter your OTP & card PIN to avoid permanent block.',
    highlights: ['suspended within 2 hours', 'official-kyc-update', 'OTP & card PIN', 'permanent block'],
    hooks: ['Imitating an official bank or KYC notice', 'Threatening immediate account loss', 'Requesting a one-time verification code'],
    flags: ['Account-block threat', 'OTP request', 'Link outside official app'],
    safeSteps: ['Open the bank app directly or call the number printed on your card', 'Banks and support staff should never ask you to share an OTP'],
    trapExplanations: {
      'suspended within 2 hours': 'A short account-freeze deadline creates fear and reduces time for verification.',
      'official-kyc-update': 'An unverified KYC link can imitate a bank portal and collect sensitive details.',
      'OTP & card PIN': 'Banks do not need your OTP or card PIN for a legitimate KYC update.',
      'permanent block': 'Threats of permanent account loss are designed to force an immediate unsafe action.',
    },
  },
  {
    name: 'Electricity Bill Scams',
    tabLabel: 'Electricity Bill',
    category: 'Banking & Bills',
    risk: 'High',
    icon: Zap,
    summary: 'A disconnection threat directs you to a QR or payment link outside official channels.',
    sampleId: 'url-lookalike-login',
    sender: 'Utility Alert • SMS',
    bait: 'URGENT: Your electricity power will be disconnected tonight at 9:30 PM because your previous month bill was not updated. Immediately call our Electricity Officer at +91-98XXX-XXXXX to avoid meter removal.',
    highlights: ['disconnected tonight at 9:30 PM', 'Electricity Officer at +91-98XXX-XXXXX', 'meter removal'],
    hooks: ['Threatening an essential service disruption', 'Using a very short payment deadline', 'Routing payment through an unusual QR'],
    flags: ['Disconnection threat', 'Short deadline', 'Unknown QR or URL'],
    safeSteps: ['Check the bill through the utility’s official app or website', 'Never scan an unsolicited QR code for a utility payment'],
    trapExplanations: {
      'disconnected tonight at 9:30 PM': 'A late-night disconnection threat creates urgency and discourages verification.',
      'Electricity Officer at +91-98XXX-XXXXX': 'Personal mobile numbers should be verified through the utility’s official website.',
      'meter removal': 'Threatening physical disconnection is designed to push you into fast, unsafe contact.',
    },
  },
  {
    name: 'Phishing Websites',
    tabLabel: 'Phishing',
    category: 'Web & Phishing',
    risk: 'Critical',
    icon: Globe2,
    summary: 'A fake sign-in page copies a familiar brand to collect credentials or payment details.',
    sampleId: 'url-lookalike-login',
    sender: 'Security Notice • SMS',
    bait: 'Security Alert: A new device just signed in to your account from an unrecognized location. If this wasn’t you, verify your password immediately via the link below within 15 minutes or your data will be locked.',
    highlights: ['unrecognized location', 'verify your password immediately', '15 minutes', 'data will be locked'],
    hooks: ['Copying familiar account and security language', 'Shortening the time for careful review', 'Sending a misspelled or look-alike domain'],
    flags: ['Look-alike domain', 'Verification lure', 'Unexpected link'],
    safeSteps: ['Type the official organisation address into your browser yourself', 'Check the domain carefully before entering credentials'],
    trapExplanations: {
      'unrecognized location': 'A false login alert is used to make a scam link feel urgent and believable.',
      'verify your password immediately': 'Legitimate services rarely ask you to enter a password through a message link.',
      '15 minutes': 'A short countdown reduces time for independent verification.',
      'data will be locked': 'Threatened data loss is designed to force a fast, unsafe password entry.',
    },
  },
  {
    name: 'WhatsApp Giveaway Scams',
    tabLabel: 'WhatsApp Giveaway',
    category: 'Messaging & Investment',
    risk: 'High',
    icon: Gift,
    summary: 'An unexpected prize requires a fee, code, or forwarded message to claim it.',
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Unknown Sender • WhatsApp',
    bait: '🎉 You have won a ₹25,000 Festive Cash Reward in our Lucky Draw! Forward this message to 5 WhatsApp groups and pay a small ₹199 GST/processing fee to claim your instant bank transfer.',
    highlights: ['₹25,000 Festive Cash Reward', '5 WhatsApp groups', '₹199 GST/processing fee', 'instant bank transfer'],
    hooks: ['Inventing an unexpected prize', 'Asking for a fee before release', 'Pressuring the user to forward the message'],
    flags: ['Unrequested prize', 'Claim fee', 'Forwarding pressure'],
    safeSteps: ['Verify prizes directly with the official organiser', 'Do not pay a claim fee or share a verification code'],
    trapExplanations: {
      '₹25,000 Festive Cash Reward': 'An unexpected large prize creates excitement and lowers careful scrutiny.',
      '5 WhatsApp groups': 'Forwarding pressure spreads the scam while making it appear popular.',
      '₹199 GST/processing fee': 'A small “claim” fee is still a payment with no legitimate prize behind it.',
      'instant bank transfer': 'A promised immediate payout keeps attention away from verification.',
    },
  },
  {
    name: 'Fake Investment Opportunities',
    tabLabel: 'Fake Investments',
    category: 'Messaging & Investment',
    risk: 'Critical',
    icon: TrendingUp,
    summary: 'A private group promises guaranteed profits and pressures you to transfer money quickly.',
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Investment Group • WhatsApp',
    bait: 'Join our VIP Trading Mentor Group today and turn ₹5,000 into ₹25,000 in 48 hours with 100% guaranteed zero-loss signals. Limited to the first 10 members—message our admin now to deposit!',
    highlights: ['VIP Trading Mentor Group', '₹25,000 in 48 hours', '100% guaranteed zero-loss', 'first 10 members'],
    hooks: ['Promising profits that cannot be guaranteed', 'Fabricating scarcity with limited spots', 'Pressing for a fast transfer'],
    flags: ['Guaranteed return', 'Urgent deposit', 'Private payment channel'],
    safeSteps: ['Verify the firm and registration through an official regulator', 'Never send money after a guaranteed-return promise'],
    trapExplanations: {
      'VIP Trading Mentor Group': 'A VIP label adds status pressure and hides the lack of a verifiable firm.',
      '₹25,000 in 48 hours': 'An unrealistic rapid return is designed to bypass normal investment caution.',
      '100% guaranteed zero-loss': 'No legitimate investment can guarantee profits and eliminate loss.',
      'first 10 members': 'A small artificial membership limit creates scarcity and urgency.',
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
          <span
            key={`${part}-${index}`}
            onClick={() => onTrigger(part)}
            onMouseEnter={() => onTrigger(part)}
            aria-pressed={activeTrigger === part}
            className="inline rounded border-b-2 border-rose-400 bg-rose-500/25 px-1.5 py-0.5 font-semibold text-rose-200"
          >
            {part}
          </span>
        )
      : <span key={`${part}-${index}`}>{part}</span>
  )
}

function ThreatRadar() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: y * -8, y: x * 10 })
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 })
  }

  return (
    <div
      className="radar-tilt-zone relative flex min-h-[250px] items-center justify-center md:min-h-[330px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="radar-assembly"
        style={{ '--tilt-x': `${tilt.x}deg`, '--tilt-y': `${tilt.y}deg` }}
      >
        <div className="radar-core-glow" />
        <div className="radar-orbit radar-orbit-one">
          <span className="radar-node radar-node-one" />
        </div>
        <div className="radar-orbit radar-orbit-two">
          <span className="radar-node radar-node-two" />
        </div>
        <div className="radar-orbit radar-orbit-three">
          <span className="radar-node radar-node-three" />
        </div>
        <div className="radar-sphere">
          <div className="radar-sphere-grid" />
          <div className="radar-sweep-cone" />
        </div>
        <div
          className="radar-shield"
          style={{ background: 'linear-gradient(135deg, #092c2c 0%, #0f4c4c 55%, #0d635e 100%)' }}
        >
          <Shield className="h-10 w-10 text-teal-200 md:h-12 md:w-12" strokeWidth={1.8} />
          <CheckCircle2 className="radar-check absolute h-5 w-5 text-teal-200 md:h-6 md:w-6" strokeWidth={2.4} />
        </div>
      </div>
    </div>
  )
}

export default function ThreatIntelPage({ onHome, onNavigate, onTestSample }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [highlightTraps, setHighlightTraps] = useState(true)
  const [activeTrigger, setActiveTrigger] = useState(null)
  const canvasRef = useRef(null)
  const selected = threats[selectedIndex]

  useEffect(() => {
    setActiveTrigger(selected.highlights[0] || null)
  }, [selectedIndex, selected.highlights])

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
    let rainDrops = []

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

    function createRainDrop(initial = false) {
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -90 - Math.random() * height * 0.25,
        length: 35 + Math.random() * 50,
        speed: 0.28 + Math.random() * 0.38,
        opacity: 0.55 + Math.random() * 0.45,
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
      if (!rainDrops.length) rainDrops = Array.from({ length: 28 }, () => createRainDrop(true))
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

      rainDrops.forEach((drop, index) => {
        drop.y += drop.speed
        if (drop.y - drop.length > height + 20) {
          rainDrops[index] = createRainDrop(false)
        }

        const gradient = context.createLinearGradient(drop.x, drop.y - drop.length, drop.x, drop.y)
        gradient.addColorStop(0, 'rgba(13, 116, 110, 0)')
        gradient.addColorStop(0.72, `rgba(13, 116, 110, ${0.07 * drop.opacity})`)
        gradient.addColorStop(1, `rgba(13, 116, 110, ${0.24 * drop.opacity})`)

        context.beginPath()
        context.moveTo(drop.x, drop.y - drop.length)
        context.lineTo(drop.x, drop.y)
        context.strokeStyle = gradient
        context.lineWidth = 1.2
        context.stroke()

        context.beginPath()
        context.arc(drop.x, drop.y, 1.5, 0, Math.PI * 2)
        context.fillStyle = 'rgba(15, 76, 76, 0.35)'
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
          <div className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 md:grid-cols-[1fr_auto_1fr] md:gap-3">
            <a
              href="/"
              onClick={(event) => { event.preventDefault(); onHome() }}
              className="flex min-w-0 items-center gap-2.5 justify-self-start"
              aria-label="VerifyFirst homepage"
            >
              <svg className="h-10 w-10 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="VerifyFirst shield with checkmark">
                <defs>
                  <linearGradient id="threatShieldBorder" x1="10" y1="7" x2="54" y2="58" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#A7DCD1" />
                    <stop offset="0.48" stopColor="#2457D6" />
                    <stop offset="1" stopColor="#087F70" />
                  </linearGradient>
                  <radialGradient id="threatShieldFill" cx="0" cy="0" r="1" gradientTransform="translate(32 31) rotate(90) scale(25)">
                    <stop stopColor="#2457D6" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#101D3A" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <path d="M32 5L53 13V29C53 43 44.5 52.5 32 59C19.5 52.5 11 43 11 29V13L32 5Z" fill="url(#threatShieldFill)" stroke="url(#threatShieldBorder)" strokeWidth="2.2" />
                <path d="M32 10L48.5 16.5V29C48.5 39.5 42.5 47.2 32 53C21.5 47.2 15.5 39.5 15.5 29V16.5L32 10Z" stroke="#A7DCD1" strokeOpacity="0.75" strokeWidth="1" />
                <circle cx="32" cy="31" r="14" fill="#153A70" stroke="#A7DCD1" strokeWidth="1.8" />
                <path d="M32 14V20M32 42V49M15 31H21M43 31H49" stroke="#A7DCD1" strokeOpacity="0.8" strokeWidth="1.2" />
                <path d="M24.5 31.5L30.5 37.5L43.5 21.5" stroke="#A7DCD1" strokeWidth="5.5" strokeLinecap="square" strokeLinejoin="round" />
                <path d="M41 41L53 53" stroke="#4FC0A6" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="52.5" cy="52.5" r="3.5" stroke="#A7DCD1" strokeWidth="2" />
                <path d="M23 22H21V25M41 20H43V23M23 42H21V39M41 44H43V41" stroke="#4FC0A6" strokeWidth="1.2" />
              </svg>
              <span className="flex min-w-0 flex-col leading-none">
                <span className="text-lg font-extrabold tracking-tight">
                  <span className="text-[#092c2c]">Verify</span><span className="text-[#0d746e]">First</span>
                </span>
                <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-slate-500">AI Risk Intelligence</span>
              </span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light-emerald-teal" />
            </nav>
            <button type="button" onClick={onHome} aria-label="Back to homepage" className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-[#0d746e]/15 bg-white/80 px-2 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-white sm:px-3">
              <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back to homepage</span>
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
                <div
                  key={label}
                  className="threat-radar-chip flex items-center gap-2 rounded-full border border-teal-400/35 px-3 py-2 text-[10px] font-bold uppercase tracking-[.08em] text-white shadow-[0_8px_20px_rgba(9,44,44,0.22)]"
                  style={{ background: 'linear-gradient(135deg, #092c2c 0%, #0f4c4c 55%, #0d635e 100%)' }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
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

        <section className="mt-12">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0d746e]">Active Threat Patterns</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Common Scams Right Now</h2>
          </div>

          <article
            className="overflow-hidden rounded-3xl border border-teal-400/30 shadow-[0_20px_50px_rgba(9,44,44,0.25)]"
            style={{ background: 'linear-gradient(135deg, #092c2c 0%, #0f4c4c 55%, #0d635e 100%)' }}
          >
            <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
              <nav
                role="tablist"
                aria-label="Scam categories"
                className="flex min-w-0 max-w-full gap-2 overflow-x-auto border-b border-teal-400/20 bg-black/20 p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:p-4"
              >
              {threats.map((threat, index) => {
                const Icon = threat.icon
                const active = selectedIndex === index
                return (
                  <button
                    key={threat.name}
                    id={`scam-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="scam-detail-panel"
                    onClick={() => setSelectedIndex(index)}
                    className={`flex min-h-12 min-w-[150px] shrink-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 lg:min-w-0 lg:w-full ${
                      active
                        ? 'border-teal-300/40 bg-teal-300/10 font-semibold text-white lg:border-l-[3px] lg:border-l-teal-300'
                        : 'border-transparent text-teal-100/75 hover:border-teal-300/25 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
                    <span className="whitespace-nowrap">{threat.tabLabel}</span>
                  </button>
                )
              })}
              </nav>

              <div
                id="scam-detail-panel"
                role="tabpanel"
                aria-labelledby={`scam-tab-${selectedIndex}`}
                className="min-w-0 p-4 sm:p-6 lg:p-8"
              >
                <header className="border-b border-teal-400/20 pb-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-teal-300">{selected.category}</p>
                      <h3 className="mt-1 break-words text-2xl font-bold text-white">{selected.name}</h3>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${
                      selected.risk === 'Critical'
                        ? 'border-rose-400/35 bg-rose-500/20 text-rose-200'
                        : 'border-amber-400/30 bg-amber-400/15 text-amber-200'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${selected.risk === 'Critical' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                      {selected.risk}
                    </span>
                  </div>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-teal-50/90">{selected.summary}</p>
                </header>

                <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
                  <section className="min-w-0 rounded-2xl border border-teal-400/25 bg-black/15 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-400/15 pb-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white">Sample scam message</h4>
                        <p className="mt-1 break-words text-xs text-teal-100/70">{selected.sender}</p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={highlightTraps}
                        onClick={() => setHighlightTraps((value) => !value)}
                        className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-bold text-teal-100/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300"
                      >
                        Highlight Traps
                        <span className={`relative h-5 w-9 rounded-full transition-colors ${highlightTraps ? 'bg-teal-400' : 'bg-teal-900/80'}`}>
                          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${highlightTraps ? 'left-[18px]' : 'left-0.5'}`} />
                        </span>
                      </button>
                    </div>

                    <div className="mt-4 rounded-xl border border-teal-400/25 bg-[#051b1b]/85 p-4 text-left text-sm leading-7 text-teal-50 shadow-inner sm:p-5">
                      <p className="break-words">
                        <HighlightedBait
                          text={selected.bait}
                          highlights={selected.highlights}
                          highlightTraps={highlightTraps}
                          activeTrigger={activeTrigger}
                          onTrigger={setActiveTrigger}
                        />
                      </p>
                      <p className="mt-3 text-right text-[10px] leading-none text-teal-100/55">Today • 10:42 AM</p>
                    </div>

                    <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-teal-400/20 bg-teal-950/50 p-3.5 text-xs leading-relaxed text-teal-100/85">
                      <Shield className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                      <span>{activeTrigger ? selected.trapExplanations[activeTrigger] : 'Turn on trap highlights, then select a highlighted phrase.'}</span>
                    </div>
                  </section>

                  <div className="grid min-w-0 content-start gap-4">
                    <section className="min-w-0 rounded-2xl border border-teal-400/20 bg-black/10 p-4 sm:p-5">
                      <h4 className="text-sm font-bold text-white">Psychological hooks & warning signs</h4>
                      <ul className="mt-3 space-y-2.5">
                        {selected.hooks.map((item) => (
                          <li key={item} className="flex gap-2 text-sm leading-5 text-teal-50/90">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-300" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-teal-400/15 pt-3">
                        {selected.flags.map((flag) => (
                          <span key={flag} className="rounded-full border border-teal-300/20 bg-teal-300/[0.07] px-2.5 py-1 text-xs text-teal-100/85">
                            {flag}
                          </span>
                        ))}
                      </div>
                    </section>

                    <section className="min-w-0 rounded-2xl border border-teal-400/20 bg-black/10 p-4 sm:p-5">
                      <h4 className="text-sm font-bold text-white">How to verify</h4>
                      <ul className="mt-3 space-y-2.5">
                        {selected.safeSteps.map((item) => (
                          <li key={item} className="flex gap-2 text-sm leading-5 text-teal-50/90">
                            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>
                </div>

                <div className="mt-5 flex justify-stretch sm:justify-end">
                  <button
                    type="button"
                    onClick={() => onTestSample?.(selected.sampleId)}
                    className="w-full rounded-xl bg-teal-300 px-6 py-3 text-sm font-bold text-[#062020] shadow-md transition-colors hover:bg-teal-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-200 sm:w-auto"
                  >
                    Test Sample in Analyzer <ArrowRight className="ml-1 inline h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>

        <section className="mt-12">
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0d746e]">Detection Signals</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Red Flags We Check</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {scannerSignals.map(({ title, detail, icon: Icon }) => (
              <article key={title} className="rounded-2xl border border-teal-400/25 bg-gradient-to-br from-[#0c3b3b] via-[#0f4c4c] to-[#0d635e] p-5 shadow-[0_14px_30px_rgba(12,59,59,0.22)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300/35 hover:from-[#0e4545] hover:to-[#10756f]">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-teal-300/30 bg-teal-300/15 text-teal-200">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white">{title}</h3>
                <p className="mt-1 text-sm leading-5 text-teal-50/85">{detail}</p>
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
            <div className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-[#0d746e]/30 md:block" />
            {[
              ['01', 'Pause & Inspect', 'Stop, read the message carefully, and identify pressure, payment, or secrecy cues.'],
              ['02', 'Verify via Official Channels', 'Open a known website or call a verified number instead of using the message link.'],
              ['03', 'Report & Block', 'Save screenshots, report the incident, block the sender, and call 1930 if money moved.'],
            ].map(([number, title, detail]) => (
              <article key={number} className="relative z-10 text-center">
                <span
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-teal-300/40 text-sm font-bold text-white shadow-[0_8px_20px_rgba(9,44,44,0.22)]"
                  style={{ background: 'linear-gradient(135deg, #092c2c 0%, #0f4c4c 55%, #0d635e 100%)' }}
                >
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
