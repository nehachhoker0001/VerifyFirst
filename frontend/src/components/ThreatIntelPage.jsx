import {
  ArrowLeft, Banknote, BriefcaseBusiness, CircleAlert, Gift, Globe2,
  KeyRound, Link2, ShieldAlert, TrendingUp, Wallet, Zap,
} from 'lucide-react'
import PrimaryNavigation from './PrimaryNavigation'

const scamPatterns = [
  {
    name: 'Fake Job & Internship Offers',
    category: 'Employment',
    icon: BriefcaseBusiness,
    accent: '#C8793D',
    description: 'Fraudulent recruiters use attractive roles or pay to collect fees or personal information.',
    tactics: 'Upfront registration or training fees, unusually high pay, and pressure to continue over messaging apps.',
    warningSigns: 'A fee is required to apply, the recruiter uses a personal email address, or the offer skips normal interviews.',
  },
  {
    name: 'Fake KYC and Bank Alerts',
    category: 'Account security',
    icon: Banknote,
    accent: '#3568C8',
    description: 'Messages impersonate a bank or service and claim an account will be blocked unless the recipient acts.',
    tactics: 'Urgent deadlines, links to look-alike sign-in pages, or requests for an OTP or other credentials.',
    warningSigns: 'Unexpected account warnings, requests to share a code, or a link that does not match the official domain.',
  },
  {
    name: 'Electricity Bill Scams',
    category: 'Payment request',
    icon: Zap,
    accent: '#C8793D',
    description: 'A message claims an electricity bill is overdue and threatens disconnection to prompt a quick payment.',
    tactics: 'Short deadlines, callback numbers, QR codes, or payment links sent outside the provider’s official channels.',
    warningSigns: 'Unexpected disconnection threats or payment instructions that cannot be confirmed through the provider’s official app or website.',
  },
  {
    name: 'Phishing Websites',
    category: 'Web links',
    icon: Globe2,
    accent: '#3568C8',
    description: 'A website imitates a trusted service to persuade visitors to enter sign-in or payment details.',
    tactics: 'Look-alike spellings, account-verification lures, URL shorteners, and insecure links.',
    warningSigns: 'Misspelled or unfamiliar domains, unexpected login requests, or links received in unsolicited messages.',
  },
  {
    name: 'WhatsApp Giveaway Scams',
    category: 'Messaging',
    icon: Gift,
    accent: '#27866F',
    description: 'A message promises a prize or reward to draw people into sharing details, paying a fee, or forwarding the message.',
    tactics: 'Fake winner announcements, limited-time claims, forwarding pressure, and suspicious invite or payment links.',
    warningSigns: 'You did not enter the giveaway, a fee is required to claim a prize, or the sender asks for a code or sensitive details.',
  },
  {
    name: 'Fake Investment Opportunities',
    category: 'Investment',
    icon: TrendingUp,
    accent: '#8060B5',
    description: 'A pitch promotes unusually high or guaranteed returns to encourage a quick deposit.',
    tactics: 'Promises of fixed profits, crypto or task-group pitches, and requests to deposit more to unlock returns.',
    warningSigns: 'Guaranteed returns, urgency, unclear company details, or pressure to transfer funds to an individual.',
  },
]

const redFlags = [
  {
    title: 'Suspicious or urgent language',
    detail: 'The scanner checks text for a set of urgency phrases such as “act now,” “final notice,” and account-suspension claims.',
    icon: CircleAlert,
    accent: '#C8793D',
  },
  {
    title: 'Look-alike or shortened URLs',
    detail: 'URL checks include known shorteners, selected look-alike brand patterns, suspicious text in domains, and missing HTTPS.',
    icon: Link2,
    accent: '#3568C8',
  },
  {
    title: 'Requests for OTPs, UPI PINs or passwords',
    detail: 'Text checks look for configured credential terms and, in the OTP & SMS mode, patterns asking someone to share a code. UPI PIN detection is not a dedicated check.',
    icon: KeyRound,
    accent: '#8060B5',
  },
  {
    title: 'Unexpected payment demands',
    detail: 'Rules look for selected payment, investment, prize, and upfront job-fee phrases; they do not verify a payment request with a provider.',
    icon: Wallet,
    accent: '#C8793D',
  },
  {
    title: 'Unverified recruiters and organisations',
    detail: 'Job and email checks can flag some public email domains, fee requests, and sender/domain mismatches. They do not independently verify an organisation.',
    icon: BriefcaseBusiness,
    accent: '#27866F',
  },
  {
    title: 'Mismatched domains and suspicious website behaviour',
    detail: 'URL analysis evaluates the submitted URL text only. It does not open the page, inspect its live behaviour, or check a domain-reputation feed.',
    icon: Globe2,
    accent: '#3568C8',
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

export default function ThreatIntelPage({ onHome, onNavigate }) {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[#1F2937]">
      <header className="sticky top-0 z-30 border-b border-[#1F2D40] bg-[#080F1D]">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-3 py-2 md:grid-cols-[1fr_auto_1fr]">
            <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-white">
              Verify<span className="text-[#65E3D0]">First</span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} />
            </nav>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-[#26364A] px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-[#142438] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to homepage
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="threat-intel" onNavigate={onNavigate} mobile />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-4 py-8 lg:px-6">
        <section className="rounded-[18px] bg-gradient-to-r from-[#101D3A] to-[#087F70] px-5 py-8 shadow-sm md:px-10 md:py-10">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.16em] text-[#D1FAE5]">
            <ShieldAlert className="h-4 w-4" />
            Threat awareness
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">Ongoing Threats</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-100">
            Stay informed about common scams, emerging fraud patterns and warning signs.
          </p>
        </section>

        <div className="mt-6 rounded-xl border border-[#D8E3F4] bg-[#F0F5FF] px-4 py-3 text-sm leading-6 text-[#334155]">
          These are general scam patterns for awareness, not live or independently verified threat reports. VerifyFirst does not currently have a live threat-intelligence feed.
        </div>

        <section className="mt-9">
          <SectionHeading eyebrow="Scam patterns" title="Common Scams Right Now">
            Examples of tactics people may encounter. Check claims independently through an organisation’s official channels.
          </SectionHeading>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {scamPatterns.map(({ name, category, icon: Icon, accent, description, tactics, warningSigns }) => (
              <article key={name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}18`, color: accent }}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide" style={{ color: accent, backgroundColor: `${accent}14` }}>{category}</span>
                    <h3 className="mt-1.5 text-base font-bold leading-5 text-[#101D3A]">{name}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{description}</p>
                <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                  <div>
                    <dt className="font-semibold text-[#101D3A]">Common tactics</dt>
                    <dd className="mt-1 leading-5 text-slate-600">{tactics}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#101D3A]">Warning signs</dt>
                    <dd className="mt-1 leading-5 text-slate-600">{warningSigns}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <SectionHeading eyebrow="What the scanner checks" title="Red Flags We Check">
            VerifyFirst uses configured text and URL patterns. A flag is a signal to review, not proof that something is fraudulent.
          </SectionHeading>
          <div className="grid gap-3 md:grid-cols-2">
            {redFlags.map(({ title, detail, icon: Icon, accent }) => (
              <article key={title} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color: accent }} />
                <div>
                  <h3 className="text-sm font-bold text-[#101D3A]">{title}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionHeading eyebrow="How it works" title="How VerifyFirst Detects Threats" />
            <p className="text-sm leading-6 text-slate-600">
              The scanner compares submitted text, sender details, or URL structure with built-in rules and adds weighted risk signals when patterns match. If the backend’s optional AI enrichment is configured, it may also provide an assessment of submitted content. Otherwise, the app uses its local fallback rules.
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              A score summarizes detected signals; it does not confirm a scam or guarantee that a low-risk result is safe. The scanner does not browse submitted sites or query a live reputation database.
            </p>
          </article>
          <article className="rounded-2xl border border-[#D8E3F4] bg-[#F0F5FF] p-5">
            <SectionHeading eyebrow="Transparency" title="Threat Information Sources" />
            <ul className="space-y-3 text-sm leading-6 text-slate-700">
              <li><strong className="text-[#101D3A]">Built-in rules:</strong> Pattern checks included in the backend and local fallback analyzer.</li>
              <li><strong className="text-[#101D3A]">Examples:</strong> Fictional, manually curated sample inputs for demonstrating scanner categories.</li>
              <li><strong className="text-[#101D3A]">External threat information:</strong> No verified external feed or current incident source is connected.</li>
            </ul>
            <p className="mt-4 border-t border-[#D8E3F4] pt-3 text-xs leading-5 text-slate-600">
              Content on this page is general guidance, not a live list of confirmed active threats.
            </p>
          </article>
        </section>
      </main>
    </div>
  )
}
