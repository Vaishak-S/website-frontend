import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { IMG, media } from '../lib/media'
import { inr, type Accessory } from '../lib/api'
import { useCatalogue } from '../lib/useCatalogue'
import { Loading } from './InDetail'
import { Breadcrumb } from './Overview'


const ICONS: Record<string, string> = {
  LUGGAGE: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm2 0h4V4h-4Z',
  COMFORT: 'M3 13c0-2 2-3 4-3h6c3 0 4-3 6-3 1.5 0 2 1 2 2v3c0 2-1.5 3-3 3H5c-1.2 0-2-.8-2-2Zm2 5h14v2H5Z',
  ELECTRICAL: 'M13 2 4 14h7l-1 8 9-12h-7Z',
  PERFORMANCE: 'M12 4a10 10 0 0 0-10 10c0 1.7.4 3.3 1.2 4.7h17.6A9.9 9.9 0 0 0 22 14 10 10 0 0 0 12 4Zm1.4 11.4a2 2 0 1 1-2.8-2.8L17 8Z',
  PROTECTION: 'M12 2 4 5v6c0 5 3.5 9.7 8 11 4.5-1.3 8-6 8-11V5Z',
  STYLING: 'M12 2l2.9 6.9L22 10l-5.5 4.7L18 22l-6-3.6L6 22l1.5-7.3L2 10l7.1-1.1Z',
  SECURITY: 'M6 10V8a6 6 0 1 1 12 0v2h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1Zm2 0h8V8a4 4 0 0 0-8 0Z',
  GARAGE: 'M2 10 12 3l10 7v11h-4v-8H6v8H2Z',
}

export function AccessoryThumb({ a, className = '' }: { a: Accessory; className?: string }) {
  // Accessories are always shown as the item on its own, never fitted to the bike.
  if (a.image)
    return (
      <div className={`bg-gradient-to-b from-white to-smoke flex items-center justify-center overflow-hidden ${className}`}>
        <img src={media(a.image)} alt={a.name} loading="lazy" className="h-full w-full object-contain p-2" />
      </div>
    )
  return (
    <div className={`bg-gradient-to-br from-smoke to-[#dcdcdc] flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 24 24" className="h-14 w-14 text-coal/70" fill="currentColor"><path d={ICONS[a.category] ?? ICONS.STYLING} /></svg>
    </div>
  )
}

export default function Accessories() {
  const { data, error } = useCatalogue()
  const [cat, setCat] = useState('ALL')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')

  const items = useMemo(() => {
    if (!data) return []
    let list = data.accessories.filter((a) =>
      cat === 'ALL' ? true : cat === 'FEATURED' ? a.featured : a.category === cat,
    )
    if (q) {
      const s = q.toLowerCase()
      list = list.filter((a) => `${a.name} ${a.brand} ${a.description}`.toLowerCase().includes(s))
    }
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'featured') list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured))
    return list
  }, [data, cat, q, sort])

  if (!data) return <Loading error={error} />
  const kitSlugs = new Set(data.packs.filter((p) => p.featured).flatMap((p) => p.accessory_slugs))

  return (
    <>
      <section className="relative bg-black text-white overflow-hidden">
        <img src={IMG.neonPair} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-6 pt-6">
          <Breadcrumb items={[['Bikes'], ['Sport'], ['Daytona 660', '/motorcycles/sport/daytona-660'], ['Accessories']]} />
        </div>
        <div className="relative mx-auto max-w-7xl px-6 py-24">
          <h1 className="h-display text-6xl mb-3">Daytona 660 Accessories</h1>
          <p className="text-white/70 max-w-2xl">
            Make it yours with {data.accessories.length} accessories built for the Daytona 660, now including the
            Akrapovič Racing Line titanium full system.
          </p>
        </div>
      </section>

      <section className="bg-white sticky top-[6.5rem] md:top-14 z-20 border-b">
        <div className="mx-auto max-w-7xl px-6 py-3 flex flex-wrap items-center gap-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto sm:flex-1">
            {[{ name: 'ALL', count: data.accessories.length }, ...data.categories].map((c) => (
              <button key={c.name} onClick={() => setCat(c.name)}
                className={`whitespace-nowrap px-4 py-2 text-xs font-display font-semibold tracking-wider border ${cat === c.name ? 'bg-coal text-white border-coal' : 'border-black/15 hover:border-coal'}`}>
                {c.name} <span className="opacity-60">({c.count})</span>
              </button>
            ))}
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search accessories" className="border border-black/20 px-3 py-2 text-sm flex-1 min-w-0 sm:flex-none sm:w-48" />
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="border border-black/20 px-3 py-2 text-sm">
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </section>

      <section className="bg-mist">
        <div className="mx-auto max-w-7xl px-6 py-10 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
          {items.map((a) => (
            <article key={a.slug} className={`bg-white flex hover:shadow-xl transition-shadow ${a.aftermarket ? 'col-span-full flex-col md:flex-row ring-2 ring-brand' : 'flex-col'}`}>
              <AccessoryThumb a={a} className={a.aftermarket ? 'md:w-1/2 aspect-[16/9] p-6' : 'aspect-[16/9] p-3'} />
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] tracking-widest font-semibold text-ink/50">{a.category}</span>
                  {a.aftermarket && <span className="text-[10px] tracking-widest font-semibold bg-coal text-white px-1.5 py-0.5">{a.brand.toUpperCase()}</span>}
                </div>
                <h3 className="font-display font-semibold text-lg leading-tight mb-2">{a.name}</h3>
                <p className="text-sm text-ink/70 flex-1 min-h-[3.75rem]">{a.description}</p>
                {a.highlights.length > 0 && (
                  <ul className="mt-3 text-sm space-y-1">
                    {a.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-brand">✓</span>{h}</li>)}
                  </ul>
                )}
                {a.warning && <p className="mt-3 text-xs text-brand">{a.warning}</p>}
                <div className="flex items-end justify-between mt-4">
                  <div>
                    {a.mrp && <p className="text-xs line-through text-ink/40">{inr(a.mrp)}</p>}
                    <p className="font-display font-semibold text-lg">{inr(a.price)}</p>
                  </div>
                  <div className="flex gap-2">
                    {kitSlugs.has(a.slug) && <Link to="/motorcycles/sport/daytona-660/race-kit" className="btn-outline text-coal !px-4 !py-2 text-xs">In Race Kit</Link>}
                    <Link to={`/configure/daytona-660?step=4&add=${a.slug}`} className="btn-red !px-4 !py-2 text-xs">Add to build</Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {items.length === 0 && <p className="col-span-full text-center py-16 text-ink/60">No accessories match “{q}”.</p>}
        </div>
      </section>
    </>
  )
}
