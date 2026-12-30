const navigationItems = [
  { id: 'analyzer', label: 'ANALYZER', href: '#analyzer' },
  { id: 'threat-intel', label: 'THREAT INTEL', href: '/threat-intel' },
  { id: 'about', label: 'ABOUT', href: '/about' },
]

export default function PrimaryNavigation({ activePage, onNavigate, mobile = false, variant = 'dark' }) {
  const layoutClass = mobile
    ? 'grid w-full grid-cols-3 gap-1'
    : 'flex items-center gap-1.5'
  const linkLayoutClass = mobile
    ? 'px-1.5 text-[9px] tracking-[.08em] sm:px-2'
    : 'px-3 py-2 text-[10px] tracking-[.13em] sm:px-3.5'

  return (
    <div className={layoutClass}>
      {navigationItems.map(({ id, label, href }) => {
        const active = activePage === id
        const stateClass = variant === 'light-emerald-teal'
          ? active
            ? 'border-[#0d746e] bg-gradient-to-r from-[#0f4c4c] to-[#0d746e] text-white shadow-sm'
            : 'border-transparent text-slate-600 hover:border-[#0d746e]/20 hover:bg-[#0d746e]/10 hover:text-[#0d746e]'
          : variant === 'light-sky-navy'
          ? active
            ? 'border-blue-900 bg-blue-900 text-white shadow-sm'
            : 'border-transparent text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-900'
          : variant === 'light-navy'
          ? active
            ? 'border-[#0f172a] bg-[#0f172a] text-white shadow-sm'
            : 'border-transparent text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0f172a]'
          : variant === 'light-violet'
          ? active
            ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
            : 'border-transparent text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700'
          : variant === 'light-teal'
          ? active
            ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
            : 'border-transparent text-slate-600 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700'
          : variant === 'light'
          ? active
            ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
            : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-blue-700'
          : active
            ? 'border-[#1C7F83] bg-[#10343B] text-[#65E3D0] shadow-[0_0_16px_rgba(45,212,191,0.16)]'
            : 'border-transparent text-slate-300 hover:border-[#245B62] hover:bg-[#102B34] hover:text-[#65E3D0]'

        return (
          <a
            key={id}
            href={href}
            onClick={(event) => onNavigate(id, event)}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg border py-2 font-bold transition duration-200 ${linkLayoutClass} ${stateClass}`}
          >
            {label}
          </a>
        )
      })}
    </div>
  )
}
