import { mockApi } from './mockApi'

export interface Colour {
  slug: string
  name: string
  primary: string
  secondary: string
  accent: string
  price_delta: number
}

export interface Motorcycle {
  slug: string
  name: string
  year: number
  category: string
  base_price: number
  tagline: string
  summary: string
  specs: Record<string, Record<string, string>>
  colours: Colour[]
}

export interface Accessory {
  slug: string
  name: string
  category: string
  price: number
  mrp: number | null
  brand: string
  part_number: string | null
  description: string
  featured: boolean
  aftermarket: boolean
  indicative: boolean
  visual: string | null
  replaces: string | null
  warning: string | null
  source_url: string | null
  highlights: string[]
  image: string | null
  fitted_images: Record<string, string>
  specs: Record<string, string>
  compatibility: string | null
  availability: string | null
}

export interface Pack {
  slug: string
  name: string
  description: string
  discount_pct: number
  featured: boolean
  accessory_slugs: string[]
  /** bike shown with this pack fitted, per colour slug */
  fitted_images: Record<string, string>
  gross: number
  price: number
  items: { slug: string; name: string; price: number; image: string | null }[]
}

export interface QuoteLine {
  kind: 'model' | 'colour' | 'pack' | 'accessory'
  slug: string
  name: string
  price: number
  includes?: string[]
  saving?: number
}

export interface Quote {
  model_slug: string
  colour_slug: string
  pack_slugs: string[]
  accessory_slugs: string[]
  total: number
  lines: QuoteLine[]
}

export interface BuildSelection {
  model_slug: string
  colour_slug: string
  pack_slugs: string[]
  accessory_slugs: string[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = typeof body.detail === 'string' ? body.detail : body.detail?.[0]?.msg ?? detail
    } catch { /* ignore */ }
    throw new Error(detail)
  }
  return res.json() as Promise<T>
}

const httpApi = {
  model: (slug: string) => request<Motorcycle>(`/models/${slug}`),
  accessories: (slug: string) =>
    request<{ categories: { name: string; count: number }[]; items: Accessory[] }>(`/models/${slug}/accessories`),
  packs: (slug: string) => request<Pack[]>(`/models/${slug}/packs`),
  quote: (sel: BuildSelection) => request<Quote>('/quote', { method: 'POST', body: JSON.stringify(sel) }),
  saveBuild: (sel: BuildSelection) =>
    request<Quote & { code: string }>('/builds', { method: 'POST', body: JSON.stringify(sel) }),
  getBuild: (code: string) => request<Quote & { code: string; created_at: string }>(`/builds/${code}`),
  enquire: (body: Record<string, string>) =>
    request<{ id: number; message: string }>('/enquiries', { method: 'POST', body: JSON.stringify(body) }),
}

export const STATIC_MODE = import.meta.env.VITE_STATIC === '1'
export const api: typeof httpApi = STATIC_MODE ? mockApi : httpApi

export const inr = (n: number) =>
  '₹ ' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
