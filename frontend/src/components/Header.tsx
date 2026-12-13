import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Brand from './Brand'
import { useEnquire } from './EnquireModal'

const MODEL_BASE = '/motorcycles/sport/daytona-660'

const RANGE: Record<string, string[]> = {
  Sport: ['Daytona 660', 'Track Edition'],
  Roadsters: ['Street 660', 'Street 800 RS', 'Speed 400'],
  Adventure: ['Tiger Sport 660', 'Tiger 900', 'Scrambler 400 X'],
  Classic: ['Bonneville T120', 'Speed Twin 900', 'Thruxton RS'],
}

function MegaMenu({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute left-0 right-0 top-full bg-coal text-white border-t border-white/10 shadow-2xl fade-up" onMouseLeave={onClose}>
      <div className="mx-auto max-w-7xl grid grid-cols-2 md:grid-cols-4 gap-8 px-6 py-8">
        {Object.entries(RANGE).map(([family, models]) => (
          <div key={family}>
            <p className="h-display text-lg text-white/60 mb-3">{family}</p>
            <ul className="space-y-2">
              {models.map((m) => (
                <li key={m}>
                  {m === 'Daytona 660' ? (
                    <Link to={MODEL_BASE} onClick={onClose} className="hover:text-brand">{m}</Link>
                  ) : (
                    <span className="text-white/40 cursor-not-allowed" title="Demo: only the Daytona 660 is built out">{m}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SiteHeader() {
  const [mega, setMega] = useState(false)
  const [mobile, setMobile] = useState(false)
  const nav = ['Motorcycles', 'Accessories', 'Clothing', 'Owners', 'Discover', 'Experiences']

  return (
    <div className="relative z-40">
      {/* utility bar */}
      <div className="bg-[#2b2b2b] text-white text-[13px]">
        <div className="mx-auto max-w-7xl flex justify-end items-center gap-5 px-6 h-8">
          <a href="#dealer" className="hover:underline hidden sm:inline">Dealer</a>
          <Link to="/configure/daytona-660" className="hover:underline hidden sm:inline">Customize</Link>
          <a href="#finance" className="hover:underline hidden sm:inline">Finance Offers</a>
          <a href="#book" className="hover:underline hidden sm:inline">Book Now</a>
          <span className="flex items-center gap-1">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" /></svg>
            INDIA <span className="text-[10px]">▾</span>
          </span>
        </div>
      </div>

      {/* main nav */}
      <div className="bg-black text-white">
        <div className="mx-auto max-w-7xl flex items-center h-16 px-6 gap-10">
          <Link to={MODEL_BASE} aria-label="TRIUMPH home" className="py-3"><Brand /></Link>
          <nav className="hidden lg:flex gap-7 text-[14px] font-medium uppercase tracking-wide" aria-label="Main navigation">
            {nav.map((n) =>
              n === 'Motorcycles' ? (
                <button key={n} onMouseEnter={() => setMega(true)} onClick={() => setMega((m) => !m)} className={`uppercase hover:text-white/70 ${mega ? 'text-brand' : ''}`}>
                  {n}
                </button>
              ) : n === 'Accessories' ? (
                <Link key={n} to={`${MODEL_BASE}/accessories`} className="hover:text-white/70">{n}</Link>
              ) : (
                <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-white/70">{n}</a>
              ),
            )}
          </nav>
          <button className="lg:hidden ml-auto p-2 -mr-2" aria-label="Toggle navigation" onClick={() => setMobile((m) => !m)}>
            <svg viewBox="0 0 24 24" className="h-7 w-7" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
        </div>
        {mega && <MegaMenu onClose={() => setMega(false)} />}
        {mobile && (
          <div className="lg:hidden border-t border-white/10 px-6 py-4 space-y-3 uppercase text-sm">
            {nav.map((n) => (
              <Link key={n} to={n === 'Accessories' ? `${MODEL_BASE}/accessories` : MODEL_BASE} className="block" onClick={() => setMobile(false)}>
                {n}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ModelNav() {
  const { open } = useEnquire()
  const tabsRef = useRef<HTMLUListElement>(null)
  const { pathname } = useLocation()
  // phones: keep the active tab visible in the scrollable tab row
  useEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>('[aria-current="page"]')
    if (el && tabsRef.current) tabsRef.current.scrollLeft = el.offsetLeft - 16
  }, [pathname])
  const links = [
    { to: MODEL_BASE, label: 'Overview', end: true },
    { to: `${MODEL_BASE}/in-detail`, label: 'In Detail' },
    { to: `${MODEL_BASE}/accessories`, label: 'Accessories' },
    { to: `${MODEL_BASE}/offers`, label: 'Latest Offers' },
    { to: `${MODEL_BASE}/race-kit`, label: 'Race Kit' },
  ]
  return (
    <div className="sticky top-0 z-30 bg-white shadow-[0_1px_0_#e5e5e5]">
      <div className="mx-auto max-w-7xl flex items-center gap-8 px-6 h-14">
        <h3 className="font-display font-bold italic text-brand text-xl tracking-wide whitespace-nowrap">DAYTONA 660</h3>
        <ul className="hidden md:flex gap-6 text-[13px] font-medium uppercase overflow-x-auto no-scrollbar">
          {links.map((l) => (
            <li key={l.label}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `py-4 border-b-[3px] block whitespace-nowrap ${isActive ? 'border-brand text-coal' : 'border-transparent text-ink/80 hover:text-coal'}`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-4">
          <Link to="/configure/daytona-660" className="hidden sm:inline font-display font-semibold uppercase text-sm tracking-wider chev">Customize</Link>
          <button onClick={() => open()} className="btn-red !py-2.5">Enquire Now</button>
        </div>
      </div>
      {/* phones: the same model tabs as a horizontally scrollable row */}
      <ul ref={tabsRef} className="md:hidden relative flex justify-between gap-3 overflow-x-auto no-scrollbar px-4 h-12 border-t border-black/10 text-[11px] font-medium uppercase">
        {links.map((l) => (
          <li key={l.label} className="shrink-0 h-full">
            <NavLink
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `h-full flex items-center border-b-[3px] whitespace-nowrap ${isActive ? 'border-brand text-coal' : 'border-transparent text-ink/80'}`
              }
            >
              {l.label.replace('Latest ', '')}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
