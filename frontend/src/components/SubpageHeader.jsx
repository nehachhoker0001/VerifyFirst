import { useState } from 'react'
import { ArrowLeft, Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'
import PrimaryNavigation from './PrimaryNavigation'

export default function SubpageHeader({ activePage, onHome, onNavigate }) {
  const [mobileNav, setMobileNav] = useState(false)
  const mobileNavigationId = 'subpage-mobile-navigation'

  function handleNavigate(page, event) {
    setMobileNav(false)
    onNavigate(page, event)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#1F2D40] bg-[#080F1D]">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-4 lg:px-6">
        <BrandLogo onHome={onHome} />
        <div className="hidden items-center gap-5 md:flex">
          <nav aria-label="Main navigation">
            <PrimaryNavigation activePage={activePage} onNavigate={handleNavigate} />
          </nav>
          <button
            type="button"
            onClick={onHome}
            className="inline-flex items-center gap-2 rounded-lg border border-[#26364A] px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-[#142438] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to homepage
          </button>
        </div>
        <button
          type="button"
          onClick={() => setMobileNav((open) => !open)}
          aria-expanded={mobileNav}
          aria-controls={mobileNavigationId}
          aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'}
          className="rounded-lg p-2 text-slate-300 transition hover:bg-[#142438] hover:text-white md:hidden"
        >
          {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileNav && (
        <div id={mobileNavigationId} className="border-t border-[#1F2D40] bg-[#080F1D] px-4 pb-4 md:hidden">
          <nav className="py-2" aria-label="Mobile navigation">
            <PrimaryNavigation activePage={activePage} onNavigate={handleNavigate} mobile />
          </nav>
          <button
            type="button"
            onClick={onHome}
            className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#26364A] px-3 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-[#142438] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to homepage
          </button>
        </div>
      )}
    </header>
  )
}
