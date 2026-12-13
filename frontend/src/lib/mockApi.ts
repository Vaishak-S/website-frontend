/**
 * Static demo mode (VITE_STATIC=1): the same API surface, served from bundled seed data
 * with builds/enquiries kept in localStorage. Mirrors backend/app/pricing.py.
 */
import seed from './seed.json'
import type { Accessory, BuildSelection, Motorcycle, Pack, Quote, QuoteLine } from './api'

const CATEGORY_ORDER = ['FEATURED', 'LUGGAGE', 'COMFORT', 'ELECTRICAL', 'PERFORMANCE', 'PROTECTION', 'STYLING', 'SECURITY', 'GARAGE']

const accessories: Accessory[] = seed.accessories.map((a) => ({
  mrp: null, brand: 'TRIUNPH', part_number: null, featured: false, aftermarket: false, indicative: true,
  replaces: null, warning: null, source_url: null, highlights: [],
  image: null, fitted_images: {}, specs: {}, compatibility: null, availability: null, ...a,
} as Accessory))
const accBy = Object.fromEntries(accessories.map((a) => [a.slug, a]))

const packs: Pack[] = seed.packs.map((p) => {
  const gross = p.accessory_slugs.reduce((s, i) => s + accBy[i].price, 0)
  return {
    featured: false, fitted_images: {}, ...p, gross,
    price: Math.round((gross * (100 - p.discount_pct)) / 100),
    items: p.accessory_slugs.map((s) => ({ slug: s, name: accBy[s].name, price: accBy[s].price, image: accBy[s].image })),
  } as Pack
})

const model: Motorcycle = { ...(seed.models[0] as unknown as Motorcycle), colours: seed.colours }

const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 120))
const fail = (msg: string) => Promise.reject(new Error(msg))

function quote(sel: BuildSelection): Quote {
  const colour = model.colours.find((c) => c.slug === sel.colour_slug)
  if (!colour) throw new Error(`Colour '${sel.colour_slug}' is not offered`)
  const uniq = (xs: string[]) => [...new Set(xs)]
  const pk = uniq(sel.pack_slugs), ac = uniq(sel.accessory_slugs)
  const lines: QuoteLine[] = [
    { kind: 'model', slug: model.slug, name: `${model.name} ${model.year}`, price: model.base_price },
    { kind: 'colour', slug: colour.slug, name: colour.name, price: colour.price_delta },
  ]
  const covered = new Set<string>()
  let total = model.base_price + colour.price_delta
  for (const s of pk) {
    const p = packs.find((x) => x.slug === s)
    if (!p) throw new Error(`Unknown pack '${s}'`)
    const items = p.accessory_slugs.filter((i) => !covered.has(i))
    const gross = items.reduce((t, i) => t + accBy[i].price, 0)
    const price = Math.round((gross * (100 - p.discount_pct)) / 100)
    items.forEach((i) => covered.add(i))
    total += price
    lines.push({ kind: 'pack', slug: p.slug, name: p.name, price, includes: items, saving: gross - price })
  }
  for (const s of ac) {
    const a = accBy[s]
    if (!a) throw new Error(`Unknown accessory '${s}'`)
    if (covered.has(s)) continue
    total += a.price
    lines.push({ kind: 'accessory', slug: a.slug, name: a.name, price: a.price })
  }
  return { model_slug: model.slug, colour_slug: colour.slug, pack_slugs: pk, accessory_slugs: ac, total, lines }
}

function store<T>(key: string): Record<string, T> {
  try { return JSON.parse(localStorage.getItem(key) ?? '{}') } catch { return {} }
}
function save(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* ignore */ }
}

export const mockApi = {
  model: (slug: string) => (slug === model.slug ? delay(model) : fail('Model not found')),
  accessories: () => {
    const counts: Record<string, number> = Object.fromEntries(CATEGORY_ORDER.map((c) => [c, 0]))
    accessories.forEach((a) => { counts[a.category]++; if (a.featured) counts.FEATURED++ })
    return delay({ categories: CATEGORY_ORDER.map((name) => ({ name, count: counts[name] })), items: accessories })
  },
  packs: () => delay(packs),
  quote: (sel: BuildSelection) => { try { return delay(quote(sel)) } catch (e) { return fail((e as Error).message) } },
  saveBuild: (sel: BuildSelection) => {
    try {
      const q = quote(sel)
      const code = Math.random().toString(16).slice(2, 8).toUpperCase()
      const builds = store<BuildSelection & { created_at: string }>('TRIUNPH-demo-builds')
      builds[code] = { ...sel, created_at: new Date().toISOString() }
      save('TRIUNPH-demo-builds', builds)
      return delay({ code, ...q })
    } catch (e) { return fail((e as Error).message) }
  },
  getBuild: (code: string) => {
    const b = store<BuildSelection & { created_at: string }>('TRIUNPH-demo-builds')[code.toUpperCase()]
    return b ? delay({ code: code.toUpperCase(), created_at: b.created_at, ...quote(b) }) : fail('Build not found')
  },
  enquire: (body: Record<string, string>) => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email ?? '')) return fail('Enter a valid email address')
    const digits = (body.phone ?? '').replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 13) return fail('Enter a valid phone number')
    const list = store<unknown>('TRIUNPH-demo-enquiries')
    const id = Object.keys(list).length + 1
    list[id] = { ...body, created_at: new Date().toISOString() }
    save('TRIUNPH-demo-enquiries', list)
    return delay({ id, message: 'Thanks! A TRIUNPH dealer will contact you shortly. (Demo mode: saved in this browser.)' })
  },
}
