import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FeelTheSound from '../components/ExhaustPlayer'
import PhotoBike, { pickBikeView } from '../components/PhotoBike'
import { inr } from '../lib/api'
import { IMG, media, srcSet } from '../lib/media'
import { useCatalogue } from '../lib/useCatalogue'
import { Loading } from './InDetail'
import { Breadcrumb, CtaTiles, Reveal } from './Overview'

export default function RaceKit() {
  const { data, error } = useCatalogue()
  const [colour, setColour] = useState('satin-graphite')
  const [tab, setTab] = useState<'overview' | 'specs' | 'fitment'>('overview')
  const [params] = useSearchParams()
  // ?sound=1 (old Hear It links) scrolls to the Feel the sound section once the page has loaded
  useEffect(() => {
    if (!data || !params.get('sound')) return
    const t = setTimeout(() => document.getElementById('feel-the-sound')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 400)
    return () => clearTimeout(t)
  }, [data, params])
  if (!data) return <Loading error={error} />

  const kit = data.packs.find((p) => p.featured)
  if (!kit) return <Loading error="Race Kit not found" />
  const items = kit.accessory_slugs.map((s) => data.accessories.find((a) => a.slug === s)!).filter(Boolean)
  const akra = items.find((a) => a.slug.startsWith('akrapovic'))
  const view = pickBikeView(colour, [kit])
  const colourName = data.model.colours.find((c) => c.slug === colour)?.name

  return (
    <>
      {/* hero */}
      <section className="relative h-[56vh] min-h-[420px] bg-black overflow-hidden">
        <img src={IMG.trackPair} srcSet={srcSet('photo-racetrack-two-bikes-cornering')} sizes="100vw" alt="Daytona 660s cornering on track" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/85" />
        <div className="relative mx-auto max-w-7xl px-6 pt-6">
          <Breadcrumb items={[['Bikes'], ['Sport'], ['Daytona 660', '/motorcycles/sport/daytona-660'], ['Race Kit']]} />
        </div>
        <div className="absolute inset-x-0 bottom-10 mx-auto max-w-7xl px-6 text-white fade-up">
          <p className="font-display tracking-[0.3em] text-sm text-brand mb-2">DAYTONA 660</p>
          <h1 className="h-display text-6xl md:text-8xl">Race Kit</h1>
          <p className="text-white/80 max-w-xl mt-3">{kit.description}</p>
        </div>
      </section>

      {/* kit configurator */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-14 grid lg:grid-cols-[1.4fr_1fr] gap-12 items-start">
          <Reveal>
            <div className="bg-gradient-to-b from-white to-smoke px-4 pt-6 pb-4">
              <PhotoBike view={view} className="w-full" priority alt={`Daytona 660 in ${colourName} with the Race Kit fitted`} />
            </div>
            <div className="flex items-center justify-between mt-5 flex-wrap gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-ink/60">Colour</p>
                <p className="font-display font-semibold text-xl">{colourName}</p>
              </div>
              <div className="flex gap-3">
                {data.model.colours.map((c) => (
                  <button key={c.slug} onClick={() => setColour(c.slug)} aria-label={c.name} title={c.name}
                    className={`h-12 w-12 rounded-full p-1 border-2 ${colour === c.slug ? 'border-coal' : 'border-transparent hover:border-black/30'}`}>
                    <span className="block h-full w-full rounded-full" style={{ background: `linear-gradient(135deg, ${c.primary} 50%, ${c.secondary} 50%)` }} />
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-ink/45 mt-3">Photo shows the Akrapovič Racing Line system fitted.</p>
          </Reveal>

          <Reveal delay={120}>
            <p className="text-xs tracking-[0.3em] font-semibold text-ink/60">RACE KIT · {kit.accessory_slugs.length} ITEMS</p>
            <h2 className="h-display text-5xl mt-2 mb-6">What's in the kit</h2>
            <ul className="divide-y divide-black/10 border-y border-black/10">
              {items.map((a) => (
                <li key={a.slug} className="flex items-center gap-4 py-4">
                  {a.image ? (
                    <img src={media(a.image)} alt={a.name} className="w-24 h-16 object-contain bg-mist" />
                  ) : (
                    <div className="w-24 h-16 bg-smoke flex items-center justify-center text-[9px] text-ink/40 uppercase tracking-wider text-center">Image coming soon</div>
                  )}
                  <div className="flex-1">
                    <p className="font-semibold leading-tight">{a.name}</p>
                    <p className="text-xs text-ink/55 mt-0.5">{a.brand !== 'TRIUNPH' ? a.brand : 'Genuine accessory'}{a.part_number && ` · ${a.part_number}`}</p>
                  </div>
                  <p className="text-sm tabular-nums">{inr(a.price)}</p>
                </li>
              ))}
            </ul>
            <div className="flex items-end gap-4 mt-6">
              <p className="font-display font-bold text-4xl">{inr(kit.price)}</p>
              <p className="text-ink/40 line-through mb-1">{inr(kit.gross)}</p>
              <span className="mb-1.5 bg-brand text-white text-xs font-semibold px-2 py-0.5">SAVE {inr(kit.gross - kit.price)}</span>
            </div>
            <p className="text-xs text-ink/50 mt-1">Kit price includes a {kit.discount_pct}% bundle saving.</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to={`/configure/daytona-660?step=3&pack=${kit.slug}&colour=${colour}`} className="btn-red chev">Add Race Kit to my build</Link>
              <a href="#feel-the-sound" onClick={(e) => { e.preventDefault(); document.getElementById('feel-the-sound')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }} className="btn-outline text-coal">Hear the Akrapovič</a>
            </div>
            {akra?.warning && <p className="mt-6 text-xs text-brand border-l-2 border-brand pl-3">⚠ Akrapovič system: {akra.warning}</p>}
          </Reveal>
        </div>
      </section>

      {/* Akrapovič details */}
      {akra && (
        <section className="bg-mist">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="grid md:grid-cols-[1fr_1.2fr] gap-10 items-center mb-10">
              {akra.image && <img src={media(akra.image)} alt={akra.name} className="w-full bg-white" />}
              <div>
                <p className="text-xs tracking-[0.3em] font-semibold text-ink/60">{akra.brand.toUpperCase()} · IN THE KIT</p>
                <h2 className="h-display text-4xl mt-2 mb-3">{akra.name}</h2>
                <p className="text-ink/75 leading-relaxed">{akra.description}</p>
                <div className="flex items-end gap-3 mt-4">
                  <p className="font-display font-semibold text-2xl">{inr(akra.price)}</p>
                  {akra.mrp && <p className="text-ink/40 line-through text-sm mb-1">{inr(akra.mrp)}</p>}
                  <span className="text-xs text-ink/50 mb-1">when bought on its own · {akra.availability}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-8 border-b border-black/15 mb-8 font-display uppercase tracking-wider">
              {([['overview', 'Overview'], ['specs', 'Specifications'], ['fitment', 'Fitment & compliance']] as const).map(([k, l]) => (
                <button key={k} onClick={() => setTab(k)} className={`pb-3 -mb-px border-b-[3px] ${tab === k ? 'border-brand text-coal' : 'border-transparent text-ink/50 hover:text-coal'}`}>{l}</button>
              ))}
            </div>
            {tab === 'overview' && (
              <div className="grid md:grid-cols-2 gap-10 fade-up">
                <ul className="space-y-2 text-sm">
                  {akra.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-brand">✓</span>{h}</li>)}
                </ul>
                <div className="grid grid-cols-3 gap-4 content-start">
                  {[['−3.3 kg', 'Weight'], ['+3.5 hp', '@ 10,000 rpm'], ['+2.5 Nm', '@ 10,000 rpm']].map(([x, y]) => (
                    <div key={x} className="bg-white p-4 border-l-4 border-brand">
                      <p className="font-display font-bold text-3xl">{x}</p>
                      <p className="text-xs uppercase tracking-wider text-ink/50">{y}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === 'specs' && (
              <dl className="bg-white fade-up">
                {Object.entries(akra.specs).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[1fr_1.5fr] gap-6 px-6 py-3 border-b border-black/5 text-sm">
                    <dt className="text-ink/55 uppercase tracking-wider text-xs pt-0.5">{k}</dt><dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tab === 'fitment' && (
              <div className="space-y-4 text-sm text-ink/80 fade-up">
                <p><strong>Fits:</strong> {akra.compatibility}. <strong>Replaces:</strong> {akra.replaces}.</p>
                <p><strong>Works with</strong> the belly pan. <strong>Does not fit</strong> the paddock stand bobbins.</p>
                <p><strong>Installation:</strong> {akra.specs['Installation']}, mounting kit {akra.specs['Mounting kit']}.</p>
                <p className="text-brand"><strong>Compliance:</strong> {akra.warning}</p>
                {akra.source_url && <p><a href={akra.source_url} target="_blank" rel="noreferrer" className="underline">View the retailer listing ↗</a></p>}
              </div>
            )}
          </div>
        </section>
      )}
      <FeelTheSound />
      <CtaTiles />
    </>
  )
}
