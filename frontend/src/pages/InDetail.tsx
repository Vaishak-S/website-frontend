import { useState } from 'react'
import { Link } from 'react-router-dom'
import PhotoBike from '../components/PhotoBike'
import { IMG, srcSet } from '../lib/media'
import { inr } from '../lib/api'
import { useCatalogue } from '../lib/useCatalogue'
import { Breadcrumb, CtaTiles, Reveal } from './Overview'

export function Loading({ error }: { error?: string | null }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-10 text-center">
      {error ? (
        <div>
          <p className="h-display text-2xl text-brand mb-2">Can’t reach the API</p>
          <p className="text-sm text-ink/70">{error}. Start the backend with <code className="bg-smoke px-1">uvicorn app.main:app --reload</code> in /backend.</p>
        </div>
      ) : (
        <div className="bg-black text-white px-6 py-5 font-display tracking-widest text-xs animate-pulse">LOADING…</div>
      )}
    </div>
  )
}

export default function InDetail() {
  const { data, error } = useCatalogue()
  const [colour, setColour] = useState(0)
  const [openSec, setOpenSec] = useState<string | null>('Engine')
  if (!data) return <Loading error={error} />
  const m = data.model
  const c = m.colours[colour]

  const keyFigures = [
    ['660 cc', 'Inline triple'],
    ['95 PS', '@ 11,250 rpm'],
    ['69 Nm', '@ 8,250 rpm'],
    ['201 kg', 'Wet weight'],
    ['810 mm', 'Seat height'],
  ]

  const story = [
    { img: IMG.filmCanyon, title: 'Triple advantage', body: 'The three-cylinder engine is the heart of the bike: smooth and torquey low down, eager in the mid-range and urgent at the top, with a sound to match.' },
    { img: IMG.trackKnee, title: 'Perfect balance', body: 'Proven chassis geometry, a 41 mm big-piston fork and Michelin Power 6 tyres combine for handling that feels natural from the first bend.' },
    { img: IMG.filmDash, title: 'Class-leading technology', body: 'Three riding modes, switchable traction control, ABS and a crisp TFT/LCD dash give you full control without distracting you.' },
    { img: IMG.filmHeadlight, title: 'Comfort & control', body: 'A thoroughbred sports bike made for everyday riding: higher clip-ons, a comfortable seat and LED lighting that looks the part.' },
  ]

  return (
    <>
      <section className="relative h-[70vh] min-h-[480px] bg-black overflow-hidden">
        <img src={IMG.roadBlack} srcSet={srcSet('photo-mountain-road-black-bike')} sizes="100vw" alt="Daytona 660 riding on a mountain road" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80" />
        <div className="relative mx-auto max-w-7xl px-6 pt-6">
          <Breadcrumb items={[['Bikes'], ['Sport'], ['Daytona 660', '/motorcycles/sport/daytona-660'], ['In Detail']]} />
        </div>
        <div className="absolute inset-x-0 bottom-12 mx-auto max-w-7xl px-6 text-white fade-up">
          <p className="font-display tracking-[0.3em] text-sm text-white/80 mb-2">IN DETAIL</p>
          <h1 className="h-display text-6xl md:text-8xl">The Daytona 660: Game On</h1>
        </div>
      </section>

      <section className="bg-black text-white">
        {story.map((st, i) => (
          <div key={st.title} className={`grid md:grid-cols-2 items-center ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
            <div className="aspect-[4/3] md:aspect-auto md:h-[70vh] overflow-hidden">
              <img src={st.img} alt={st.title} loading="lazy" className="h-full w-full object-cover hover:scale-105 transition-transform duration-[1500ms]" />
            </div>
            <Reveal className="px-8 md:px-16 py-14 max-w-xl">
              <p className="text-brand font-display font-semibold tracking-[0.3em] text-xs mb-4">0{i + 1}</p>
              <h2 className="h-display text-5xl mb-5">{st.title}</h2>
              <p className="text-white/75 text-lg leading-relaxed">{st.body}</p>
            </Reveal>
          </div>
        ))}
      </section>

      <section className="bg-smoke">
<div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
          <div>
            <PhotoBike colour={c.slug} className="w-full" priority alt={`Daytona 660 in ${c.name}`} />
          </div>
          <div>
            <h2 className="h-display text-6xl mb-2">Choose your colour</h2>
            <p className="text-ink/70 mb-6">{m.summary}</p>
            <p className="text-xs uppercase tracking-widest text-ink/60 mb-3">Colour: <span className="text-coal font-semibold">{c.name}</span></p>
            <div className="flex gap-3 mb-8">
              {m.colours.map((x, i) => (
                <button key={x.slug} onClick={() => setColour(i)} aria-label={x.name} title={x.name}
                  className={`h-12 w-12 rounded-full p-1 border-2 ${i === colour ? 'border-coal' : 'border-transparent'}`}>
                  <span className="block h-full w-full rounded-full" style={{ background: `linear-gradient(135deg, ${x.primary} 50%, ${x.secondary} 50%)` }} />
                </button>
              ))}
            </div>
            <p className="font-display text-2xl mb-6">Price From <strong>{inr(m.base_price + c.price_delta)}</strong></p>
            <div className="flex gap-3">
              <Link to={`/configure/daytona-660?colour=${c.slug}`} className="btn-red chev">Customize</Link>
              <a href="#specs" className="btn-outline text-coal">Specifications</a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-coal text-white">
        <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-2 md:grid-cols-5 gap-6">
          {keyFigures.map(([a, b]) => (
            <div key={a} className="border-l-2 border-brand pl-4">
              <p className="font-display font-bold text-4xl">{a}</p>
              <p className="text-white/60 text-xs uppercase tracking-wider">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="specs" className="bg-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="h-display text-4xl mb-8">Specifications</h2>
          {Object.entries(m.specs).map(([section, rows]) => (
            <div key={section} className="border-t border-black/15">
              <button className="w-full flex justify-between items-center py-5 font-display font-semibold uppercase text-xl tracking-wide"
                onClick={() => setOpenSec(openSec === section ? null : section)} aria-expanded={openSec === section}>
                {section}
                <span className="text-2xl">{openSec === section ? '−' : '+'}</span>
              </button>
              {openSec === section && (
                <dl className="pb-6 fade-up">
                  {Object.entries(rows).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[1fr_1.4fr] gap-6 py-3 border-b border-black/5 text-sm">
                      <dt className="text-ink/60 uppercase tracking-wider text-xs pt-0.5">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          ))}
          <p className="text-xs text-ink/50 mt-6">Published manufacturer figures for reference. Always confirm with your dealer.</p>
        </div>
      </section>
      <CtaTiles />
    </>
  )
}
