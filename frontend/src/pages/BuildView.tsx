import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PhotoBike, { pickBikeView } from '../components/PhotoBike'
import { useEnquire } from '../components/EnquireModal'
import { api, inr, type Quote } from '../lib/api'
import { useCatalogue } from '../lib/useCatalogue'
import { Loading } from './InDetail'

export default function BuildView() {
  const { code = '' } = useParams()
  const { data, error } = useCatalogue()
  const { open } = useEnquire()
  const [build, setBuild] = useState<(Quote & { code: string; created_at: string }) | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    api.getBuild(code).then(setBuild).catch((e: Error) => setErr(e.message))
  }, [code])

  if (err) return <div className="py-24 text-center"><p className="h-display text-3xl mb-4">{err}</p><Link to="/configure/daytona-660" className="btn-red">Start a new build</Link></div>
  if (!data || !build) return <Loading error={error} />

  const colour = data.model.colours.find((c) => c.slug === build.colour_slug)!
  const view = pickBikeView(colour.slug, data.packs.filter((p) => build.pack_slugs.includes(p.slug)))

  return (
    <section className="bg-mist">
      <div className="mx-auto max-w-7xl px-6 py-12 grid lg:grid-cols-[1.4fr_1fr] gap-10">
        <div className="bg-white p-6">
          <p className="text-xs uppercase tracking-widest text-ink/60">Build {build.code} · saved {new Date(build.created_at).toLocaleDateString('en-IN')}</p>
          <h1 className="h-display text-5xl mb-2">My Daytona 660</h1>
          <p className="text-ink/70 mb-4">{colour.name}</p>
          <PhotoBike view={view} className="w-full my-6" />
        </div>
        <div className="bg-white p-6">
          <h2 className="h-display text-3xl mb-4">Specification</h2>
          {build.lines.map((l) => (
            <div key={l.kind + l.slug} className="flex justify-between gap-4 py-2 border-b border-black/5 text-sm">
              <span>{l.name}<span className="block text-[10px] tracking-widest text-ink/50">{l.kind.toUpperCase()}</span></span>
              <span className="tabular-nums">{l.price ? inr(l.price) : 'Included'}</span>
            </div>
          ))}
          <div className="flex justify-between pt-4 mt-2 border-t-2 border-coal font-display font-bold text-2xl"><span>Total</span><span>{inr(build.total)}</span></div>
          <div className="mt-8 space-y-3 no-print">
            <button className="btn-red w-full" onClick={() => open(build.code)}>Enquire with this build</button>
            <Link className="btn-dark w-full" to={`/configure/daytona-660?step=4&build=${build.code}`}>Edit this build</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
