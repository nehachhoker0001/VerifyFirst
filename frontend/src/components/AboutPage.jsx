import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, Globe2, Mail, MessageCircle,
  QrCode, Shield, ShieldAlert, Smartphone, Wallet,
} from 'lucide-react'

const capabilities = [
  {
    title: 'URL & Website Analysis',
    description: 'Checks a submitted URL for configured warning patterns such as insecure transport, known shorteners, selected look-alike domains, and account-verification lures.',
    icon: Globe2,
    accent: '#3568C8',
  },
  {
    title: 'Email Scam Detection',
    description: 'Reviews sender, subject, and message text for selected urgency, credential, link, and sender-domain warning signs.',
    icon: Mail,
    accent: '#8060B5',
  },
  {
    title: 'WhatsApp Message Analysis',
    description: 'Checks pasted message text for patterns such as prize or investment claims, invite links, forwarding pressure, and possible impersonation.',
    icon: MessageCircle,
    accent: '#27866F',
  },
  {
    title: 'Job & Internship Scam Detection',
    description: 'Looks for selected signals including upfront fees, public email domains, unusually high pay claims, and messaging-app hiring patterns.',
    icon: BriefcaseBusiness,
    accent: '#C8793D',
  },
  {
    title: 'OTP & SMS Analysis',
    description: 'Reviews message text for code-sharing requests, account-block or KYC pressure, and selected payment or shortened-link patterns.',
    icon: Smartphone,
    accent: '#3568C8',
  },
  {
    title: 'QR Code & Screenshot Analysis',
    description: 'Decodes QR codes and extracts readable text from uploaded images so the content can be reviewed in the scanner.',
    icon: QrCode,
    accent: '#27866F',
  },
]

const challenges = [
  {
    title: 'Suspicious links and messages',
    detail: 'Unexpected links and urgent messages can make it difficult to judge what is trustworthy.',
    icon: Globe2,
    accent: '#3568C8',
  },
  {
    title: 'Fake recruitment offers',
    detail: 'Fraudulent job and internship offers may use fees, unrealistic promises, or misleading recruiter details.',
    icon: BriefcaseBusiness,
    accent: '#C8793D',
  },
  {
    title: 'Impersonation',
    detail: 'Scammers may pretend to represent a bank, company, service, or trusted organisation.',
    icon: ShieldAlert,
    accent: '#8060B5',
  },
  {
    title: 'Requests for money or sensitive details',
    detail: 'A message may pressure people to pay, share a one-time code, or disclose other sensitive information.',
    icon: Wallet,
    accent: '#27866F',
  },
]

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mb-5">
      {eyebrow && <p className="text-xs font-bold uppercase tracking-[.16em] text-[#00f3ff]">{eyebrow}</p>}
      <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-100 md:text-2xl">{title}</h2>
      {children && <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{children}</p>}
    </div>
  )
}

export default function AboutPage({ onHome }) {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-slate-300">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 lg:px-6">
          <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-[#101D3A]">
            Verify<span className="text-[#2457D6]">First</span>
          </a>
          <button
            type="button"
            onClick={onHome}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#101D3A] shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to homepage
          </button>
        </div>
      </header>

      <main className="about-cyber-section relative isolate overflow-hidden px-4 py-8 lg:px-6">
        <div className="about-cyber-motion" aria-hidden="true">
          <div className="about-cyber-grid" />
          <div className="about-cyber-orb about-cyber-orb-cyan" />
          <div className="about-cyber-orb about-cyber-orb-green" />
        </div>
        <div className="relative z-[1] mx-auto max-w-[1160px]">
        <section className="about-glass-panel rounded-[18px] px-5 py-9 md:px-10 md:py-12">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.16em] text-[#00f3ff]">
            <Shield className="h-4 w-4" />
            Digital safety, made clearer
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">About VerifyFirst</h1>
          <p className="mt-2 text-lg font-semibold text-[#00ff88]">Think Before You Trust.</p>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
            VerifyFirst is a digital safety platform designed to help users identify suspicious links, messages, emails and fraudulent job or internship opportunities.
          </p>
        </section>

        <section className="about-glass-panel mt-9 rounded-2xl p-5 md:p-7">
          <SectionHeading eyebrow="Why we’re here" title="Our Mission" />
          <p className="max-w-4xl text-base leading-7 text-slate-300">
            Our mission is to make digital spaces safer by helping people recognise potential scams, understand warning signs and make more informed decisions before trusting unknown links or offers.
          </p>
        </section>

        <section className="mt-10">
          <SectionHeading eyebrow="Scanner capabilities" title="What We Do">
            Each scanner applies its implemented rules to the content provided. Results are signals to consider, not a guarantee or independent verification.
          </SectionHeading>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {capabilities.map(({ title, description, icon: Icon, accent }) => (
              <article key={title} className="about-glass-card rounded-2xl p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: 'rgba(0, 243, 255, 0.10)', color: '#00f3ff' }}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold leading-6 text-slate-100">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <SectionHeading eyebrow="The challenge" title="Why VerifyFirst?">
            Digital scams can combine familiar names, urgent messages, and requests that are hard to assess at a glance. VerifyFirst aims to make potential warning signs easier to notice before you act.
          </SectionHeading>
          <div className="grid gap-3 sm:grid-cols-2">
            {challenges.map(({ title, detail, icon: Icon, accent }) => (
              <article key={title} className="about-glass-card flex gap-3 rounded-xl p-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#00ff88]" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100">{title}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-300">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-glass-panel mt-10 rounded-2xl p-5 md:p-7">
          <SectionHeading eyebrow="Our principles" title="Our Approach" />
          <p className="max-w-4xl text-sm leading-6 text-slate-300 md:text-base">
            VerifyFirst examines available warning signs in the submitted text, sender details, or URL and provides a risk assessment to help people make informed decisions. The assessment is indicative—not a definitive finding—and should not replace independent verification through an organisation’s official channels.
          </p>
        </section>

        <section className="about-glass-panel mt-10 rounded-[18px] px-5 py-8 text-center md:px-10 md:py-10">
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">Stay Alert. Stay Informed. Stay Safe.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Review suspicious links and messages, then verify important claims independently.
          </p>
          <button
            type="button"
            onClick={onHome}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2457D6] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D46B8]"
          >
            Start Scanning <ArrowRight className="h-4 w-4" />
          </button>
        </section>
        </div>
      </main>
    </div>
  )
}
