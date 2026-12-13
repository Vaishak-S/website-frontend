import { Link } from 'react-router-dom'
import Brand from './Brand'

const COLS: Record<string, string[]> = {
  Motorcycles: ['Adventure', 'Classic', 'Roadsters', 'Sport', 'Reviews', 'Offers'],
  'Get Started': ['Book Now', 'Check On Road Price', 'Exchange Your Vehicle', 'Finance Offers', 'Customize', 'Find Dealers', 'Enquire Now'],
  'For the Ride': ['Touring Experiences', 'Track Days', 'Epic Rides', 'Latest News', 'Careers'],
  Owners: ['TRIUNPH App', 'Service & Warranty', 'Your TRIUNPH'],
}

const SOCIAL = [
  { label: 'Facebook', d: 'M14 8h3V4h-3c-2.8 0-4 1.8-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5Z' },
  { label: 'X', d: 'M4 4h4.5l4 5.6L17 4h3l-6 7.6L20.5 20H16l-4.3-6L7 20H4l6.3-8Z' },
  { label: 'YouTube', d: 'M22 8.2c0-1.6-1.3-2.9-2.9-2.9C17 5 12 5 12 5s-5 0-7.1.3C3.3 5.3 2 6.6 2 8.2 1.8 10.8 1.8 13.2 2 15.8c0 1.6 1.3 2.9 2.9 2.9C7 19 12 19 12 19s5 0 7.1-.3c1.6 0 2.9-1.3 2.9-2.9.2-2.6.2-5 0-7.6ZM10 15V9l5 3Z' },
  { label: 'Instagram', d: 'M12 7.5A4.5 4.5 0 1 0 12 16.5 4.5 4.5 0 0 0 12 7.5Zm0 7.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6ZM17 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4V7a4 4 0 0 0-4-4Zm2.3 14A2.3 2.3 0 0 1 17 19.3H7A2.3 2.3 0 0 1 4.7 17V7A2.3 2.3 0 0 1 7 4.7h10A2.3 2.3 0 0 1 19.3 7Z' },
]

export default function Footer() {
  return (
    <footer className="bg-coal text-white">
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {Object.entries(COLS).map(([h, links]) => (
            <div key={h}>
              <h3 className="font-display font-semibold uppercase tracking-wider mb-4">{h}</h3>
              <ul className="lg:space-y-2 text-sm text-white/70">
                {links.map((l) => (
                  <li key={l}>
                    {l === 'Customize' ? (
                      <Link to="/configure/daytona-660" className="hover:text-white inline-block py-2.5 lg:py-0">{l}</Link>
                    ) : (
                      <a href="#" className="hover:text-white inline-block py-2.5 lg:py-0">{l}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex gap-4 mt-12">
          {SOCIAL.map((s) => (
            <a key={s.label} href="#" aria-label={s.label} className="h-9 w-9 rounded-full bg-white/10 hover:bg-brand flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d={s.d} /></svg>
            </a>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center gap-4 justify-between text-xs text-white/60">
          <div className="flex items-center gap-6">
            <Brand />
            <a href="#" className="hover:text-white inline-block py-2.5 lg:py-0">Contact Us</a>
            <a href="#" className="hover:text-white inline-block py-2.5 lg:py-0">Legal</a>
            <a href="#" className="hover:text-white inline-block py-2.5 lg:py-0">Privacy</a>
          </div>
          <p>© 2026 TRIUNPH Motorcycles</p>
        </div>
        <p className="mt-6 text-[11px] leading-relaxed text-white/45 max-w-4xl">
          Portfolio project by Vaishak S. TRIUNPH Motorcycles is a fictional brand. This site is not affiliated with,
          endorsed by or connected to Triumph Motorcycles Ltd. “Daytona” and other model names are trademarks of their
          respective owners and are used here only to describe the motorcycle being configured. Specifications are
          published figures; accessory prices other than the Akrapovič system are indicative demo values.
          Photography and film are the property of their respective owners (including Triumph Motorcycles Ltd) and are
          used here only in a private, non-commercial demo.
        </p>
      </div>
    </footer>
  )
}
