export default function BrandLogo({ onHome }) {
  const content = (
    <>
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
    </>
  )

  return onHome
    ? <a href="/" onClick={(event) => { event.preventDefault(); onHome() }} aria-label="VerifyFirst home" className="flex items-center gap-3">{content}</a>
    : <div className="flex items-center gap-3">{content}</div>
}
