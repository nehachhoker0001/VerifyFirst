import {
  ArrowLeft, ArrowRight, Banknote, BriefcaseBusiness, ChevronDown, CircleAlert,
  Gift, Globe2, KeyRound, Link2, ShieldAlert, TrendingUp, Wallet, Zap,
} from 'lucide-react'
import { useState } from 'react'
import PrimaryNavigation from './PrimaryNavigation'

const scamPatterns = [
  {
    name: 'Fake Job & Internship Offers',
    filter: 'Jobs & Internships',
    category: 'Employment',
    icon: BriefcaseBusiness,
    risk: 'High Risk',
    description: 'A too-good-to-be-true job asks you to pay before any real interview or offer.',
    preview: 'Congratulations! You are selected. Pay a ₹500 registration fee today to reserve your place.',
    sender: 'Recruiter • WhatsApp',
    highlights: ['₹500 registration fee', 'selected'],
    redFlags: ['Upfront Fee', 'Guaranteed Pay', 'WhatsApp Hiring'],
    tactics: 'Upfront registration or training fees, unusually high pay, and pressure to continue over messaging apps.',
    warningSigns: 'A fee is required to apply, the recruiter uses a personal email address, or the offer skips normal interviews.',
    sampleId: 'job-fee-internship',
  },
  {
    name: 'Fake KYC and Bank Alerts',
    filter: 'Banking & Bills',
    category: 'Account security',
    icon: Banknote,
    risk: 'Critical Risk',
    description: 'A bank alert creates panic and pushes you to share a code or open a fake link.',
    preview: 'URGENT: Your account will be blocked. Share the OTP to complete KYC now.',
    sender: 'Unknown Sender • SMS',
    highlights: ['URGENT', 'blocked', 'Share the OTP'],
    redFlags: ['Urgent Deadline', 'Share OTP', 'Look-alike Link'],
    tactics: 'Urgent deadlines, links to look-alike sign-in pages, or requests for an OTP or other credentials.',
    warningSigns: 'Unexpected account warnings, requests to share a code, or a link that does not match the official domain.',
    sampleId: 'otp-share-code',
  },
  {
    name: 'Electricity Bill Scams',
    filter: 'Banking & Bills',
    category: 'Payment request',
    icon: Zap,
    risk: 'High Risk',
    description: 'A disconnection threat directs you to a QR or payment link outside the provider’s official app.',
    preview: 'Power cut in 30 minutes. Pay your overdue bill by scanning this QR immediately.',
    sender: 'Utility Alert • SMS',
    highlights: ['Power cut', '30 minutes', 'scanning this QR'],
    redFlags: ['Disconnection Threat', 'Unusual QR', 'Short Deadline'],
    tactics: 'Short deadlines, callback numbers, QR codes, or payment links sent outside the provider’s official channels.',
    warningSigns: 'Unexpected disconnection threats or payment instructions that cannot be confirmed through the provider’s official app or website.',
    sampleId: 'url-lookalike-login',
  },
  {
    name: 'Phishing Websites',
    filter: 'Web & Phishing',
    category: 'Web links',
    icon: Globe2,
    risk: 'Critical Risk',
    description: 'A fake sign-in page copies a familiar brand to collect credentials or payment details.',
    preview: 'Security notice: verify your account in 10 minutes at northstarbank-verify.example.',
    sender: 'Security Notice • SMS',
    highlights: ['verify your account', '10 minutes', 'northstarbank-verify.example'],
    redFlags: ['Look-alike URL', 'Account Warning', 'Immediate Action'],
    tactics: 'Look-alike spellings, account-verification lures, URL shorteners, and insecure links.',
    warningSigns: 'Misspelled or unfamiliar domains, unexpected login requests, or links received in unsolicited messages.',
    sampleId: 'url-lookalike-login',
  },
  {
    name: 'WhatsApp Giveaway Scams',
    filter: 'Messaging & Investment',
    category: 'Messaging',
    icon: Gift,
    risk: 'High Risk',
    description: 'An unexpected prize or giveaway requires a fee, code, or forwarded message to claim it.',
    preview: 'You won the lucky draw! Share this message and pay a small claim fee before midnight.',
    sender: 'Unknown Sender • WhatsApp',
    highlights: ['You won', 'pay a small claim fee', 'before midnight'],
    redFlags: ['Unexpected Prize', 'Claim Fee', 'Forwarding Pressure'],
    tactics: 'Fake winner announcements, limited-time claims, forwarding pressure, and suspicious invite or payment links.',
    warningSigns: 'You did not enter the giveaway, a fee is required to claim a prize, or the sender asks for a code or sensitive details.',
    sampleId: 'whatsapp-investment-pitch',
  },
  {
    name: 'Fake Investment Opportunities',
    filter: 'Messaging & Investment',
    category: 'Investment',
    icon: TrendingUp,
    risk: 'Critical Risk',
    description: 'A private group promises guaranteed profits and pressures you to transfer money quickly.',
    preview: 'Guaranteed 25% weekly returns. Deposit today before the 12 private spots are gone.',
    sender: 'Investment Group • WhatsApp',
    highlights: ['Guaranteed', '25% weekly', 'Deposit today'],
    redFlags: ['Guaranteed Return', 'Crypto Pressure', 'Urgent Deposit'],
    tactics: 'Promises of fixed profits, crypto or task-group pitches, and requests to deposit more to unlock returns.',
    warningSigns: 'Guaranteed returns, urgency, unclear company details, or pressure to transfer funds to an individual.',
    sampleId: 'whatsapp-investment-pitch',
  },
]

const redFlags = [
  {
    title: 'Suspicious or urgent language',
    detail: 'The scanner checks text for a set of urgency phrases such as “act now,” “final notice,” and account-suspension claims.',
    icon: CircleAlert,
    signal: 'Critical Check',
    triggers: ['act now', 'final notice', 'account blocked'],
  },
  {
    title: 'Look-alike or shortened URLs',
    detail: 'URL checks include known shorteners, selected look-alike brand patterns, suspicious text in domains, and missing HTTPS.',
    icon: Link2,
    signal: 'Critical Check',
    triggers: ['bit.ly', 'bank-verify', 'missing HTTPS'],
  },
  {
    title: 'Requests for OTPs, UPI PINs or passwords',
    detail: 'Text checks look for configured credential terms and, in the OTP & SMS mode, patterns asking someone to share a code. UPI PIN detection is not a dedicated check.',
    icon: KeyRound,
    signal: 'Critical Check',
    triggers: ['share OTP', 'UPI PIN', 'password'],
  },
  {
    title: 'Unexpected payment demands',
    detail: 'Rules look for selected payment, investment, prize, and upfront job-fee phrases; they do not verify a payment request with a provider.',
    icon: Wallet,
    signal: 'High Signal',
    triggers: ['registration fee', 'deposit now', 'claim fee'],
  },
  {
    title: 'Unverified recruiters and organisations',
    detail: 'Job and email checks can flag some public email domains, fee requests, and sender/domain mismatches. They do not independently verify an organisation.',
    icon: BriefcaseBusiness,
    signal: 'High Signal',
    triggers: ['fee required', 'personal email', 'no interview'],
  },
  {
    title: 'Mismatched domains and suspicious website behaviour',
    detail: 'URL analysis evaluates the submitted URL text only. It does not open the page, inspect its live behaviour, or check a domain-reputation feed.',
    icon: Globe2,
    signal: 'High Signal',
    triggers: ['look-alike domain', 'unusual redirect', 'new domain'],
  },
]

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mb-5">
      {eyebrow && <p className="text-xs font-bold uppercase tracking-[.16em] text-[#3568C8]">{eyebrow}</p>}
      <h2 className="mt-1 text-xl font-bold tracking-tight text-[#101D3A] md:text-2xl">{title}</h2>
      {children && <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{children}</p>}
    </div>
  )
}

function HighlightedPreview({ text, highlights }) {
  if (!highlights?.length) return <>{text}</>
  const pattern = new RegExp(`(${highlights.map((value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return text.split(pattern).map((part, index) =>
    highlights.some((value) => value.toLowerCase() === part.toLowerCase())
      ? <mark key={`${part}-${index}`} className="rounded border-b-2 border-rose-500 bg-rose-500/15 px-1.5 py-0.5 font-semibold text-rose-700">{part}</mark>
      : <span key={`${part}-${index}`}>{part}</span>,
  )
}

export default function ThreatIntelPage({ onHome, onNavigate, onTestSample }) {
  const [activeFilter, setActiveFilter] = useState('All Threats')
  const [openCard, setOpenCard] = useState(null)
  const filters = ['All Threats', 'Jobs & Internships', 'Banking & Bills', 'Web & Phishing', 'Messaging & Investment']
  const visibleScams = activeFilter === 'All Threats'
    ? scamPatterns
    : scamPatterns.filter((scam) => scam.filter === activeFilter)

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-700">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-3 py-2 md:grid-cols-[1fr_auto_1fr]">
            <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-[#101D3A]">
              Verify<span className="text-[#2457D6]">First</span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light" />
            </nav>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#101D3A] shadow-sm transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to homepage
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} variant="light" mobile />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-4 py-8 lg:px-6">
        <section className="relative overflow-hidden rounded-[22px] border border-slate-200/90 bg-white bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] px-5 py-8 shadow-[0_8px_30px_rgb(15,23,42,0.06)] md:px-10 md:py-10">
          <div className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.16em] text-blue-700">
              <ShieldAlert className="h-4 w-4" />
              Threat awareness
            </div>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">Ongoing Threats</h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Stay informed about common scams, emerging fraud patterns and warning signs.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['6 Scam Archetypes', '18+ Red-Flag Signals', 'Instant Analyzer Testing'].map((stat) => (
                <span key={stat} className="rounded-full border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">{stat}</span>
              ))}
            </div>
          </div>
        </section>

        <div className="mx-auto mt-4 w-fit max-w-full rounded-full border border-slate-200/80 bg-slate-100/80 px-4 py-1.5 text-center text-xs text-slate-600">
          These are general scam patterns for awareness, not live or independently verified threat reports. VerifyFirst does not currently have a live threat-intelligence feed.
        </div>

        <section className="mt-9">
          <SectionHeading eyebrow="Scam patterns" title="Common Scams Right Now">
            Examples of tactics people may encounter. Check claims independently through an organisation’s official channels.
          </SectionHeading>
          <div className="mb-5" role="group" aria-label="Filter scam threats">
            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-sm">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-3.5 py-2 text-xs font-bold transition-all sm:text-sm ${
                    activeFilter === filter
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleScams.map(({ name, category, icon: Icon, risk, description, preview, sender, highlights, redFlags: flags, tactics, warningSigns, sampleId }) => (
              <article key={name} className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_8px_30px_rgb(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgb(37,99,235,0.12)]">
                <div className={`absolute inset-x-0 top-0 h-1 ${risk === 'Critical Risk' ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-amber-400 to-orange-500'}`} />
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">{category}</span>
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${risk === 'Critical Risk' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>{risk}</span>
                    </div>
                    <h3 className="mt-2 text-base font-bold leading-5 text-[#101D3A]">{name}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{description}</p>
                <div className="mt-4 rounded-xl border border-slate-200/90 bg-slate-900/[0.03] p-3.5 text-xs leading-5 text-slate-700">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-200/80 pb-2">
                    <span className="text-[11px] font-bold text-slate-800">{sender}</span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Spot the Trap</span>
                  </div>
                  <HighlightedPreview text={preview} highlights={highlights} />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {flags.map((flag) => (
                    <span key={flag} className="rounded-full border border-rose-100 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700">{flag}</span>
                  ))}
                </div>
                <button
                  type="button"
                  aria-expanded={openCard === name}
                  aria-controls={`tactics-${sampleId}`}
                  onClick={() => setOpenCard(openCard === name ? null : name)}
                  className="mt-4 flex w-full items-center justify-between border-t border-slate-100 pt-3 text-sm font-semibold text-slate-700"
                >
                  View Tactics &amp; Warning Signs
                  <ChevronDown className={`h-4 w-4 text-blue-600 transition-transform ${openCard === name ? 'rotate-180' : ''}`} />
                </button>
                {openCard === name && (
                  <dl id={`tactics-${sampleId}`} className="mt-3 space-y-3 border-t border-slate-100 pt-3 text-sm">
                    <div><dt className="font-semibold text-[#101D3A]">Common tactics</dt><dd className="mt-1 leading-5 text-slate-600">{tactics}</dd></div>
                    <div><dt className="font-semibold text-[#101D3A]">Warning signs</dt><dd className="mt-1 leading-5 text-slate-600">{warningSigns}</dd></div>
                  </dl>
                )}
                <button type="button" onClick={() => onTestSample?.(sampleId)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-600 hover:text-white">
                  Test Sample in Analyzer <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <SectionHeading eyebrow="What the scanner checks" title="Red Flags We Check">
            VerifyFirst uses configured text and URL patterns. A flag is a signal to review, not proof that something is fraudulent.
          </SectionHeading>
          <div className="grid gap-3 md:grid-cols-2">
            {redFlags.map(({ title, detail, icon: Icon, signal, triggers }) => (
              <article key={title} className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:shadow-md">
                <div className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#101D3A]">{title}</h3>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${signal === 'Critical Check' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>{signal}</span>
                    </div>
                    <p className="mt-2 text-sm leading-5 text-slate-600">{detail}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {triggers.map((trigger) => (
                        <span key={trigger} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700">“{trigger}”</span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md">
            <SectionHeading eyebrow="How it works" title="How VerifyFirst Detects Threats" />
            <div className="space-y-3">
              {[
                ['1', 'Submit or scan', 'Paste text, a link, sender details, or a QR/screenshot.'],
                ['2', 'Match warning signals', 'Built-in rules compare urgency, domains, credentials, and payment patterns.'],
                ['3', 'Review the risk', 'The resulting score summarizes signals; it is guidance, not a definitive verdict.'],
              ].map(([step, title, detail]) => (
                <div key={step} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">Step {step}</span>
                  <div><h3 className="text-sm font-bold text-[#101D3A]">{title}</h3><p className="mt-1 text-sm leading-5 text-slate-600">{detail}</p></div>
                </div>
              ))}
            </div>
          </article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:shadow-md">
            <SectionHeading eyebrow="Transparency" title="Threat Information Sources" />
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-100">
              {[
                ['Built-in rules', 'Pattern checks included in the backend and local fallback analyzer.'],
                ['Examples', 'Fictional, manually curated sample inputs for demonstrating scanner categories.'],
                ['External threat information', 'No verified feed or current incident source is connected.'],
              ].map(([label, detail]) => (
                <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[150px_1fr]"><strong className="text-sm text-[#101D3A]">{label}</strong><p className="text-sm leading-5 text-slate-600">{detail}</p></div>
              ))}
            </div>
            <p className="mt-4 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              Content on this page is general guidance, not a live list of confirmed active threats.
            </p>
          </article>
        </section>
      </main>
    </div>
  )
}
