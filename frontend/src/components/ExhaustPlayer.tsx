import { useEffect, useRef, useState } from 'react'
import { media } from '../lib/media'
import { BAND_COUNT, CH, CHANNELS, EXHAUST_FEATURES, FEATURE_FPS } from '../lib/exhaustPeaks'

type Mode = 'stock' | 'akrapovic'

const OPTIONS: Record<Mode, { title: string; text: string; src: string }> = {
  stock: { title: 'Stock silencer', text: 'Factory stainless-steel underslung silencer.', src: media('audio-exhaust-stock.mp3') },
  akrapovic: { title: 'Akrapovič Racing Line', text: 'Titanium full system with a deeper, harder-edged voice.', src: media('audio-exhaust-akrapovic.mp3') },
}
const MODES = Object.keys(OPTIONS) as Mode[]
const FADE_MS = 350
const RED = '#cd192d'

/**
 * "Feel the sound": a round START ENGINE button inside concentric rings that ripple with the
 * real recording, plus a Stock / Akrapovič Racing Line choice.
 * Plain <audio> elements (works in the file:// demo too). The rings read features pre-computed by
 * scripts/analyse_exhaust_audio.py: inner rings follow the bass bands and outer rings the treble,
 * bass shakes the graphic, onsets (shifts, blips) fire shockwaves, and the engine pitch sets the ripple speed.
 */
export default function FeelTheSound() {
  const audio = { stock: useRef<HTMLAudioElement>(null), akrapovic: useRef<HTMLAudioElement>(null) }
  const canvas = useRef<HTMLCanvasElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const word = useRef<HTMLSpanElement>(null)
  const redraw = useRef(() => {})
  const [mode, setMode] = useState<Mode>('stock')
  const [playing, setPlaying] = useState(false)
  const live = useRef({ mode: 'stock' as Mode, playing: false })
  const fades = useRef(new Map<HTMLAudioElement, number>())

  live.current.mode = mode
  live.current.playing = playing

  const el = (m: Mode) => audio[m].current!

  function fade(a: HTMLAudioElement, to: number, then?: () => void) {
    const prev = fades.current.get(a)
    if (prev) cancelAnimationFrame(prev)
    const from = a.volume
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / FADE_MS))
      a.volume = Math.max(0, Math.min(1, from + (to - from) * k))
      if (k < 1) fades.current.set(a, requestAnimationFrame(step))
      else { fades.current.delete(a); then?.() }
    }
    fades.current.set(a, requestAnimationFrame(step))
  }

  async function start() {
    const a = el(mode)
    a.currentTime = 0
    a.volume = 0
    try { await a.play() } catch { return }
    fade(a, 1)
    setPlaying(true)
  }

  function stop() {
    const a = el(mode)
    fade(a, 0, () => { a.pause(); a.currentTime = 0 })
    setPlaying(false)
  }

  function choose(next: Mode) {
    if (next === mode) return
    if (playing) {
      const from = el(mode)
      const to = el(next)
      const frac = from.duration ? from.currentTime / from.duration : 0
      to.currentTime = (to.duration || 0) * Math.min(frac, 0.98)
      to.volume = 0
      to.play().then(() => fade(to, 1)).catch(() => {})
      fade(from, 0, () => from.pause())
    }
    setMode(next)
  }

  useEffect(() => () => MODES.forEach((m) => audio[m].current?.pause()), [])

  // ring animation, driven by the pre-computed features of the recording that is playing
  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const reduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let w = 0
    let prev = performance.now()
    let phase = 0
    let lastOnset = -1
    let prevFlux = 0
    const bands = new Float32Array(BAND_COUNT)
    const f = { bass: 0, bassSlow: 0, level: 0, pitch: 0, treble: 0, kick: 0 }
    const waves: { t0: number; power: number; heavy: number }[] = []
    let akra = 0 // 0 = stock style, 1 = Akrapovič style; eased so switching morphs between them
    let spin = 0
    let lastSurge = -1

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = cv.clientWidth
      cv.width = w * dpr
      cv.height = w * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cv)

    // envelope follower: quick to rise, slower to fall, like a VU meter
    const follow = (cur: number, target: number, dt: number) =>
      cur + (target - cur) * (1 - Math.exp(-dt * (target > cur ? 28 : 7)))

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const t = now / 1000
      const s = live.current

      // read this moment of the recording (all zeros when the engine is off)
      const a = audio[s.mode].current
      const on = s.playing && !!a && !a.paused
      const feat = EXHAUST_FEATURES[s.mode]
      const frames = feat.length / CHANNELS
      const fi = on ? Math.min(frames - 1, Math.floor(a!.currentTime * FEATURE_FPS)) * CHANNELS : -1
      const at = (ch: number) => (fi < 0 ? 0 : feat[fi + ch] / 255)

      for (let i = 0; i < BAND_COUNT; i++) bands[i] = follow(bands[i], at(i), dt)
      f.bass = follow(f.bass, at(CH.bass), dt)
      f.bassSlow += (at(CH.bass) - f.bassSlow) * (1 - Math.exp(-dt * 1.5))
      akra += ((s.mode === 'akrapovic' ? 1 : 0) - akra) * (1 - Math.exp(-dt * 4))
      f.level = follow(f.level, at(CH.level), dt)
      f.pitch += (at(CH.pitch) - f.pitch) * (1 - Math.exp(-dt * 3))
      let tr = 0
      for (let i = 9; i < BAND_COUNT; i++) tr += bands[i]
      f.treble = tr / (BAND_COUNT - 9)

      // onsets (gear shifts, throttle blips, pops): send a shockwave and kick the button
      const flux = at(CH.flux)
      if (!reduce && flux > 0.2 && flux >= prevFlux && t - lastOnset > 0.22) {
        lastOnset = t
        waves.push({ t0: t, power: Math.min(1, flux * 1.4), heavy: akra })
        f.kick = Math.max(f.kick, Math.min(1, 0.35 + flux))
      }
      // the Akrapovič is smooth, so it also fires on bass surges (the deep "whoomp" of each blip)
      const surge = at(CH.bass) - f.bassSlow
      if (!reduce && on && akra > 0.5 && surge > 0.09 && t - lastSurge > 0.32 && t - lastOnset > 0.2) {
        lastSurge = t
        waves.push({ t0: t, power: Math.min(1, 0.45 + surge * 2.5), heavy: 1 })
        f.kick = Math.max(f.kick, Math.min(1, 0.3 + surge * 2))
      }
      prevFlux = flux
      f.kick *= Math.exp(-dt * 5)

      // ripples travel faster as the engine note (rpm) climbs
      phase += dt * (0.7 + (on ? (f.pitch * 2.6 + f.level * 1.6) * (1 + 0.2 * akra) : 0))
      // Akrapovič: the whole field swirls, faster with bass
      spin += dt * akra * (on ? 0.3 + f.bass * 1.1 + f.kick * 1.6 : 0.12)

      const c = w / 2
      const cw = w / 1.3 // the visible box (canvas has 15% bleed on each side)
      const r0 = cw * 0.25
      const rings = BAND_COUNT
      const span = cw * 0.215

      // overall intensity: stock is calmer, the Akrapovič a touch livelier
      const vib = 0.55 + 0.15 * akra
      // vibration: bass and kicks shake the whole graphic a few pixels
      const shakeAmt = reduce ? 0 : (f.bass * f.bass * cw * 0.008 + f.kick * cw * 0.012) * vib * 0.6
      const sx = (Math.random() * 2 - 1) * shakeAmt
      const sy = (Math.random() * 2 - 1) * shakeAmt
      if (btn.current) {
        const sc = 1 + (f.kick * 0.05 + f.bass * 0.012) * vib
        btn.current.style.transform = `translate(-50%, -50%) translate(${sx * 0.6}px, ${sy * 0.6}px) scale(${sc})`
      }
      if (word.current) word.current.style.opacity = String(0.55 + f.level * 0.45)

      ctx.clearRect(0, 0, w, w)
      ctx.lineJoin = 'round'
      ctx.strokeStyle = RED
      const pts = 360
      // stock: busy, even ripples. Akrapovič: fewer, broader lobes sharpened into flame-like peaks
      const flame = (v: number) => Math.sign(v) * Math.abs(v) ** (1 - 0.45 * akra)
      const shape = (th: number, i: number) => {
        const busy =
          Math.sin(th * 7 + phase * 1.3 + i * 0.45) * 0.55 +
          Math.sin(th * 11 - phase * 1.9 + i * 0.3) * 0.3 +
          Math.sin(th * 3 + phase * 0.6 - i * 0.2) * 0.45
        if (akra < 0.01) return busy
        const deep =
          flame(Math.sin(th * 5 + phase * 1.1 + i * 0.25)) * 0.75 +
          Math.sin(th * 2 - phase * 0.7 + i * 0.15) * 0.35 +
          flame(Math.sin(th * 9 + phase * 2.1 - i * 0.4)) * 0.22
        return busy * (1 - akra) + deep * akra
      }
      // Akrapovič glow: a wide, faint stroke under each ring (shadowBlur would cost ~60% of the frame rate)
      const glow = akra * (0.35 + f.level * 0.5 + f.kick * 0.4)

      for (let i = 0; i < rings; i++) {
        const k = i / (rings - 1)
        // inner rings follow the bass bands, outer rings the treble bands
        const energyStock = bands[i] * 0.45 + f.level * 0.55
        const energyAkra = bands[i] * 0.3 + f.bass * 0.4 + f.level * 0.3
        const energy = energyStock + (energyAkra - energyStock) * akra
        const breathe = 0.022 + 0.02 * akra
        const base = r0 + 10 + k * span + (f.bass * cw * breathe * (1 - k * 0.5) + f.kick * cw * 0.028 * (1 - k)) * vib
        // Akrapovič rings twist against each other into a spiral; the twist opens up with the throttle
        const twist = spin + akra * i * (0.05 + f.level * 0.12 + f.kick * 0.12)
        const idle = (reduce ? 1.5 : 4 + Math.sin(t * 0.8 + i) * 1.2) * (0.5 + k)
        const amp = idle + (energy * cw * (0.05 + 0.025 * akra) * (0.4 + k) + f.kick * cw * (0.018 + 0.01 * akra)) * (0.4 + vib * 0.6)
        const buzz = (f.treble * 0.5 + bands[i] * 0.3) * cw * 0.006 * (1 - akra * 0.7) * vib * (reduce ? 0 : 1)
        const rumble = f.bass * f.bass * cw * (0.004 + 0.004 * akra) * (1 - k * (1 - akra * 0.6)) * vib * 0.7 * (reduce ? 0 : 1)
        ctx.beginPath()
        for (let j = 0; j <= pts; j++) {
          const th = (j / pts) * Math.PI * 2
          const r = base + amp * shape(th, i) +
            buzz * Math.sin(th * 29 + phase * 9 + i * 1.7) +
            rumble * Math.sin(th * (53 - 36 * akra) + t * 70 + i)
          const x = c + sx + Math.cos(th + twist) * r
          const y = c + sy + Math.sin(th + twist) * r
          j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.closePath()
        const lw = Math.max(2, cw * 0.009) * (1 + f.level * (0.5 + 0.6 * akra) * (1 - k) + akra * 0.15)
        const alpha = Math.min(1, 0.95 - k * 0.55 + energy * 0.15)
        if (glow > 0.02) {
          ctx.globalAlpha = alpha * glow * 0.16
          ctx.lineWidth = lw * 4.5
          ctx.stroke()
        }
        ctx.globalAlpha = alpha
        ctx.lineWidth = lw
        ctx.stroke()
      }

      // shockwaves from onsets: a wobbly ring that runs out past the others and fades
      for (let n = waves.length - 1; n >= 0; n--) {
        const p = (t - waves[n].t0) / 0.9
        if (p >= 1) { waves.splice(n, 1); continue }
        const wv = waves[n]
        // heavy (Akrapovič) waves come as a pair: a thick front and a trailing echo
        for (let e = 0; e < (wv.heavy > 0.5 ? 2 : 1); e++) {
          const q = p - e * 0.14
          if (q <= 0) continue
          const ease = 1 - (1 - q) ** 3
          const base = r0 + 10 + ease * span * (1.35 + 0.2 * wv.heavy)
          ctx.beginPath()
          for (let j = 0; j <= pts; j++) {
            const th = (j / pts) * Math.PI * 2
            const r = base + cw * (0.012 + 0.01 * wv.heavy) * shape(th, n * 3 + e)
            const x = c + sx + Math.cos(th + spin) * r
            const y = c + sy + Math.sin(th + spin) * r
            j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
          }
          ctx.closePath()
          ctx.globalAlpha = (1 - q) * wv.power * (e ? 0.5 : 1)
          ctx.lineWidth = Math.max(1.5, cw * (0.014 + 0.012 * wv.heavy) * (1 - q))
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      if (!reduce || s.playing) raf = requestAnimationFrame(draw)
      else raf = 0
    }
    raf = requestAnimationFrame(draw)
    redraw.current = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(draw) } }
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // with reduced motion the loop sleeps while idle; wake it when the engine starts
  useEffect(() => { if (playing) redraw.current() }, [playing])

  return (
    <section id="feel-the-sound" className="relative bg-white overflow-hidden" aria-label="Feel the sound">
      {MODES.map((m) => (
        <audio key={m} ref={audio[m]} src={OPTIONS[m].src} preload="auto" onEnded={() => m === live.current.mode && setPlaying(false)} />
      ))}

      {/* giant lettering: grey "feel the", brand-tinted "sound" that brightens with the engine */}
      <div aria-hidden className="pointer-events-none select-none absolute left-0 top-4 md:top-1/2 md:-translate-y-1/2 font-display font-bold uppercase leading-[0.82] text-[#ebebeb] text-[22vw] md:text-[13vw] tracking-tight pl-2">
        Feel<br />the<br />
        <span ref={word} className="text-[#f2c3c9] opacity-[0.55] transition-opacity duration-150">sound</span>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 py-16 md:py-24 grid md:grid-cols-[1.25fr_auto_1fr] items-center gap-10 md:gap-0">
        {/* rings + button */}
        <div className="relative mx-auto w-full max-w-[520px] aspect-square">
          {/* canvas is 130% of the box so loud ripples never clip */}
          <canvas ref={canvas} className="absolute -inset-[15%] h-[130%] w-[130%]" aria-hidden />
          <button
            ref={btn}
            onClick={playing ? stop : start}
            aria-pressed={playing}
            style={{ transform: 'translate(-50%, -50%)' }}
            className="group absolute left-1/2 top-1/2 w-[46%] aspect-square rounded-full bg-coal text-white ring-[6px] ring-white outline outline-[3px] outline-coal flex items-center justify-center will-change-transform hover:bg-black focus-visible:outline-brand"
          >
            <span className="h-display text-[clamp(22px,3.2vw,40px)] leading-[1.05] text-center transition-transform duration-300 group-hover:scale-105">
              {playing ? <>Stop<br />Engine</> : <>Start<br />Engine</>}
            </span>
          </button>
        </div>

        {/* divider */}
        <div className="hidden md:block w-px self-stretch bg-black/10 mx-12" aria-hidden />

        {/* exhaust choice */}
        <div role="radiogroup" aria-label="Exhaust" className="space-y-8 md:pl-4">
          {MODES.map((m) => {
            const on = mode === m
            return (
              <button key={m} role="radio" aria-checked={on} onClick={() => choose(m)} className="group block text-left w-full">
                <span className={`block h-[3px] mb-4 transition-all duration-500 ${on ? 'w-12 bg-brand' : 'w-6 bg-black/15 group-hover:bg-black/30'}`} />
                <span className={`block font-display font-bold text-3xl md:text-4xl transition-colors ${on ? 'text-coal' : 'text-black/25 group-hover:text-black/45'}`}>
                  {OPTIONS[m].title}
                </span>
                <span className={`block mt-2 max-w-xs transition-colors ${on ? 'text-ink/80' : 'text-black/25'}`}>{OPTIONS[m].text}</span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
