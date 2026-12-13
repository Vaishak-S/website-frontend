import { useEffect, useRef, useState } from 'react'

/**
 * Synthesised inline-triple exhaust note (Web Audio API).
 * A 4-stroke triple fires 1.5 times per crank revolution, so pitch = rpm / 60 * 1.5.
 * "Akrapovič" mode opens the filter, boosts the low end and adds over-run crackle.
 */
type Mode = 'stock' | 'akrapovic'

interface Graph {
  ctx: AudioContext
  osc1: OscillatorNode
  osc2: OscillatorNode
  lfo: OscillatorNode
  filter: BiquadFilterNode
  shelf: BiquadFilterNode
  master: GainNode
  crackle: GainNode
  noise: AudioBufferSourceNode
}

function shaper(ctx: AudioContext, amount: number) {
  const ws = ctx.createWaveShaper()
  const n = 1024
  const curve = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1
    curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x))
  }
  ws.curve = curve
  return ws
}

export function useEngine() {
  const g = useRef<Graph | null>(null)
  const [running, setRunning] = useState(false)
  const [rpm, setRpmState] = useState(1300)
  const [mode, setModeState] = useState<Mode>('stock')
  const modeRef = useRef<Mode>('stock')

  function apply(r: number, m: Mode, ramp = 0.08) {
    const gr = g.current
    if (!gr) return
    const t = gr.ctx.currentTime
    const f = (r / 60) * 1.5
    gr.osc1.frequency.setTargetAtTime(f, t, ramp)
    gr.osc2.frequency.setTargetAtTime(f * 2, t, ramp)
    gr.lfo.frequency.setTargetAtTime(f / 3, t, ramp)
    const load = (r - 1200) / 10000
    gr.filter.frequency.setTargetAtTime((m === 'akrapovic' ? 700 : 420) + load * (m === 'akrapovic' ? 2600 : 1500), t, ramp)
    gr.filter.Q.setTargetAtTime(m === 'akrapovic' ? 3.2 : 1.2, t, ramp)
    gr.shelf.gain.setTargetAtTime(m === 'akrapovic' ? 9 : 2, t, ramp)
    gr.master.gain.setTargetAtTime((m === 'akrapovic' ? 0.2 : 0.13) + load * 0.08, t, ramp)
  }

  function start() {
    if (g.current) return
    const ctx = new AudioContext()
    const osc1 = ctx.createOscillator()
    osc1.type = 'sawtooth'
    const osc2 = ctx.createOscillator()
    osc2.type = 'square'
    const o2g = ctx.createGain()
    o2g.gain.value = 0.35
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.35
    const am = ctx.createGain()
    am.gain.value = 0.65
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    const shelf = ctx.createBiquadFilter()
    shelf.type = 'lowshelf'
    shelf.frequency.value = 160
    const master = ctx.createGain()
    master.gain.value = 0
    const dist = shaper(ctx, 6)

    // pink-ish noise for crackle
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.02 ? 1 : 0.1)
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    noise.loop = true
    const crackle = ctx.createGain()
    crackle.gain.value = 0

    osc1.connect(am)
    osc2.connect(o2g).connect(am)
    lfo.connect(lfoGain).connect(am.gain)
    am.connect(dist).connect(shelf).connect(filter).connect(master)
    noise.connect(crackle).connect(master)
    master.connect(ctx.destination)
    ;[osc1, osc2, lfo, noise].forEach((n) => n.start())
    g.current = { ctx, osc1, osc2, lfo, filter, shelf, master, crackle, noise }
    apply(1300, modeRef.current, 0.01)
    setRunning(true)
  }

  function stop() {
    const gr = g.current
    if (!gr) return
    gr.master.gain.setTargetAtTime(0, gr.ctx.currentTime, 0.05)
    setTimeout(() => gr.ctx.close(), 300)
    g.current = null
    setRunning(false)
    setRpmState(1300)
  }

  function setRpm(r: number) {
    const gr = g.current
    // throttle closed after high revs: over-run crackle on the Akrapovič
    if (gr && modeRef.current === 'akrapovic' && r < rpm - 2500) {
      const t = gr.ctx.currentTime
      gr.crackle.gain.cancelScheduledValues(t)
      gr.crackle.gain.setValueAtTime(0.9, t)
      gr.crackle.gain.setTargetAtTime(0, t + 0.15, 0.25)
    }
    setRpmState(r)
    apply(r, modeRef.current)
  }

  function setMode(m: Mode) {
    modeRef.current = m
    setModeState(m)
    apply(rpm, m)
  }

  useEffect(() => () => { g.current?.ctx.close() }, [])
  return { running, rpm, mode, start, stop, setRpm, setMode }
}

export default function EngineSound({ compact = false, dark = true }: { compact?: boolean; dark?: boolean }) {
  const e = useEngine()
  const revTimer = useRef<number | null>(null)

  function blip() {
    if (!e.running) e.start()
    let r = 1300
    if (revTimer.current) clearInterval(revTimer.current)
    revTimer.current = window.setInterval(() => {
      r += 900
      if (r >= 10500) {
        clearInterval(revTimer.current!)
        setTimeout(() => e.setRpm(1300), 120)
        return
      }
      e.setRpm(r)
    }, 45)
  }

  const box = dark ? 'bg-white/5 border-white/15 text-white' : 'bg-mist border-black/10 text-coal'
  return (
    <div className={`border ${box} p-6 ${compact ? '' : 'md:p-10'}`}>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {(['stock', 'akrapovic'] as const).map((m) => (
          <button
            key={m}
            onClick={() => e.setMode(m)}
            className={`btn !px-4 !py-2 border ${e.mode === m ? 'bg-brand border-brand text-white' : 'border-current opacity-70 hover:opacity-100'}`}
          >
            {m === 'stock' ? 'Stock silencer' : 'Akrapovič Racing Line'}
          </button>
        ))}
      </div>

      <div className="flex items-end gap-6 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest opacity-60">Engine speed</p>
          <p className="font-display font-bold text-5xl tabular-nums">{e.rpm.toLocaleString('en-IN')}<span className="text-xl opacity-60 ml-1">rpm</span></p>
        </div>
        <div className="flex-1 h-3 bg-current/10 relative overflow-hidden rounded-full" style={{ background: 'rgba(127,127,127,.25)' }}>
          <div className="absolute inset-y-0 left-0 bg-brand transition-[width] duration-75" style={{ width: `${((e.rpm - 1000) / 11000) * 100}%` }} />
          <div className="absolute inset-y-0 bg-white/40" style={{ left: `${(10250 / 11000) * 100}%`, width: 2 }} />
        </div>
      </div>

      <input
        type="range" min={1300} max={11500} step={50} value={e.rpm}
        onChange={(ev) => { if (!e.running) e.start(); e.setRpm(+ev.target.value) }}
        className="w-full accent-[#cd192d] mb-6" aria-label="Engine speed"
      />

      <div className="flex flex-wrap gap-3">
        {e.running ? (
          <button className="btn-outline" onClick={e.stop}>■ Stop engine</button>
        ) : (
          <button className="btn-red" onClick={e.start}>▶ Start engine</button>
        )}
        <button className="btn-outline" onClick={blip}>Blip throttle</button>
      </div>
      <p className="text-[11px] opacity-50 mt-4">Synthesised in your browser with the Web Audio API to give a feel for the difference, not a recording. Mind your volume.</p>
    </div>
  )
}
