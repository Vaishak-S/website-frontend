import { useEffect, useState } from 'react'
import { api, type Accessory, type Motorcycle, type Pack } from './api'

export interface Catalogue {
  model: Motorcycle
  accessories: Accessory[]
  categories: { name: string; count: number }[]
  packs: Pack[]
}

let cache: Promise<Catalogue> | null = null

function load(slug: string): Promise<Catalogue> {
  if (!cache) {
    cache = Promise.all([api.model(slug), api.accessories(slug), api.packs(slug)])
      .then(([model, acc, packs]) => ({ model, accessories: acc.items, categories: acc.categories, packs }))
      .catch((e) => {
        cache = null
        throw e
      })
  }
  return cache
}

export function useCatalogue(slug = 'daytona-660') {
  const [data, setData] = useState<Catalogue | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    load(slug)
      .then((d) => alive && setData(d))
      .catch((e: Error) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [slug])
  return { data, error }
}

/** Mirrors backend/app/pricing.py for instant feedback; the server total is authoritative. */
export function estimate(cat: Catalogue, colour: string, packs: string[], accessories: string[]) {
  const accBy = Object.fromEntries(cat.accessories.map((a) => [a.slug, a]))
  const c = cat.model.colours.find((x) => x.slug === colour)
  let total = cat.model.base_price + (c?.price_delta ?? 0)
  const covered = new Set<string>()
  const coveredBy: Record<string, string> = {}
  for (const ps of packs) {
    const p = cat.packs.find((x) => x.slug === ps)
    if (!p) continue
    const items = p.accessory_slugs.filter((i) => !covered.has(i))
    const gross = items.reduce((s, i) => s + accBy[i].price, 0)
    total += Math.round((gross * (100 - p.discount_pct)) / 100)
    items.forEach((i) => {
      covered.add(i)
      coveredBy[i] = p.name
    })
  }
  for (const a of accessories) if (!covered.has(a) && accBy[a]) total += accBy[a].price
  return { total, covered, coveredBy }
}
