import { useState } from 'react'
import {
  ArrowLeft, ArrowRight, Banknote, BriefcaseBusiness, CircleAlert,
  Gift, Globe2, KeyRound, Link2, ShieldAlert, TrendingUp, Wallet, Zap,
} from 'lucide-react'
import PrimaryNavigation from './PrimaryNavigation'

const threats = [
  {
    name: 'Fake Job & Internship Offers',
    category: 'Jobs & Internships',
    risk: 'High',
    icon: BriefcaseBusiness,
    sampleId: 'job-fee-internship',
    sender: 'Recruiter • WhatsApp',
    bait: 'Congratulations! You are selected. Pay a ₹500 registration fee today to reserve your place.',
    highlights: ['₹500 registration fee', 'selected'],
    hooks: ['Promising fast selection without an interview', 'Creating urgency around a small “registration” fee', 'Moving the conversation into WhatsApp'],
    flags: ['Upfront fee', 'Unrealistic pay', 'Personal messaging channel'],
  },
  {
    name: 'Fake KYC and Bank Alerts',
    category: 'Banking & Bills',
    risk: 'Critical',
    icon: Banknote,
    sampleId: 'otp-share-code',
    sender: 'Unknown Sender • SMS',
    bait: 'URGENT: Your account will be blocked. Share the OTP to complete KYC now.',
    highlights: ['URGENT', 'blocked', 'Share the OTP'],
    hooks: ['Imitating an official bank or KYC notice', 'Threatening immediate account loss', 'Requesting a one-time code'],
    flags: ['Account-block threat', 'OTP request', 'Link outside official app'],
  },
  {
    name: 'Electricity Bill Scams',
    category: 'Banking & Bills',
    risk: 'High',
    icon: Zap,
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
    sampleId: 'url-lookalike-login',
    sender: 'Security Notice • SMS',
    bait: 'Security notice: verify your account in 10 minutes at northstarbank-verify.example.',
    highlights: ['verify your account', '10 minutes', 'northstarbank-verify.example'],
    hooks: ['Copying familiar account and security language', 'Shortening the time for a careful decision', 'Sending a misspelled or look-alike domain'],
    flags: ['Look-alike domain', 'Verification lure', 'Unexpected link'],
  },
  {
    name: 'WhatsApp Giveaway Scams',
    category: 'Messaging & Investment',
    risk: 'High',
    icon: Gift,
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
    sampleId: 'whatsapp-investment-pitch',
    sender: 'Investment Group • WhatsApp',
    bait: 'Guaranteed 25% weekly returns. Deposit today before the 12 private spots are gone.',
    highlights: ['Guaranteed', '25% weekly', 'Deposit today'],
    hooks: ['Promising profits that cannot be guaranteed', 'Fabricating scarcity with limited spots', 'Pressing for a fast transfer'],
    flags: ['Guaranteed return', 'Urgent deposit', 'Private payment channel'],
  },
]

const scannerChecks = [
  { title: 'Suspicious urgency language', detail: 'Looks for phrases such as “act now,” “final notice,” and account-block warnings.', icon: CircleAlert, tone: 'rose' },
  { title: 'Look-alike or shortened URLs', detail: 'Checks URL shorteners, unusual domain text, and familiar-brand look-alikes.', icon: Link2, tone: 'orange' },
  { title: 'OTP, PIN, and password requests', detail: 'Flags messages that ask for credentials or verification codes.', icon: KeyRound, tone: 'rose' },
  { title: 'Unexpected payment demands', detail: 'Identifies fees, deposits, prize claims, and investment payment pressure.', icon: Wallet, tone: 'orange' },
  { title: 'Unverified recruiters', detail: 'Reviews public email domains, fee requests, and mismatched sender details.', icon: BriefcaseBusiness, tone: 'orange' },
  { title: 'Suspicious website behaviour', detail: 'Evaluates submitted URL text only; it does not browse or verify a live site.', icon: Globe2, tone: 'rose' },
]

function HighlightedBait({ text, highlights }) {
  const pattern = new RegExp(`(${highlights.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return text.split(pattern).map((part, index) =>
    highlights.some((item) => item.toLowerCase() === part.toLowerCase())
      ? <mark key={`${part}-${index}`} className="rounded bg-orange-200/70 px-1.5 font-semibold text-orange-950">{part}</mark>
      : <span key={`${part}-${index}`}>{part}</span>
  )
}

export default function ThreatIntelPage({ onHome, onNavigate, onTestSample }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selected = threats[selectedIndex]
  const SelectedIcon = selected.icon

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#fffbf7] via-[#fff3e6] to-[#ffedd5] text-slate-800">
      <div className="threat-constellation" aria-hidden="true">
        <svg viewBox="0 0 1160 900" preserveAspectRatio="none">
          <g className="threat-network-lines">
            <path d="M75 82L214 138L338 64L492 126L628 67L788 138L946 73L1082 127M128 294L255 226L412 309L552 230L708 306L858 224L1033 294M214 138L255 226M338 64L412 309M492 126L552 230M628 67L708 306M788 138L858 224M946 73L1033 294M40 488L186 414L330 522L482 438L632 542L785 452L940 526L1110 420M186 414L255 226M330 522L412 309M482 438L552 230M632 542L708 306M785 452L858 224M940 526L1033 294M80 782L242 684L390 796L544 694L702 806L856 702L1025 792" />
          </g>
          {[
            [75,82],[214,138],[338,64],[492,126],[628,67],[788,138],[946,73],[1082,127],
            [128,294],[255,226],[412,309],[552,230],[708,306],[858,224],[1033,294],
            [40,488],[186,414],[330,522],[482,438],[632,542],[785,452],[940,526],[1110,420],
            [80,782],[242,684],[390,796],[544,694],[702,806],[856,702],[1025,792],
          ].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" />)}
        </svg>
      </div>

      <header className="sticky top-0 z-30 border-b border-orange-200/70 bg-[#fffbf7]/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-3 py-2 md:grid-cols-[1fr_auto_1fr]">
            <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-slate-900">
              Verify<span className="text-orange-600">First</span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light" />
            </nav>
            <button type="button" onClick={onHome} className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-orange-200 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-white">
              <ArrowLeft className="h-4 w-4" /> Back to homepage
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light" mobile />
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1160px] px-4 py-10 lg:px-6 lg:py-14">
        <section className="grid gap-5 border-b border-orange-200/80 pb-8 md:grid-cols-[.72fr_1.28fr] md:gap-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-orange-700">Threat Intelligence</p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">Threat Intel</h1>
          </div>
          <div className="md:border-l md:border-orange-200/80 md:pl-8">
            <p className="max-w-3xl text-base leading-7 text-slate-600">
              Understand common scam patterns and recognize the signals before you act.
            </p>
            <div className="mt-4 inline-flex rounded-full border border-orange-200 bg-orange-100/80 px-4 py-1.5 text-xs text-orange-950">
              General awareness guidance—not a live or independently verified threat feed.
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-orange-700">Threat explorer</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Common Scams Right Now</h2>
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
                    className={`flex w-full items-center gap-3 border-b border-orange-200/60 px-3 py-4 text-left transition ${
                      active ? 'border-l-4 border-l-orange-500 bg-white/70' : 'border-l-4 border-l-transparent hover:bg-white/45'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0 text-orange-600" />
                    <span className="flex-1 text-sm font-bold text-slate-900">{threat.name}</span>
                    <span className={`h-2 w-2 shrink-0 rounded-full ${threat.risk === 'Critical' ? 'bg-red-600' : 'bg-orange-500'}`} title={`${threat.risk} risk`} />
                  </button>
                )
              })}
            </nav>

            <article className="rounded-3xl border border-orange-200/80 bg-white/80 p-6 shadow-[0_20px_50px_rgba(234,88,12,0.07)] backdrop-blur-md lg:col-span-8 md:p-8">
              <div className="flex items-start gap-4 border-b border-orange-200/70 pb-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                  <SelectedIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.15em] text-orange-700">{selected.category}</p>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{selected.name}</h3>
                </div>
                <span className={`ml-auto rounded-full px-2.5 py-1 text-xs font-bold ${selected.risk === 'Critical' ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-800'}`}>{selected.risk} Risk</span>
              </div>

              <div className="mt-6">
                <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-slate-500">Sample Bait Line</p>
                <blockquote className="border-l-2 border-orange-400 pl-4 text-sm italic leading-6 text-slate-700">
                  “{selected.sender}: <HighlightedBait text={selected.bait} highlights={selected.highlights} />”
                </blockquote>
              </div>

              <div className="mt-7 grid gap-7 md:grid-cols-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">How They Hook You</h4>
                  <ul className="mt-3 space-y-2.5">
                    {selected.hooks.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Instant Red Flags</h4>
                  <ul className="mt-3 space-y-2.5">
                    {selected.flags.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-600"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <button type="button" onClick={() => onTestSample?.(selected.sampleId)} className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700">
                Test Sample in Analyzer <ArrowRight className="h-4 w-4" />
              </button>
            </article>
          </div>
        </section>

        <section className="mt-14 border-t border-orange-200/80 pt-9">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-orange-700">What the scanner checks</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Red Flags We Check</h2>
          <div className="mt-6 grid md:grid-cols-2">
            {scannerChecks.map(({ title, detail, icon: Icon }, index) => (
              <article key={title} className={`flex gap-3 py-5 md:px-5 ${index % 2 === 0 ? 'md:border-r md:border-orange-200/60' : ''} ${index < scannerChecks.length - 2 ? 'border-b border-orange-200/60' : 'border-b border-orange-200/60 md:border-b-0'}`}>
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                <div><h3 className="text-sm font-bold text-slate-900">{title}</h3><p className="mt-1 text-sm leading-5 text-slate-600">{detail}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 border-t border-orange-200/80 pt-9">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-orange-700">How it works</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">How VerifyFirst Detects Threats</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              ['01', 'Submit the content', 'Paste text, a link, sender details, or a QR/screenshot.'],
              ['02', 'Review warning signals', 'Built-in rules compare urgency, domains, credentials, and payment patterns.'],
              ['03', 'Make an informed decision', 'Review the score and verify important claims through official channels.'],
            ].map(([number, title, detail]) => (
              <article key={number} className="border-t-2 border-orange-400 pt-4">
                <span className="text-xs font-bold text-orange-700">{number}</span>
                <h3 className="mt-2 text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
