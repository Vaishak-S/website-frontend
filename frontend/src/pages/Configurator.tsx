import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PhotoBike, { pickBikeView } from '../components/PhotoBike'
import { useEnquire } from '../components/EnquireModal'
import { api, inr, STATIC_MODE, type Accessory, type Pack, type Quote } from '../lib/api'
import { estimate, useCatalogue, type Catalogue } from '../lib/useCatalogue'
import { AccessoryThumb } from './Accessories'
import { Loading } from './InDetail'
import { media } from '../lib/media'

const STEPS = ['Bike', 'Colour', 'Race Kit & Packs', 'Accessories', 'Bike Summary']
const STORAGE = 'TRIUNPH-build-v1'

interface Sel {
  colour: string
  packs: string[]
  accessories: string[]
}

function loadSaved(): Sel | null {
  try {
    const raw = localStorage.getItem(STORAGE)
    return raw ? (JSON.parse(raw) as Sel) : null
  } catch {
    return null
  }
}

export default function Configurator() {
  const { data, error } = useCatalogue()
  if (!data) return <Loading error={error} />
  return <ConfiguratorInner cat={data} />
}

function ConfiguratorInner({ cat }: { cat: Catalogue }) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { open: enquire } = useEnquire()
  const step = Math.min(5, Math.max(1, Number(params.get('step') ?? 2)))
  const setStep = (n: number) => {
    const p = new URLSearchParams(params)
    p.set('step', String(n))
    p.delete('add')
    setParams(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const [sel, setSel] = useState<Sel>(() => {
    const saved = loadSaved()
    const base: Sel = saved ?? { colour: cat.model.colours[0].slug, packs: [], accessories: [] }
    const colour = params.get('colour')
    if (colour && cat.model.colours.some((c) => c.slug === colour)) base.colour = colour
    const add = params.get('add')
    if (add && cat.accessories.some((a) => a.slug === add) && !base.accessories.includes(add))
      base.accessories = [...base.accessories, add]
    const pack = params.get('pack')
    if (pack && cat.packs.some((p) => p.slug === pack) && !base.packs.includes(pack)) base.packs = [...base.packs, pack]
    return base
  })
  const [toast, setToast] = useState<string | null>(() => {
    const add = params.get('add')
    const a = cat.accessories.find((x) => x.slug === add)
    return a ? `${a.name} added to your build` : null
  })
  const [showBreakdown, setShowBreakdown] = useState(false)

  // load a shared build
  useEffect(() => {
    const code = params.get('build')
    if (!code) return
    api.getBuild(code).then((b) => {
      setSel({ colour: b.colour_slug, packs: b.pack_slugs, accessories: b.accessory_slugs })
      setToast(`Loaded build ${b.code}`)
    }).catch(() => setToast(`Build ${code} not found`))
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE, JSON.stringify(sel))
  }, [sel])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const colour = cat.model.colours.find((c) => c.slug === sel.colour) ?? cat.model.colours[0]
  const est = useMemo(() => estimate(cat, sel.colour, sel.packs, sel.accessories), [cat, sel])
  const accBy = useMemo(() => Object.fromEntries(cat.accessories.map((a) => [a.slug, a])), [cat])

  const fitted = useMemo(() => {
    const s = new Set<string>([...est.covered, ...sel.accessories])
    return [...s].map((x) => accBy[x]).filter(Boolean)
  }, [sel.accessories, est.covered, accBy])
  // fitted order follows the order the rider added them, so the latest fitted shot wins
  // Only packs with fitted photos (the Race Kit) change the bike picture; accessories never do.
  const view = useMemo(
    () => pickBikeView(sel.colour, sel.packs.map((s) => cat.packs.find((p) => p.slug === s)).filter((p): p is Pack => !!p)),
    [sel.colour, sel.packs, cat.packs],
  )

  function toggleAcc(slug: string) {
    const on = sel.accessories.includes(slug)
    if (!on) setToast(`${accBy[slug].name} added`)
    setSel((s) => ({
      ...s,
      accessories: s.accessories.includes(slug) ? s.accessories.filter((x) => x !== slug) : [...s.accessories, slug],
    }))
  }
  function togglePack(slug: string) {
    setSel((s) => ({ ...s, packs: s.packs.includes(slug) ? s.packs.filter((x) => x !== slug) : [...s.packs, slug] }))
  }

  return (
    <div className="bg-white pb-20">
      {/* step bar */}
      <div className="bg-smoke">
        <ol className="mx-auto max-w-6xl grid grid-cols-5 text-center">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button onClick={() => setStep(i + 1)}
                className={`w-full py-4 text-[11px] sm:text-sm font-display font-semibold uppercase tracking-wider border-b-[3px] ${step === i + 1 ? 'border-brand text-coal' : 'border-transparent text-ink/60 hover:text-coal'}`}>
                <span className="hidden sm:inline">{i + 1}. </span>{s}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="mx-auto max-w-[1400px] grid lg:grid-cols-[1fr_440px]">
        {/* stage */}
        <div className="relative">
          <div className="px-6 pt-5">
            <button onClick={() => (step > 1 ? setStep(step - 1) : navigate('/motorcycles/sport/daytona-660'))}
              className="border border-black/20 px-2.5 py-1 text-xs font-semibold uppercase hover:bg-smoke">‹ Back</button>
          </div>
          <div className="lg:sticky lg:top-14 bg-gradient-to-b from-white via-white to-[#ececec] flex flex-col items-center justify-center px-4 pb-6">
            <div className="w-full max-w-4xl pt-2 pb-4">
              <PhotoBike view={view} className="w-full" priority alt={`Your Daytona 660 in ${colour.name}`} />
            </div>
            <p className="text-sm text-ink/60 -mt-2 mb-4">{colour.name}{fitted.length > 0 && ` · ${fitted.length} accessor${fitted.length === 1 ? 'y' : 'ies'}`}</p>
          </div>
          {toast && (
            <div className="fixed right-6 top-40 z-40 max-w-sm bg-coal text-white px-5 py-3 text-sm shadow-xl fade-up">✓ {toast}</div>
          )}
        </div>

        {/* panel */}
        <aside className="border-l border-black/10 min-h-[60vh]">
          {step === 1 && <StepBike cat={cat} onNext={() => setStep(2)} />}
          {step === 2 && <StepColour cat={cat} value={sel.colour} onChange={(c) => setSel((s) => ({ ...s, colour: c }))} />}
          {step === 3 && <StepPacks cat={cat} selected={sel.packs} onToggle={togglePack} colour={sel.colour} onColour={(c) => setSel((s) => ({ ...s, colour: c }))} />}
          {step === 4 && <StepAccessories cat={cat} sel={sel} coveredBy={est.coveredBy} onToggle={toggleAcc} />}
          {step === 5 && <StepSummary cat={cat} sel={sel} onEnquire={(code) => enquire(code)} />}
        </aside>
      </div>

      {/* breakdown drawer */}
      {showBreakdown && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setShowBreakdown(false)}>
          <div className="absolute bottom-16 left-0 right-0 sm:left-auto sm:w-[440px] bg-white p-6 max-h-[70vh] overflow-auto fade-up" onClick={(e) => e.stopPropagation()}>
            <h3 className="h-display text-2xl mb-4">Price breakdown</h3>
            <Line label={`${cat.model.name} ${cat.model.year}`} value={cat.model.base_price} />
            <Line label={colour.name} value={colour.price_delta} />
            {sel.packs.map((p) => {
              const pk = cat.packs.find((x) => x.slug === p)!
              return <Line key={p} label={pk.name} value={pk.price} sub={`incl. ${pk.discount_pct}% pack saving`} />
            })}
            {sel.accessories.filter((a) => !est.covered.has(a)).map((a) => <Line key={a} label={accBy[a].name} value={accBy[a].price} />)}
            <div className="flex justify-between pt-4 mt-2 border-t-2 border-coal font-display font-bold text-xl"><span>Total</span><span>{inr(est.total)}</span></div>
          </div>
        </div>
      )}

      {/* sticky footer */}
      <div className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-[64px_1fr_1fr] sm:grid-cols-[120px_1fr_1fr] h-16 text-white">
        <button className="bg-[#9a9a9a] flex items-center justify-center hover:bg-[#888]" aria-label="Show build list" onClick={() => setStep(5)}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
        </button>
        <button className="bg-black flex items-center justify-center gap-3" onClick={() => setShowBreakdown((b) => !b)}>
          <span className="h-6 w-6 rounded-full border border-white/70 text-xs flex items-center justify-center">i</span>
          <span className="text-left leading-tight">
            <span className="block text-xs text-white/70">Total</span>
            <span className="font-semibold tabular-nums">{inr(est.total)}</span>
          </span>
        </button>
        {step < 5 ? (
          <button className="bg-brand hover:bg-brand-dark font-display font-semibold uppercase tracking-wider chev" onClick={() => setStep(step + 1)}>Next Step</button>
        ) : (
          <button className="bg-brand hover:bg-brand-dark font-display font-semibold uppercase tracking-wider" onClick={() => enquire()}>Enquire Now</button>
        )}
      </div>
    </div>
  )
}

function Line({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-black/5 text-sm">
      <span>{label}{sub && <span className="block text-xs text-ink/50">{sub}</span>}</span>
      <span className="tabular-nums whitespace-nowrap">{value === 0 ? 'Included' : inr(value)}</span>
    </div>
  )
}

function PanelHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="px-6 pt-6 pb-4 border-b border-black/10">
      <h2 className="h-display text-3xl">{title}</h2>
      {sub && <p className="text-sm text-ink/60 mt-1">{sub}</p>}
    </div>
  )
}

function StepBike({ cat, onNext }: { cat: Catalogue; onNext: () => void }) {
  return (
    <div>
      <PanelHead title="Choose your bike" />
      <div className="p-6">
        <button onClick={onNext} className="w-full text-left border-2 border-coal p-5 hover:bg-mist">
          <p className="font-display font-semibold uppercase text-xl">{cat.model.name} {cat.model.year}</p>
          <p className="text-sm text-ink/70 mt-1">{cat.model.summary}</p>
          <p className="mt-3 font-semibold">From {inr(cat.model.base_price)}</p>
          <span className="inline-block mt-3 text-xs bg-coal text-white px-2 py-1 tracking-wider">SELECTED</span>
        </button>
      </div>
    </div>
  )
}

function StepColour({ cat, value, onChange }: { cat: Catalogue; value: string; onChange: (s: string) => void }) {
  return (
    <div>
      <PanelHead title="Colour" sub="Choose your paint scheme" />
      <div className="p-6 space-y-3">
        {cat.model.colours.map((c) => (
          <button key={c.slug} onClick={() => onChange(c.slug)}
            className={`w-full flex items-center gap-4 p-4 border-2 text-left ${value === c.slug ? 'border-coal bg-mist' : 'border-black/10 hover:border-black/40'}`}>
            <span className="h-12 w-12 rounded-full shrink-0 ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, ${c.primary} 50%, ${c.secondary} 50%)` }} />
            <span className="flex-1">
              <span className="block font-semibold">{c.name}</span>
              <span className="text-sm text-ink/60">{c.price_delta ? `+ ${inr(c.price_delta)}` : 'No extra cost'}</span>
            </span>
            {value === c.slug && <span className="text-brand text-xl">✓</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

function ItemThumb({ image, name, className = '' }: { image: string | null; name: string; className?: string }) {
  return image ? (
    <img src={media(image)} alt={name} className={`object-contain bg-white ${className}`} />
  ) : (
    <div className={`bg-smoke flex items-center justify-center text-center text-[9px] leading-tight text-ink/40 uppercase tracking-wider p-1 ${className}`}>Image coming soon</div>
  )
}

function StepPacks({ cat, selected, onToggle, colour, onColour }: {
  cat: Catalogue; selected: string[]; onToggle: (s: string) => void; colour: string; onColour: (c: string) => void
}) {
  const kits = cat.packs.filter((p) => p.featured)
  const others = cat.packs.filter((p) => !p.featured)
  return (
    <div>
      <PanelHead title="Race Kit & Packs" sub="Add the Race Kit to see it fitted on your bike" />
      <div className="p-6 space-y-4">
        {kits.map((p) => {
          const on = selected.includes(p.slug)
          return (
            <div key={p.slug} className={`border-2 ${on ? 'border-brand' : 'border-black/15'}`}>
              <div className="bg-coal text-white px-5 py-3 flex items-center justify-between">
                <h3 className="h-display text-2xl">{p.name}</h3>
                <span className="text-[10px] tracking-widest bg-brand px-2 py-1">AKRAPOVIČ</span>
              </div>
              <div className="p-5">
                <p className="text-sm text-ink/70">{p.description}</p>
                <ul className="mt-4 space-y-2">
                  {p.items.map((i) => (
                    <li key={i.slug} className="flex items-center gap-3">
                      <ItemThumb image={i.image} name={i.name} className="w-16 h-11 border border-black/10" />
                      <span className="flex-1 text-sm">{i.name}</span>
                      <span className="text-xs text-ink/50 tabular-nums">{inr(i.price)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  <p className="text-xs uppercase tracking-widest text-ink/60 mb-2">
                    Colour: <span className="text-coal font-semibold">{cat.model.colours.find((c) => c.slug === colour)?.name}</span>
                  </p>
                  <div className="flex gap-2">
                    {cat.model.colours.map((c) => (
                      <button key={c.slug} onClick={() => onColour(c.slug)} aria-label={c.name} title={c.name}
                        className={`h-10 w-10 rounded-full p-0.5 border-2 ${colour === c.slug ? 'border-coal' : 'border-transparent hover:border-black/30'}`}>
                        <span className="block h-full w-full rounded-full" style={{ background: `linear-gradient(135deg, ${c.primary} 50%, ${c.secondary} 50%)` }} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-end justify-between mt-5">
                  <div>
                    <p className="text-xs line-through text-ink/40">{inr(p.gross)}</p>
                    <p className="font-display font-semibold text-2xl">{inr(p.price)}</p>
                    <p className="text-xs text-green-700">Kit saving {inr(p.gross - p.price)}</p>
                  </div>
                  <button onClick={() => onToggle(p.slug)} className={on ? 'btn-dark !py-2' : 'btn-red !py-2'}>{on ? 'Remove kit' : 'Add Race Kit'}</button>
                </div>
                <Link to="/motorcycles/sport/daytona-660/race-kit" className="text-xs underline mt-3 inline-block">Race Kit details</Link>
              </div>
            </div>
          )
        })}

        {others.length > 0 && <p className="pt-2 text-xs uppercase tracking-widest text-ink/50">More packs</p>}
        {others.map((p) => {
          const on = selected.includes(p.slug)
          return (
            <div key={p.slug} className={`border-2 ${on ? 'border-coal' : 'border-black/10'}`}>
              <div className="p-5">
                <h3 className="font-display font-semibold uppercase text-xl">{p.name}</h3>
                <p className="text-sm text-ink/70 mt-1">{p.description}</p>
                <ul className="mt-3 text-sm space-y-1">
                  {p.items.map((i) => <li key={i.slug} className="flex gap-2"><span className="text-brand">•</span>{i.name}</li>)}
                </ul>
                <div className="flex items-end justify-between mt-4">
                  <div>
                    <p className="text-xs line-through text-ink/40">{inr(p.gross)}</p>
                    <p className="font-display font-semibold text-xl">{inr(p.price)}</p>
                  </div>
                  <button onClick={() => onToggle(p.slug)} className={on ? 'btn-dark !py-2' : 'btn-red !py-2'}>{on ? 'Remove' : 'Add pack'}</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StepAccessories({ cat, sel, coveredBy, onToggle }: {
  cat: Catalogue; sel: Sel; coveredBy: Record<string, string>; onToggle: (s: string) => void
}) {
  const [category, setCategory] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const kitSlugs = new Set(cat.packs.filter((p) => p.featured).flatMap((p) => p.accessory_slugs))
  const [expanded, setExpanded] = useState<string | null>('akrapovic-racing-line-titanium')

  const list = cat.accessories.filter((a) => {
    if (q) return `${a.name} ${a.brand}`.toLowerCase().includes(q.toLowerCase())
    if (!category) return false
    return category === 'FEATURED' ? a.featured : a.category === category
  })

  return (
    <div>
      <div className="px-6 pt-6 pb-4 border-b border-black/10">
        <div className="flex items-center gap-3">
          {(category || q) && <button onClick={() => { setCategory(null); setQ('') }} className="text-2xl leading-none" aria-label="Back to categories">‹</button>}
          <h2 className="h-display text-3xl">{q ? 'Search' : category ?? `${cat.accessories.length} Accessories`}</h2>
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search accessories, e.g. Akrapovič" className="mt-3 w-full border border-black/20 px-3 py-2 text-sm" />
      </div>

      {!category && !q ? (
        <ul>
          {cat.categories.map((c) => {
            const chosen = cat.accessories.filter((a) => (c.name === 'FEATURED' ? a.featured : a.category === c.name) && (sel.accessories.includes(a.slug) || coveredBy[a.slug])).length
            return (
              <li key={c.name}>
                <button onClick={() => setCategory(c.name)} className="w-full flex items-center justify-between px-6 py-4 border-b border-black/10 hover:bg-mist">
                  <span className="font-display font-semibold tracking-wider">{c.name}</span>
                  <span className="text-sm text-ink/60 flex items-center gap-3">
                    {chosen > 0 && <span className="bg-brand text-white text-xs px-1.5 rounded">{chosen} added</span>}
                    {c.count} items <span className="text-lg">›</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="p-4 space-y-3">
          {list.map((a) => (
            <AccRow key={a.slug} a={a} on={sel.accessories.includes(a.slug)} coveredBy={coveredBy[a.slug]} inKit={kitSlugs.has(a.slug)}
              expanded={expanded === a.slug} onExpand={() => setExpanded(expanded === a.slug ? null : a.slug)} onToggle={() => onToggle(a.slug)} />
          ))}
          {list.length === 0 && <p className="text-center text-ink/60 py-10">No matches.</p>}
        </div>
      )}
    </div>
  )
}

function AccRow({ a, on, coveredBy, inKit, expanded, onExpand, onToggle }: {
  a: Accessory; on: boolean; coveredBy?: string; inKit?: boolean; expanded: boolean; onExpand: () => void; onToggle: () => void
}) {
  const fitted = on || !!coveredBy
  return (
    <div className={`border ${fitted ? 'border-coal' : 'border-black/10'} ${a.aftermarket ? 'ring-1 ring-brand/40' : ''}`}>
      <div className="flex gap-3 p-3">
        <AccessoryThumb a={a} className="w-28 shrink-0 aspect-[4/3]" />
        <div className="flex-1 min-w-0">
          {a.aftermarket && <span className="text-[10px] bg-coal text-white px-1.5 py-0.5 tracking-widest">{a.brand.toUpperCase()}</span>}
          <p className="font-semibold leading-tight mt-1">{a.name}</p>
          <p className="text-sm mt-1">
            {a.mrp && <span className="line-through text-ink/40 mr-2 text-xs">{inr(a.mrp)}</span>}
            {inr(a.price)}
          </p>
          <button onClick={onExpand} className="text-xs underline text-ink/60 mt-1">{expanded ? 'Less' : 'Details'}</button>
        </div>
        <div className="flex items-start">
          {coveredBy ? (
            <span className="text-[11px] text-center text-ink/60 w-20">In {coveredBy}</span>
          ) : (
            <button onClick={onToggle} aria-pressed={on} aria-label={on ? `Remove ${a.name}` : `Add ${a.name}`}
              className={`h-9 w-9 rounded-full border-2 flex items-center justify-center text-lg ${on ? 'bg-coal border-coal text-white' : 'border-coal hover:bg-coal hover:text-white'}`}>
              {on ? '✓' : '+'}
            </button>
          )}
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-4 text-sm text-ink/80 fade-up">
          <p>{a.description}</p>
          {a.replaces && <p className="mt-2 text-xs"><strong>Replaces:</strong> {a.replaces}</p>}
          {a.part_number && <p className="text-xs"><strong>Part no.:</strong> {a.part_number}</p>}
          {a.compatibility && <p className="text-xs"><strong>Fits:</strong> {a.compatibility}</p>}
          {a.highlights.length > 0 && (
            <ul className="mt-2 space-y-1">{a.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-brand">✓</span>{h}</li>)}</ul>
          )}
          {a.warning && <p className="mt-2 text-xs text-brand">⚠ {a.warning}</p>}
          {a.indicative && <p className="mt-2 text-[11px] text-ink/40">Indicative demo price.</p>}
          <div className="flex gap-4 mt-2">
            {inKit && <Link to="/motorcycles/sport/daytona-660/race-kit" className="text-xs underline">Also in the Race Kit</Link>}
            {a.source_url && <a href={a.source_url} target="_blank" rel="noreferrer" className="text-xs underline">Retailer listing ↗</a>}
          </div>
        </div>
      )}
    </div>
  )
}

function StepSummary({ cat, sel, onEnquire }: { cat: Catalogue; sel: Sel; onEnquire: (code?: string) => void }) {
  const [quote, setQuote] = useState<Quote | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const body = useMemo(() => ({ model_slug: cat.model.slug, colour_slug: sel.colour, pack_slugs: sel.packs, accessory_slugs: sel.accessories }), [cat, sel])

  useEffect(() => {
    setSaved(null)
    api.quote(body).then(setQuote).catch((e: Error) => setErr(e.message))
  }, [body])

  async function save() {
    try {
      const r = await api.saveBuild(body)
      setSaved(r.code)
    } catch (e) {
      setErr((e as Error).message)
    }
  }
  const shareUrl = saved ? (STATIC_MODE ? `${location.href.split('#')[0]}#/build/${saved}` : `${window.location.origin}/build/${saved}`) : ''

  return (
    <div>
      <PanelHead title="Bike Summary" sub={STATIC_MODE ? "Demo mode: priced in your browser" : "Prices confirmed by the server"} />
      <div className="p-6">
        {err && <p className="text-brand text-sm mb-4">{err}</p>}
        {!quote ? (
          <p className="text-sm text-ink/60">Calculating…</p>
        ) : (
          <>
            {quote.lines.map((l) => (
              <Line key={l.kind + l.slug} label={l.name} value={l.price} sub={l.kind === 'pack' && l.saving ? `You save ${inr(l.saving)}` : l.kind.toUpperCase()} />
            ))}
            <div className="flex justify-between pt-4 mt-2 border-t-2 border-coal font-display font-bold text-2xl"><span>Total</span><span>{inr(quote.total)}</span></div>
            <p className="text-[11px] text-ink/50 mt-2">Ex-showroom. Excludes registration, insurance and fitting.</p>
          </>
        )}

        <div className="mt-8 space-y-3">
          {!saved ? (
            <button onClick={save} className="btn-dark w-full">Save &amp; share build</button>
          ) : (
            <div className="bg-mist p-4">
              <p className="text-xs uppercase tracking-widest text-ink/60">Build code</p>
              <p className="font-display font-bold text-3xl tracking-[0.2em]">{saved}</p>
              <div className="flex gap-2 mt-3">
                <input readOnly value={shareUrl} className="flex-1 border px-2 py-1 text-xs bg-white" />
                <button className="btn-dark !px-3 !py-1 text-xs" onClick={() => { navigator.clipboard?.writeText(shareUrl); setCopied(true) }}>{copied ? 'Copied' : 'Copy'}</button>
              </div>
              <Link to={`/build/${saved}`} className="text-xs underline mt-2 inline-block">Open build page</Link>
            </div>
          )}
          <button onClick={() => onEnquire(saved ?? undefined)} className="btn-red w-full">Enquire with this build</button>
          <button onClick={() => window.print()} className="btn-outline w-full text-coal">Print summary</button>
        </div>
      </div>
    </div>
  )
}
