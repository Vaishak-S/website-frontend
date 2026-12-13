import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FeatureCarousel from '../components/FeatureCarousel'
import PhotoBike from '../components/PhotoBike'
import { inr } from '../lib/api'
import { IMG, srcSet } from '../lib/media'
import { useCatalogue } from '../lib/useCatalogue'


export function Breadcrumb({ items, light = true }: { items: [string, string?][]; light?: boolean }) {
  return (
    <ol className={`flex items-center gap-2 text-[12px] uppercase tracking-wider ${light ? 'text-white/90' : 'text-ink/70'}`}>
      <li><Link to="/motorcycles/sport/daytona-660" aria-label="Home">⌂</Link></li>
      {items.map(([label, to]) => (
        <li key={label} className="flex items-center gap-2">
          <span>›</span>
          {to ? <Link to={to} className="hover:underline">{label}</Link> : <span>{label}</span>}
        </li>
      ))}
    </ol>
  )
}

/** Fades/slides children in when they scroll into view. */
export function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`transition-all duration-1000 ease-out ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

function Hero() {
  return (
    <section className="relative h-[calc(100vh-152px)] min-h-[560px] overflow-hidden bg-black">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={IMG.heroLoop}
        poster={IMG.neonPair}
        autoPlay muted loop playsInline preload="auto"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
      <div className="relative mx-auto max-w-7xl px-6 pt-6">
        <Breadcrumb items={[['Bikes'], ['Sport'], ['Daytona 660']]} />
      </div>
      <h2 className="absolute inset-x-0 bottom-[14%] text-center h-display text-white text-6xl md:text-[110px] tracking-wide drop-shadow-[0_6px_30px_rgba(0,0,0,.6)] fade-up">
        DAYTONA 660
      </h2>
      <a href="#game-on" className="absolute left-1/2 -translate-x-1/2 bottom-6 text-white/80 text-2xl animate-bounce" aria-label="Scroll down">⌄</a>
    </section>
  )
}

function Intro() {
  return (
    <section id="game-on" className="relative bg-black text-white overflow-hidden">
      <img src={IMG.neonPair} srcSet={srcSet('photo-neon-wall-two-bikes-night')} sizes="100vw" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/70 to-black" />
      <Reveal className="relative mx-auto max-w-4xl px-6 py-28 text-center">
        <h2 className="h-display text-6xl md:text-8xl mb-5">Game On</h2>
        <p className="font-display text-2xl uppercase tracking-wider text-white/85 mb-6">Sporting DNA with a fresh attitude.</p>
        <p className="text-white/75 leading-relaxed text-lg">
          Clean lines, easy agility and focused sports handling, matched to a thrilling triple engine for pure enjoyment.
          The Daytona 660 is built to take on any road.
        </p>
        <h3 className="h-display text-2xl mt-12 text-brand">New Rules Apply</h3>
      </Reveal>
    </section>
  )
}

function Film() {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  return (
    <section className="bg-black pb-20">
      <Reveal className="mx-auto max-w-7xl px-6">
        <div className="relative aspect-video overflow-hidden bg-black group">
          <video
            ref={ref}
            src={IMG.film}
            poster={IMG.filmTitle}
            controls={playing}
            playsInline
            preload="none"
            className="absolute inset-0 h-full w-full object-cover"
            onEnded={() => setPlaying(false)}
          />
          {!playing && (
            <button
              className="absolute inset-0 flex items-center justify-center"
              onClick={() => { setPlaying(true); ref.current?.play() }}
              aria-label="Play film"
            >
              <span className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition" />
              <span className="relative h-24 w-24 rounded-full border-2 border-white/90 text-white flex items-center justify-center text-3xl backdrop-blur-sm group-hover:scale-110 transition">▶</span>
              <span className="absolute left-8 bottom-6 text-left text-white">
                <span className="block h-display text-3xl">Daytona 660 · Night</span>
                <span className="text-white/70 text-sm">Watch the film</span>
              </span>
            </button>
          )}
        </div>
      </Reveal>
    </section>
  )
}

function DetailGallery() {
  const tiles = [
    { img: IMG.filmHeadlight, title: 'Signature lighting', body: 'Twin LED headlights with a sharp DRL signature.' },
    { img: IMG.filmTank, title: 'Sculpted tank', body: '14 litres, shaped so you can tuck in and grip it.' },
    { img: IMG.filmDash, title: 'TFT + LCD dash', body: 'Riding mode, gear and rev range at a glance.' },
    { img: IMG.filmPlaza, title: 'Made for the city', body: 'Sharp after dark and easy in traffic.' },
  ]
  return (
    <section className="bg-black text-white py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal><h2 className="h-display text-5xl mb-10">In the details</h2></Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiles.map((t, i) => (
            <Reveal key={t.title} delay={i * 120}>
              <figure className="group relative aspect-[3/4] overflow-hidden">
                <img src={t.img} alt={t.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/90 to-transparent">
                  <p className="h-display text-2xl">{t.title}</p>
                  <p className="text-sm text-white/70 mt-1">{t.body}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function PriceCard({ price }: { price?: number }) {
  return (
    <section className="bg-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 py-24 grid md:grid-cols-[1fr_1.3fr] gap-12 items-center">
        <Reveal>
          <h3 className="h-display text-5xl mb-4">Daytona 660</h3>
          <p className="text-ink/80 mb-3 leading-relaxed text-lg">Intuitive, agile sports handling, all-day comfort and the thrill of a triple engine.</p>
          <p className="text-ink/80 mb-8 leading-relaxed">Balanced agility and pure excitement, ready for any road.</p>
          <p className="font-display text-2xl mb-8">Price From <strong>{price ? inr(price) : '…'}</strong></p>
          <div className="flex flex-wrap gap-3">
            <Link to="/motorcycles/sport/daytona-660/in-detail" className="btn-dark chev">Full Details</Link>
            <Link to="/configure/daytona-660" className="btn-red chev">Customize</Link>
          </div>
        </Reveal>
        <Reveal delay={150}>
          <PhotoBike colour="satin-graphite" className="w-full" alt="Daytona 660 in Satin Graphite, right-hand side" />
        </Reveal>
      </div>
    </section>
  )
}

function RangeCard({ price }: { price?: number }) {
  const [c, setC] = useState('satin-graphite')
  const colours = [
    ['satin-graphite', '#5f646b', '#1a1c20'],
    ['carnival-red', '#a5121f', '#121418'],
    ['cosmic-yellow', '#f2b31b', '#141414'],
  ]
  return (
    <section className="bg-mist">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <h3 className="h-display text-4xl mb-8">Daytona 660</h3>
        <div className="bg-white max-w-xl shadow-sm hover:shadow-2xl transition-shadow duration-500">
          <div className="p-8 bg-gradient-to-b from-white to-smoke"><PhotoBike colour={c} className="w-full" /></div>
          <div className="px-8 py-6 border-t flex items-center justify-between gap-4">
            <div>
              <p className="font-display font-semibold uppercase text-xl">Daytona 660 2025</p>
              <p className="text-sm text-ink/70 mt-1">Price From {price ? inr(price) : '…'}</p>
            </div>
            <div className="flex gap-2">
              {colours.map(([slug, a, b]) => (
                <button key={slug} onClick={() => setC(slug)} aria-label={slug}
                  className={`h-8 w-8 rounded-full p-0.5 border-2 ${c === slug ? 'border-coal' : 'border-transparent'}`}>
                  <span className="block h-full w-full rounded-full" style={{ background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)` }} />
                </button>
              ))}
            </div>
          </div>
          <ul className="grid grid-cols-2 border-t text-center font-display uppercase text-sm tracking-wider">
            <li><Link to="/motorcycles/sport/daytona-660/in-detail" className="block py-4 hover:bg-smoke">View Details</Link></li>
            <li className="border-l"><Link to={`/configure/daytona-660?colour=${c}`} className="block py-4 hover:bg-smoke">Customize</Link></li>
          </ul>
        </div>
      </div>
    </section>
  )
}

const NEWS = [
  { tag: 'Motorcycles | 20th Nov 2026', title: 'Daytona 660 Track Edition confirmed for 2027', img: IMG.trackPair },
  { tag: 'Owners | 12th Nov 2026', title: 'Five ways to set up your 660 for a first track day', img: IMG.trackKnee },
  { tag: 'Experiences | 3rd Nov 2026', title: 'TRIUNPH Night Rides are back this December', img: IMG.nightBridge },
]

function News() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-20 grid md:grid-cols-3 gap-6">
        {NEWS.map((n, i) => (
          <Reveal key={n.title} delay={i * 120}>
            <a href="#news" className="group block">
              <div className="aspect-[16/10] overflow-hidden bg-black">
                <img src={n.img} alt={n.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
              </div>
              <div className="pt-4">
                <p className="text-xs uppercase tracking-wider text-ink/60">{n.tag}</p>
                <h3 className="font-display font-semibold text-xl mt-1 group-hover:text-brand transition-colors">{n.title}</h3>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function CtaTiles() {
  return (
    <ul className="grid grid-cols-2">
      <li>
        <Link to="/configure/daytona-660" className="relative flex flex-col items-center justify-center gap-3 py-16 text-white overflow-hidden group">
          <img src={IMG.neonPairSm} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700" loading="lazy" />
          <span className="absolute inset-0 bg-black/60 group-hover:bg-brand/70 transition-colors" />
          <svg viewBox="0 0 48 48" className="relative h-10 w-10" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="34" r="8" /><circle cx="38" cy="34" r="8" /><path d="M12 34l9-14h10l7 14M21 20l-3-6h-5M31 20l3-6" /></svg>
          <span className="relative h-display text-2xl">Customize</span>
        </Link>
      </li>
      <li>
        <a href="#dealer" className="relative flex flex-col items-center justify-center gap-3 py-16 text-white overflow-hidden group">
          <img src={media2()} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700" loading="lazy" />
          <span className="absolute inset-0 bg-black/60 group-hover:bg-brand/70 transition-colors" />
          <svg viewBox="0 0 24 24" className="relative h-10 w-10" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" /></svg>
          <span className="relative h-display text-2xl">Find a Dealer</span>
        </a>
      </li>
    </ul>
  )
}
const media2 = () => IMG.filmCanyon

export default function Overview() {
  const { data } = useCatalogue()
  const price = data?.model.base_price
  return (
    <>
      <Hero />
      <Intro />
      <Film />
      <FeatureCarousel />
      <PriceCard price={price} />
      <DetailGallery />
      <RangeCard price={price} />
      <News />
      <CtaTiles />
    </>
  )
}
