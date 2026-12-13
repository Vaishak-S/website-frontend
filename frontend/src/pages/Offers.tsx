import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { inr } from '../lib/api'
import { useCatalogue } from '../lib/useCatalogue'
import { Breadcrumb } from './Overview'

function Slider({ label, value, set, min, max, step, fmt }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; fmt: (n: number) => string }) {
  return (
    <label className="block mb-6">
      <span className="flex justify-between text-sm mb-2"><span className="uppercase tracking-wider text-ink/60 text-xs">{label}</span><strong>{fmt(value)}</strong></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} className="w-full accent-[#cd192d]" />
    </label>
  )
}

export default function Offers() {
  const { data } = useCatalogue()
  const base = data?.model.base_price ?? 988400
  const akraPrice = data?.accessories.find((a) => a.slug.startsWith('akrapovic'))?.price ?? 168369
  const [withAkra, setWithAkra] = useState(true)
  const [down, setDown] = useState(20)
  const [rate, setRate] = useState(9.5)
  const [months, setMonths] = useState(36)

  const price = base + (withAkra ? akraPrice : 0)
  const { emi, loan, interest } = useMemo(() => {
    const loan = price * (1 - down / 100)
    const r = rate / 12 / 100
    const emi = r === 0 ? loan / months : (loan * r * (1 + r) ** months) / ((1 + r) ** months - 1)
    return { emi, loan, interest: emi * months - loan }
  }, [price, down, rate, months])

  return (
    <section className="bg-mist">
      <div className="mx-auto max-w-7xl px-6 pt-6">
        <Breadcrumb light={false} items={[['Bikes'], ['Sport'], ['Daytona 660', '/motorcycles/sport/daytona-660'], ['Latest Offers']]} />
      </div>
      <div className="mx-auto max-w-6xl px-6 py-14">
        <h1 className="h-display text-6xl mb-3">Finance Calculator</h1>
        <p className="text-ink/70 mb-10">Estimate a monthly payment for your Daytona 660, with or without the Akrapovič system rolled into the loan.</p>
        <div className="grid md:grid-cols-2 gap-10">
          <div className="bg-white p-8">
            <label className="flex items-center gap-3 mb-8 cursor-pointer">
              <input type="checkbox" checked={withAkra} onChange={(e) => setWithAkra(e.target.checked)} className="h-5 w-5 accent-[#cd192d]" />
              <span>Include Akrapovič Racing Line ({inr(akraPrice)})</span>
            </label>
            <Slider label="Down payment" value={down} set={setDown} min={10} max={60} step={5} fmt={(n) => `${n}%`} />
            <Slider label="Interest rate (p.a.)" value={rate} set={setRate} min={7} max={16} step={0.25} fmt={(n) => `${n}%`} />
            <Slider label="Tenure" value={months} set={setMonths} min={12} max={60} step={6} fmt={(n) => `${n} months`} />
          </div>
          <div className="bg-coal text-white p-8 flex flex-col">
            <p className="text-white/60 uppercase tracking-widest text-xs">Estimated EMI</p>
            <p className="font-display font-bold text-6xl my-2">{inr(Math.round(emi))}</p>
            <p className="text-white/60 text-sm mb-8">per month for {months} months</p>
            <dl className="space-y-3 text-sm flex-1">
              {[['Ex-showroom + accessories', price], ['Down payment', price - loan], ['Loan amount', loan], ['Total interest', interest]].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-white/10 pb-2"><dt className="text-white/60">{k}</dt><dd>{inr(Math.round(v as number))}</dd></div>
              ))}
            </dl>
            <Link to="/configure/daytona-660" className="btn-red chev mt-8 self-start">Build yours</Link>
            <p className="text-[11px] text-white/40 mt-4">Illustrative only. Excludes registration, insurance and taxes, and is not a finance offer.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
