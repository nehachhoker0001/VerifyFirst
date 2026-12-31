import { useEffect, useRef } from 'react'
import {
  Activity, ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2, Compass, Globe2,
  Layers, Mail, MessageCircle, QrCode, Route, Shield, ShieldAlert,
  ShieldCheck, Smartphone, Wallet,
} from 'lucide-react'
import PrimaryNavigation from './PrimaryNavigation'

const capabilities = [
  {
    title: 'URL & Website',
    description: 'Checks URL text for selected warning patterns, including shorteners, insecure transport, and some look-alike domains.',
    icon: Globe2,
    accent: '#38BDF8',
  },
  {
    title: 'Email',
    description: 'Reviews sender, subject, and message text for configured urgency, credential, link, and sender-domain patterns.',
    icon: Mail,
    accent: '#6EC8EE',
  },
  {
    title: 'WhatsApp',
    description: 'Checks pasted messages for selected invite-link, money-claim, forwarding, and impersonation patterns.',
    icon: MessageCircle,
    accent: '#2DD4BF',
  },
  {
    title: 'Job & Internship',
    description: 'Looks for fee requests, some public email domains, unrealistic pay claims, and messaging-app hiring patterns.',
    icon: BriefcaseBusiness,
    accent: '#38BDF8',
  },
  {
    title: 'OTP & SMS',
    description: 'Checks text for code-sharing requests and selected account-pressure, link, and payment terms.',
    icon: Smartphone,
    accent: '#6EC8EE',
  },
  {
    title: 'QR & Screenshot',
    description: 'Decodes QR codes and extracts readable text from uploaded images for review in the scanner.',
    icon: QrCode,
    accent: '#2DD4BF',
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

const networkPath = 'M75 82L214 138L338 64L492 126L628 67L788 138L946 73L1082 127M128 294L255 226L412 309L552 230L708 306L858 224L1033 294M214 138L255 226M338 64L412 309M492 126L552 230M628 67L708 306M788 138L858 224M946 73L1033 294M40 488L186 414L330 522L482 438L632 542L785 452L940 526L1110 420M186 414L255 226M330 522L412 309M482 438L552 230M632 542L708 306M785 452L858 224M940 526L1033 294M80 782L242 684L390 796L544 694L702 806L856 702L1025 792L1135 688M242 684L330 522M390 796L482 438M544 694L632 542M702 806L785 452M856 702L940 526M1025 792L1110 420'

export default function AboutPage({ onHome, onNavigate }) {
  const timelineRef = useRef(null)

  useEffect(() => {
    const timeline = timelineRef.current
    if (!timeline || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const stepsToReveal = [...timeline.querySelectorAll('.about-timeline-step')]
    if (!stepsToReveal.length) return

    timeline.classList.add('about-timeline-observed')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.15 })

    stepsToReveal.forEach((step) => observer.observe(step))
    return () => {
      observer.disconnect()
      timeline.classList.remove('about-timeline-observed')
    }
  }, [])

  return (
    <div className="about-page w-full min-h-screen overflow-x-hidden text-white">
      <div className="about-wallpaper" aria-hidden="true">
        <div className="about-network">
          <svg viewBox="0 0 1160 900" preserveAspectRatio="none">
            <path d={networkPath} />
            <path className="about-network-flow" d={networkPath} />
            <circle cx="75" cy="82" r="3" /><circle cx="214" cy="138" r="3" />
            <circle cx="338" cy="64" r="3" /><circle cx="492" cy="126" r="3" />
            <circle cx="628" cy="67" r="3" /><circle cx="788" cy="138" r="3" />
            <circle cx="946" cy="73" r="3" /><circle cx="1082" cy="127" r="3" />
            <circle cx="128" cy="294" r="3" /><circle cx="255" cy="226" r="3" />
            <circle cx="412" cy="309" r="3" /><circle cx="552" cy="230" r="3" />
            <circle cx="708" cy="306" r="3" /><circle cx="858" cy="224" r="3" />
            <circle cx="1033" cy="294" r="3" /><circle cx="40" cy="488" r="3" />
            <circle cx="186" cy="414" r="3" /><circle cx="330" cy="522" r="3" />
            <circle cx="482" cy="438" r="3" /><circle cx="632" cy="542" r="3" />
            <circle cx="785" cy="452" r="3" /><circle cx="940" cy="526" r="3" />
            <circle cx="1110" cy="420" r="3" /><circle cx="80" cy="782" r="3" />
            <circle cx="242" cy="684" r="3" /><circle cx="390" cy="796" r="3" />
            <circle cx="544" cy="694" r="3" /><circle cx="702" cy="806" r="3" />
            <circle cx="856" cy="702" r="3" /><circle cx="1025" cy="792" r="3" />
            <circle cx="1135" cy="688" r="3" />
          </svg>
        </div>
        <div className="about-particles">
          <span className="about-particle" /><span className="about-particle" /><span className="about-particle" />
          <span className="about-particle" /><span className="about-particle" /><span className="about-particle" />
          <span className="about-particle" /><span className="about-particle" /><span className="about-particle" />
        </div>
        <div className="about-waves">
          <svg viewBox="0 0 1160 900" preserveAspectRatio="none">
            <path className="about-wave about-wave-one" d="M-30 730C140 686 216 759 370 722S600 670 754 714s250 56 436-6v192H-30z" />
            <path className="about-wave about-wave-two" d="M-30 803c163-46 240 25 391-4s230-56 382-12 251 47 447-12v123H-30z" />
          </svg>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-[#1F2D40] bg-[#080F1D]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 md:grid-cols-[1fr_auto_1fr] md:gap-3">
            <a
              href="/"
              onClick={(event) => { event.preventDefault(); onHome() }}
              aria-label="VerifyFirst home"
              className="flex items-center gap-3 no-underline"
            >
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
            </a>
            <nav className="hidden md:block" aria-label="Main navigation">
              <PrimaryNavigation activePage="about" onNavigate={onNavigate} />
            </nav>
            <button
              type="button"
              onClick={onHome}
              aria-label="Back to homepage"
              className="inline-flex items-center justify-self-end gap-2 rounded-lg border border-[#26364A] px-2 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-[#142438] hover:text-white sm:px-3"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to homepage</span>
            </button>
          </div>
          <nav className="pb-3 md:hidden" aria-label="Mobile navigation">
            <PrimaryNavigation activePage="about" onNavigate={onNavigate} mobile />
          </nav>
        </div>
      </header>

      <main>
        <section className="px-4 pb-8 pt-5 md:pb-12 md:pt-8">
          <div className="about-hero relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 md:min-h-[390px] lg:grid-cols-12">
            <div className="about-hero-content relative z-10 flex flex-col justify-center px-0 py-8 sm:px-2 md:py-10 lg:col-span-7 lg:px-6">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#9FE0CD]">
                <Shield className="h-4 w-4" />
                Digital safety, made clearer
              </p>
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl" style={{ letterSpacing: '-0.035em' }}>
                About VerifyFirst
              </h1>
              <p className="mt-3 text-xl font-semibold text-[#A7DCD1]">Think Before You Trust.</p>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-200">
                VerifyFirst helps people review suspicious links, messages, emails, and job or internship offers by highlighting potential warning signs.
              </p>
            </div>
            <div className="about-hero-art relative z-10 flex min-h-[220px] items-center justify-center md:min-h-[330px] lg:col-span-5" aria-hidden="true">
              <div className="about-globe-stage relative aspect-[12/11] w-full max-w-[320px] md:max-w-[360px]">
              <svg viewBox="0 0 360 330" className="absolute inset-0 h-full w-full">
                <defs>
                  <radialGradient id="aboutGlobeFill" cx="31%" cy="27%" r="78%">
                    <stop stopColor="#1B4D72" />
                    <stop offset=".48" stopColor="#0C2945" />
                    <stop offset="1" stopColor="#050D19" />
                  </radialGradient>
                  <radialGradient id="aboutGlobeGlow">
                    <stop stopColor="#35D6E8" stopOpacity=".2" />
                    <stop offset=".5" stopColor="#2878FF" stopOpacity=".08" />
                    <stop offset="1" stopColor="#2878FF" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="aboutGlobeSheen" cx="28%" cy="18%" r="85%">
                    <stop stopColor="#B8F4FF" stopOpacity=".16" />
                    <stop offset=".46" stopColor="#35D6E8" stopOpacity=".035" />
                    <stop offset="1" stopColor="#060D18" stopOpacity=".3" />
                  </radialGradient>
                  <linearGradient id="aboutGlobeRim" x1="86" y1="100" x2="273" y2="224" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#B8F4FF" stopOpacity=".75" />
                    <stop offset=".48" stopColor="#35D6E8" stopOpacity=".42" />
                    <stop offset="1" stopColor="#2878FF" stopOpacity=".62" />
                  </linearGradient>
                  <filter id="aboutGlobeAtmosphere" x="-35%" y="-35%" width="170%" height="170%">
                    <feGaussianBlur stdDeviation="11" />
                  </filter>
                  <filter id="aboutGlobeNodeGlow" x="-200%" y="-200%" width="500%" height="500%">
                    <feGaussianBlur stdDeviation="2.1" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <clipPath id="aboutGlobeClip">
                    <circle cx="180" cy="158" r="96" />
                  </clipPath>
                </defs>
                <ellipse cx="180" cy="268" rx="72" ry="12" fill="#020914" opacity=".56" filter="url(#aboutGlobeAtmosphere)" />
                <circle cx="180" cy="158" r="127" fill="url(#aboutGlobeGlow)" filter="url(#aboutGlobeAtmosphere)" />
                <ellipse className="about-globe-orbit-outer" cx="180" cy="158" rx="145" ry="51" transform="rotate(18 180 158)" fill="none" stroke="#2878FF" strokeOpacity=".3" strokeWidth="1" />
                <ellipse className="about-globe-orbit-back" cx="180" cy="158" rx="128" ry="38" transform="rotate(-22 180 158)" fill="none" stroke="#35D6E8" strokeOpacity=".32" strokeWidth="1" strokeDasharray="1 9" />
                <circle cx="180" cy="158" r="97" fill="url(#aboutGlobeFill)" stroke="url(#aboutGlobeRim)" strokeWidth="1.7" />
                <g className="about-globe-rotation" clipPath="url(#aboutGlobeClip)" fill="none" stroke="#35D6E8" strokeOpacity=".42" strokeWidth=".8">
                  <ellipse cx="180" cy="158" rx="25" ry="96" />
                  <ellipse cx="180" cy="158" rx="51" ry="96" />
                  <ellipse cx="180" cy="158" rx="77" ry="96" />
                  <ellipse cx="180" cy="158" rx="96" ry="24" />
                  <ellipse cx="180" cy="158" rx="96" ry="49" />
                  <ellipse cx="180" cy="158" rx="96" ry="74" />
                  <path className="about-globe-connections" d="M91 125L119 108L145 125L171 101L202 117L235 98L267 119M92 166L121 151L149 169L180 148L210 168L239 149L270 164M106 204L137 190L166 208L195 187L224 205L253 191M119 108L121 151M145 125L149 169M171 101L180 148L166 208M202 117L210 168L195 187M235 98L239 149L224 205M121 151L137 190M239 149L253 191" />
                  <path className="about-globe-signal" d="M91 125L119 108L145 125L171 101L202 117L235 98L267 119M92 166L121 151L149 169L180 148L210 168L239 149L270 164M106 204L137 190L166 208L195 187L224 205L253 191" />
                  <circle className="about-globe-node about-globe-node-pulse" cx="119" cy="108" r="2.6" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                  <circle className="about-globe-node" cx="145" cy="125" r="1.8" fill="#35D6E8" />
                  <circle className="about-globe-node about-globe-node-pulse" cx="171" cy="101" r="3.1" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                  <circle className="about-globe-node" cx="202" cy="117" r="2" fill="#35D6E8" />
                  <circle className="about-globe-node about-globe-node-pulse" cx="235" cy="98" r="2.5" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                  <circle className="about-globe-node" cx="121" cy="151" r="2.1" fill="#35D6E8" />
                  <circle className="about-globe-node about-globe-node-pulse" cx="149" cy="169" r="3.3" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                  <circle className="about-globe-node" cx="180" cy="148" r="2.3" fill="#35D6E8" />
                  <circle className="about-globe-node about-globe-node-pulse" cx="210" cy="168" r="2.8" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                  <circle className="about-globe-node" cx="239" cy="149" r="1.8" fill="#35D6E8" />
                  <circle className="about-globe-node" cx="137" cy="190" r="2" fill="#35D6E8" />
                  <circle className="about-globe-node about-globe-node-pulse" cx="195" cy="187" r="2.6" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                  <circle className="about-globe-node" cx="224" cy="205" r="1.8" fill="#35D6E8" />
                </g>
                <circle cx="180" cy="158" r="96" fill="url(#aboutGlobeSheen)" stroke="#B8F4FF" strokeOpacity=".2" strokeWidth=".7" />
                <path d="M112 98A96 96 0 0 1 232 89" fill="none" stroke="#B8F4FF" strokeOpacity=".3" strokeWidth="1.2" />
                <ellipse className="about-globe-orbit about-globe-orbit-rotate" cx="180" cy="158" rx="137" ry="40" transform="rotate(-18 180 158)" fill="none" stroke="#35D6E8" strokeOpacity=".56" strokeWidth="1.2" strokeDasharray="2 7" />
                <ellipse className="about-globe-orbit-two" cx="180" cy="158" rx="148" ry="58" transform="rotate(21 180 158)" fill="none" stroke="#2878FF" strokeOpacity=".32" strokeWidth="1" strokeDasharray="20 12 2 12" />
                <path className="about-globe-status-link" d="M140 43Q145 67 119 108M220 43Q215 68 235 98M180 284Q190 255 180 208" />
                <path className="about-globe-status-flow about-globe-status-flow-threat" d="M140 43Q145 67 119 108" />
                <path className="about-globe-status-flow about-globe-status-flow-secure" d="M220 43Q215 68 235 98" />
                <path className="about-globe-status-flow about-globe-status-flow-network" d="M180 284Q190 255 180 208" />
                <circle className="about-globe-satellite" cx="310" cy="116" r="3.5" fill="#B8F4FF" filter="url(#aboutGlobeNodeGlow)" />
                <circle className="about-globe-particle about-globe-particle-one" cx="73" cy="120" r="1.8" fill="#35D6E8" />
                <circle className="about-globe-particle about-globe-particle-two" cx="270" cy="236" r="1.5" fill="#B8F4FF" />
                <circle className="about-globe-particle about-globe-particle-three" cx="99" cy="239" r="1.4" fill="#2878FF" />
              </svg>
              <div className="about-globe-status about-globe-status-threat">
                <ShieldAlert className="about-globe-status-icon" aria-hidden="true" />
                <span className="about-globe-status-copy">
                  <span className="about-globe-status-label">THREAT DETECTED</span>
                  <span className="about-globe-status-note">SIMULATED / NOT LIVE</span>
                </span>
                <span className="about-globe-status-dot" aria-hidden="true" />
              </div>
              <div className="about-globe-status about-globe-status-secure">
                <ShieldCheck className="about-globe-status-icon" aria-hidden="true" />
                <span className="about-globe-status-copy">
                  <span className="about-globe-status-label">SECURE CONNECTION</span>
                  <span className="about-globe-status-note">SIMULATED / NOT LIVE</span>
                </span>
                <span className="about-globe-status-dot" aria-hidden="true" />
              </div>
              <div className="about-globe-status about-globe-status-network">
                <Activity className="about-globe-status-icon" aria-hidden="true" />
                <span className="about-globe-status-copy">
                  <span className="about-globe-status-label">NETWORK ACTIVE</span>
                  <span className="about-globe-status-note">SIMULATED / NOT LIVE</span>
                </span>
                <span className="about-globe-status-dot" aria-hidden="true" />
              </div>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full border border-white/10 md:hidden" />
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 md:grid-cols-[.72fr_1.28fr] md:gap-12 lg:px-8 md:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#80D6C1]">Why we’re here</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">Our Mission</h2>
            </div>
          </div>
          <div className="border-l-2 border-[#A7DCD1] pl-5 md:pl-8">
            <p className="max-w-3xl text-lg leading-8 text-slate-300">
              Our mission is to make digital spaces safer by helping people recognise potential scams, understand warning signs and make more informed decisions before trusting unknown links or offers.
            </p>
          </div>
        </section>

        <section className="px-4 py-12 md:py-16">
          <div className="mx-auto max-w-7xl rounded-2xl border border-sky-400/25 bg-[#111f33]/90 px-5 py-7 shadow-lg shadow-black/30 transition-all duration-300 hover:bg-[#162842] sm:px-6 md:px-8 md:py-9">
            <div className="mb-7 flex flex-col justify-between gap-3 md:mb-9 md:flex-row md:items-end">
              <div>
                <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.18em] text-[#80D6C1]">
                  <span className="h-px w-9 bg-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.7)]" />
                  The scanner
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                    <Layers className="h-5 w-5" />
                  </span>
                  <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">What We Do</h2>
                </div>
              </div>
              <p className="max-w-xl text-sm leading-6 text-[#cbd5e1]">
                Six ways to review suspicious content, using the warning patterns available in each scanner.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map(({ title, description, icon: Icon, accent }) => (
                <article key={title} className="about-feature-card group relative flex min-h-[250px] flex-col overflow-hidden rounded-2xl border border-sky-400/25 bg-[#111f33]/90 p-6 shadow-lg shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-sky-300/50 hover:bg-[#162842] hover:shadow-[0_0_26px_rgba(56,189,248,0.12)]">
                  <div className="flex items-start justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                      <Icon className="h-7 w-7 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3" aria-hidden="true" />
                    </span>
                    <span className="mt-1 h-1 w-9 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 text-lg font-bold leading-6 text-[#f8fafc]">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#cbd5e1]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:items-stretch md:gap-12 lg:px-8 md:py-16">
          <div className="flex flex-col justify-center rounded-2xl border border-sky-400/25 bg-[#111f33]/90 p-6 text-white shadow-lg shadow-black/30 transition-all duration-300 hover:bg-[#162842] md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9FE0CD]">The problem</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#f8fafc] md:text-4xl">Why VerifyFirst?</h2>
            <p className="mt-4 max-w-lg text-sm leading-6 text-[#cbd5e1]">
              Suspicious requests often borrow familiar names, create urgency, or ask for money and sensitive details. VerifyFirst aims to make the warning signs easier to review before you respond.
            </p>
            <div className="mt-7 flex items-center gap-3 border-t border-white/15 pt-5 text-sm font-medium text-[#D1FAE5]">
              <Shield className="h-5 w-5 shrink-0" />
              Pause, review the signals, then verify independently.
            </div>
          </div>
          <div className="grid content-center gap-2">
            {challenges.map(({ title, detail, icon: Icon }) => (
              <article key={title} className="group flex gap-4 rounded-2xl border border-sky-400/25 bg-[#111f33]/90 p-4 shadow-lg shadow-black/30 transition-all duration-300 hover:bg-[#162842]">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                  <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-105" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#f8fafc]">{title}</h3>
                  <p className="mt-1 text-sm leading-5 text-[#cbd5e1]">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="px-4 py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#80D6C1]">A straightforward process</p>
              <div className="mt-3 flex items-center justify-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                  <Route className="h-5 w-5" />
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">How It Works</h2>
              </div>
            </div>
            <div className="about-timeline relative" ref={timelineRef}>
              <div className="about-timeline-track" aria-hidden="true">
                <span className="about-timeline-beam" />
              </div>
              <ol className="relative grid gap-4 md:grid-cols-3 md:gap-6">
                {steps.map(({ number, title, detail, icon: Icon }) => (
                  <li key={number} className="about-timeline-step group relative rounded-2xl border border-sky-400/25 bg-[#111f33]/90 p-5 shadow-lg shadow-black/30 transition-all duration-300 hover:bg-[#162842] md:min-h-[205px] md:p-6">
                    <div className="about-timeline-node relative z-10 flex items-center gap-3 md:flex-col md:justify-center md:gap-2">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-sky-300/50 bg-sky-400/10 text-sm font-bold tracking-wider text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.12)]">
                        {number}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                          <Icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                        </span>
                        <span className="text-xs font-bold tracking-[.14em] text-[#80D6C1]">STEP {number}</span>
                      </div>
                    </div>
                    <h3 className="mt-5 text-base font-bold text-[#f8fafc]">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#cbd5e1]">{detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 md:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#80D6C1]">Our principles</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                <Compass className="h-5 w-5" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-white">Our Approach</h2>
            </div>
            <p className="mt-4 max-w-4xl text-sm leading-6 text-slate-300 md:text-base">
              VerifyFirst highlights potential warning signs in submitted content and provides an indicative risk assessment. It is a guide for making informed decisions—not a definitive finding—and should be combined with independent verification through official channels.
            </p>
          </div>
        </section>

        <section className="px-4 pb-10 md:pb-14">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-sky-400/25 bg-[#111f33]/90 px-6 py-10 text-center shadow-lg shadow-black/30 transition-all duration-300 hover:bg-[#162842] md:px-10 md:py-14">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9FE0CD]">Verify with care</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#f8fafc] md:text-4xl">Think Before You Trust.</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#cbd5e1] md:text-base">
              Take a moment to verify before you click, respond or share information.
            </p>
            <button
              type="button"
              onClick={onHome}
              className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2457D6] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1D46B8]"
            >
              Start Scanning <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
