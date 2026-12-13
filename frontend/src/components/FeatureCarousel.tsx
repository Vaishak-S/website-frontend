import { useEffect, useRef, useState } from 'react'
import { IMG, srcSet } from '../lib/media'

interface Slide {
  tab: string
  title: string
  body: string
  img: string
  srcSet?: string
  pos?: string
}

const SLIDES: Slide[] = [
  {
    tab: 'Engine',
    title: 'Triple-powered punch',
    body: 'Strong low-down torque, an eager mid-range and a top end that keeps pulling, with a hard-edged soundtrack. The 660 cc triple gives you the best of every rev range.',
    img: IMG.trackPair, srcSet: srcSet('photo-racetrack-two-bikes-cornering'), pos: '50% 60%',
  },
  {
    tab: 'Technology',
    title: 'Technology',
    body: 'Sport, Road and Rain riding modes change throttle response, ABS and traction control for the conditions, so you can concentrate on the ride. Everything shows on a clear TFT and LCD dash.',
    img: IMG.filmDash, pos: '60% 50%',
  },
  {
    tab: 'Chassis',
    title: 'Road focused',
    body: 'A balanced chassis, quality suspension and natural ergonomics give easy, intuitive handling that builds confidence every time you ride.',
    img: IMG.trackKnee, srcSet: srcSet('photo-racetrack-knee-down-yellow'), pos: '50% 45%',
  },
  {
    tab: 'Value',
    title: 'The complete package',
    body: 'A 16,000 km service interval, a two-year unlimited-mileage warranty and strong resale value make it easy and affordable to own.',
    img: IMG.roadBlack, srcSet: srcSet('photo-mountain-road-black-bike'), pos: '50% 40%',
  },
  {
    tab: 'A2',
    title: 'A2 licence kit',
    body: 'Riders on a restricted licence can still have a Daytona 660. A dealer-fitted kit limits output to 35 kW and can be removed later.',
    img: IMG.nightBridge, srcSet: srcSet('photo-night-bridge-riding'), pos: '70% 50%',
  },
]

export default function FeatureCarousel() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const timer = useRef<number | null>(null)
  const go = (d: number) => setI((x) => (x + d + SLIDES.length) % SLIDES.length)

  useEffect(() => {
    if (paused) return
    timer.current = window.setTimeout(() => go(1), 7000)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [i, paused])

  return (
    <section className="bg-black text-white" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative h-[78vh] min-h-[560px] overflow-hidden">
        {SLIDES.map((s, j) => (
          <img
            key={s.tab}
            src={s.img}
            srcSet={s.srcSet}
            sizes="100vw"
            alt={s.title}
            loading={j === 0 ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1200ms] ease-out"
            style={{ objectPosition: s.pos, opacity: j === i ? 1 : 0, transform: j === i ? 'scale(1)' : 'scale(1.06)' }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />

        <div className="relative mx-auto max-w-7xl h-full px-6 flex items-center">
          <div key={i} className="max-w-md fade-up">
            <p className="text-brand font-display font-semibold tracking-[0.3em] text-xs mb-4">0{i + 1} / 0{SLIDES.length}</p>
            <h2 className="h-display text-5xl md:text-7xl mb-6">{SLIDES[i].title}</h2>
            <p className="text-white/85 leading-relaxed text-lg">{SLIDES[i].body}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8 flex items-center gap-4">
        <button onClick={() => go(-1)} className="h-11 w-11 border border-white/40 hover:bg-white hover:text-black" aria-label="Previous">‹</button>
        <button onClick={() => go(1)} className="h-11 w-11 border border-white/40 hover:bg-white hover:text-black" aria-label="Next">›</button>
        <div className="flex-1 grid grid-cols-5 gap-2 ml-4">
          {SLIDES.map((x, j) => (
            <button key={x.tab} onClick={() => setI(j)} className="text-left group">
              <span className="block h-[3px] mb-2 bg-white/20 overflow-hidden">
                <span
                  key={j === i ? `on-${i}-${paused}` : 'off'}
                  className="block h-full bg-brand"
                  style={{
                    width: j < i ? '100%' : j === i ? (paused ? '100%' : undefined) : '0%',
                    animation: j === i && !paused ? 'kprogress 7s linear forwards' : undefined,
                  }}
                />
              </span>
              <span className={`text-xs md:text-sm uppercase tracking-wider ${j === i ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}>{x.tab}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
