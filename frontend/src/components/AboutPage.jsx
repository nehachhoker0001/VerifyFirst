import {
  Activity, ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2, Globe2,
  Mail, MessageCircle, QrCode, Shield, ShieldAlert, ShieldCheck,
  Smartphone, Wallet,
} from 'lucide-react'
import PrimaryNavigation from './PrimaryNavigation'

const capabilities = [
  {
    title: 'URL & Website',
    description: 'Checks URL text for selected warning patterns, including shorteners, insecure transport, and some look-alike domains.',
    icon: Globe2,
  },
  {
    title: 'Email',
    description: 'Reviews sender, subject, and message text for configured urgency, credential, link, and sender-domain patterns.',
    icon: Mail,
  },
  {
    title: 'WhatsApp',
    description: 'Checks pasted messages for selected invite-link, money-claim, forwarding, and impersonation patterns.',
    icon: MessageCircle,
  },
  {
    title: 'Job & Internship',
    description: 'Looks for fee requests, some public email domains, unrealistic pay claims, and messaging-app hiring patterns.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'OTP & SMS',
    description: 'Checks text for code-sharing requests and selected account-pressure, link, and payment terms.',
    icon: Smartphone,
  },
  {
    title: 'QR & Screenshot',
    description: 'Decodes QR codes and extracts readable text from uploaded images for review in the scanner.',
    icon: QrCode,
  },
]

const challenges = [
  {
    title: 'Suspicious links',
    detail: 'Unexpected or look-alike URLs can lead to pages designed to collect sign-in or payment details.',
    icon: Globe2,
  },
  {
    title: 'Fake recruitment offers',
    detail: 'Fraudulent job and internship pitches may ask for fees or promise unrealistic pay.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Impersonation',
    detail: 'Messages may imitate a bank, company, service, or other familiar organisation.',
    icon: ShieldAlert,
  },
  {
    title: 'Requests for money or sensitive details',
    detail: 'Pressure to pay or share a code can make a suspicious request harder to assess.',
    icon: Wallet,
  },
]

const steps = [
  {
    number: '01',
    title: 'Submit the content',
    detail: 'Enter a link, message, email, or offer—or scan an image containing a QR code or text.',
    icon: Globe2,
  },
  {
    number: '02',
    title: 'Review warning signs',
    detail: 'VerifyFirst checks available content against the scanner’s built-in patterns.',
    icon: Shield,
  },
  {
    number: '03',
    title: 'Make an informed decision',
    detail: 'Review the risk assessment and independently verify important claims before acting.',
    icon: CheckCircle2,
  },
]

function AboutGlobe() {
  return (
    <div className="relative flex min-h-[250px] items-center justify-center md:min-h-[330px]" aria-hidden="true">
      <svg viewBox="0 0 360 330" className="h-[250px] w-full max-w-[360px] md:h-[310px]">
        <defs>
          <radialGradient id="aboutLightGlow">
            <stop stopColor="#0d9488" stopOpacity=".12" />
            <stop offset=".65" stopColor="#38bdf8" stopOpacity=".05" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="aboutLightRim" x1="80" y1="40" x2="280" y2="290">
            <stop stopColor="#0d9488" stopOpacity=".7" />
            <stop offset=".5" stopColor="#38bdf8" stopOpacity=".55" />
            <stop offset="1" stopColor="#0d9488" stopOpacity=".6" />
          </linearGradient>
        </defs>
        <circle cx="180" cy="158" r="145" fill="url(#aboutLightGlow)" />
        <ellipse cx="180" cy="158" rx="145" ry="51" transform="rotate(18 180 158)" fill="none" stroke="#38bdf8" strokeOpacity=".28" strokeWidth="1" />
        <ellipse cx="180" cy="158" rx="128" ry="38" transform="rotate(-22 180 158)" fill="none" stroke="#0d9488" strokeOpacity=".22" strokeWidth="1" strokeDasharray="2 8" />
        <circle cx="180" cy="158" r="97" fill="#ffffff" fillOpacity=".92" stroke="url(#aboutLightRim)" strokeWidth="1.7" />
        <g fill="none" stroke="#0d9488" strokeOpacity=".28" strokeWidth=".8">
          <ellipse cx="180" cy="158" rx="25" ry="96" />
          <ellipse cx="180" cy="158" rx="51" ry="96" />
          <ellipse cx="180" cy="158" rx="77" ry="96" />
          <ellipse cx="180" cy="158" rx="96" ry="24" />
          <ellipse cx="180" cy="158" rx="96" ry="49" />
          <ellipse cx="180" cy="158" rx="96" ry="74" />
          <path d="M91 125L119 108L145 125L171 101L202 117L235 98L267 119M92 166L121 151L149 169L180 148L210 168L239 149L270 164M106 204L137 190L166 208L195 187L224 205L253 191" />
        </g>
        <ellipse cx="180" cy="158" rx="137" ry="40" transform="rotate(-18 180 158)" fill="none" stroke="#38bdf8" strokeOpacity=".42" strokeWidth="1.2" strokeDasharray="2 7" />
        {[
          [119,108],[171,101],[235,98],[149,169],[180,148],[210,168],[195,187],[224,205],
        ].map(([cx, cy], index) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={index % 3 === 0 ? 3 : 2} fill={index % 2 === 0 ? '#0d9488' : '#38bdf8'} fillOpacity=".75" />
        ))}
        <path d="M140 43Q145 67 119 108M220 43Q215 68 235 98M180 284Q190 255 180 208" fill="none" stroke="#0d9488" strokeOpacity=".22" strokeWidth="1" />
        <circle cx="310" cy="116" r="3.5" fill="#38bdf8" fillOpacity=".7" />
        <circle cx="73" cy="120" r="1.8" fill="#0d9488" fillOpacity=".5" />
        <circle cx="270" cy="236" r="1.5" fill="#38bdf8" fillOpacity=".55" />
      </svg>

      <div className="absolute left-1 top-16 hidden rounded-xl border border-[#0d9488]/20 bg-white/90 px-3 py-2 shadow-md backdrop-blur-md sm:flex sm:items-center sm:gap-2">
        <ShieldAlert className="h-4 w-4 text-[#0d9488]" />
        <span><span className="block text-[9px] font-bold text-slate-800">THREAT DETECTED</span><span className="block text-[7px] text-slate-500">SIMULATED / NOT LIVE</span></span>
      </div>
      <div className="absolute right-0 top-4 hidden rounded-xl border border-sky-400/25 bg-white/90 px-3 py-2 shadow-md backdrop-blur-md sm:flex sm:items-center sm:gap-2">
        <ShieldCheck className="h-4 w-4 text-sky-600" />
        <span><span className="block text-[9px] font-bold text-slate-800">SECURE CONNECTION</span><span className="block text-[7px] text-slate-500">SIMULATED / NOT LIVE</span></span>
      </div>
      <div className="absolute bottom-1 right-3 hidden rounded-xl border border-[#0d9488]/20 bg-white/90 px-3 py-2 shadow-md backdrop-blur-md sm:flex sm:items-center sm:gap-2">
        <Activity className="h-4 w-4 text-[#0d9488]" />
        <span><span className="block text-[9px] font-bold text-slate-800">NETWORK ACTIVE</span><span className="block text-[7px] text-slate-500">SIMULATED / NOT LIVE</span></span>
      </div>
    </div>
  )
}

export default function AboutPage({ onHome, onNavigate }) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-700">
      <div className="about-light-network" aria-hidden="true">
        <div className="about-light-grid" />
        <span className="about-light-node about-light-node-one" />
        <span className="about-light-node about-light-node-two" />
        <span className="about-light-node about-light-node-three" />
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1160px] px-4 lg:px-6">
          <div className="grid min-h-16 grid-cols-[1fr_auto] items-center gap-3 py-2 md:grid-cols-[1fr_auto_1fr]">
            <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} className="text-base font-bold tracking-tight text-[#101D3A]">
              Verify<span className="text-[#2457D6]">First</span>
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="about" onNavigate={onNavigate} variant="light" />
            </nav>
            <button type="button" onClick={onHome} className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#101D3A] shadow-sm transition hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" /> Back to homepage
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="about" onNavigate={onNavigate} variant="light" mobile />
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        <section className="px-4 pb-8 pt-5 md:pb-12 md:pt-8">
          <div className="mx-auto grid max-w-[1160px] md:min-h-[390px] md:grid-cols-[1.08fr_.92fr]">
            <div className="relative z-10 flex flex-col justify-center px-2 py-10 md:px-8 md:py-14 lg:px-12">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#087F70]">
                <Shield className="h-4 w-4" /> Digital safety, made clearer
              </p>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#101D3A] sm:text-5xl">About VerifyFirst</h1>
              <p className="mt-3 text-xl font-semibold text-[#087F70]">Think Before You Trust.</p>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                VerifyFirst helps people review suspicious links, messages, emails, and job or internship offers by highlighting potential warning signs.
              </p>
            </div>
            <div className="relative z-10">
              <AboutGlobe />
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1160px] gap-5 px-4 py-10 md:grid-cols-[.72fr_1.28fr] md:gap-12 md:px-6 md:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#087F70]">Why we’re here</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#087F70]/20 bg-[#087F70]/10 text-[#087F70]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-[#101D3A] md:text-4xl">Our Mission</h2>
            </div>
          </div>
          <div className="border-l-2 border-[#087F70] pl-5 md:pl-8">
            <p className="max-w-3xl text-lg leading-8 text-slate-600">
              Our mission is to make digital spaces safer by helping people recognise potential scams, understand warning signs and make more informed decisions before trusting unknown links or offers.
            </p>
          </div>
        </section>

        <section className="px-4 py-12 md:py-16">
          <div className="mx-auto max-w-[1160px] rounded-2xl border border-slate-200/90 bg-white px-5 py-7 shadow-md md:px-8 md:py-9">
            <div className="mb-7 flex flex-col justify-between gap-3 md:mb-9 md:flex-row md:items-end">
              <div>
                <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.18em] text-[#087F70]">
                  <span className="h-px w-9 bg-[#087F70]" /> The scanner
                </p>
                <h2 className="mt-3 text-4xl font-bold tracking-tight text-[#101D3A] md:text-5xl">What We Do</h2>
              </div>
              <p className="max-w-xl text-sm leading-6 text-slate-600">
                Six ways to review suspicious content, using the warning patterns available in each scanner.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map(({ title, description, icon: Icon }) => (
                <article key={title} className="group min-h-[250px] rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-md">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-sky-700">
                    <Icon className="h-7 w-7 transition-transform duration-300 group-hover:scale-105" />
                  </span>
                  <h3 className="mt-6 text-lg font-bold text-[#101D3A]">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1160px] gap-8 px-4 py-12 md:grid-cols-2 md:items-stretch md:gap-12 md:px-6 md:py-16">
          <div className="flex flex-col justify-center rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#087F70]">The problem</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#101D3A] md:text-4xl">Why VerifyFirst?</h2>
            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600">
              Suspicious requests often borrow familiar names, create urgency, or ask for money and sensitive details. VerifyFirst aims to make the warning signs easier to review before you respond.
            </p>
            <div className="mt-7 flex items-center gap-3 border-t border-slate-200 pt-5 text-sm font-medium text-[#087F70]">
              <Shield className="h-5 w-5 shrink-0" /> Pause, review the signals, then verify independently.
            </div>
          </div>
          <div className="grid content-center gap-3">
            {challenges.map(({ title, detail, icon: Icon }) => (
              <article key={title} className="group flex gap-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div><h3 className="text-sm font-bold text-[#101D3A]">{title}</h3><p className="mt-1 text-sm leading-5 text-slate-600">{detail}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="px-4 py-12 md:py-16">
          <div className="mx-auto max-w-[1160px]">
            <div className="mb-8 text-center">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#087F70]">A straightforward process</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#101D3A] md:text-4xl">How It Works</h2>
            </div>
            <div className="relative grid gap-6 md:grid-cols-3">
              <div className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-gradient-to-r from-[#087F70]/30 via-sky-400/40 to-[#087F70]/30 md:block" />
              {steps.map(({ number, title, detail, icon: Icon }) => (
                <article key={number} className="relative z-10 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#087F70]/30 bg-white text-sm font-bold text-[#087F70] shadow-sm">{number}</span>
                  <span className="mx-auto mt-4 flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-3 text-base font-bold text-[#101D3A]">{title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-600">{detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
