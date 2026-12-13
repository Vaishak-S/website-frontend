import { useId } from 'react'

export interface Paint {
  primary: string
  secondary: string
  accent: string
}

interface Props {
  paint: Paint
  /** accessory visual keys, e.g. "exhaust_akrapovic", "seat_cowl" */
  visuals?: Iterable<string>
  flipped?: boolean
  className?: string
  shadow?: boolean
  title?: string
}

/**
 * Hand-drawn, parametric side view of a middleweight sport bike.
 * Every accessory with a `visual` key changes the drawing, so the configurator
 * is a live render rather than a stack of pre-made photos.
 */
export default function BikeSVG({ paint, visuals = [], flipped, className, shadow = true, title }: Props) {
  const v = new Set(visuals)
  const uid = useId().replace(/:/g, '')
  const id = (n: string) => `${uid}-${n}`
  const akra = v.has('exhaust_akrapovic')
  const { primary: P, secondary: S, accent: A } = paint

  return (
    <svg viewBox="0 0 1000 560" className={className} role="img" aria-label={title ?? 'Motorcycle preview'}>
      <defs>
        <linearGradient id={id('ti')} x1="0" x2="1">
          <stop offset="0" stopColor="#c9b27a" />
          <stop offset=".35" stopColor="#b3846a" />
          <stop offset=".6" stopColor="#6c5f9c" />
          <stop offset="1" stopColor="#3f6fa8" />
        </linearGradient>
        <linearGradient id={id('sleeve')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3a3c" />
          <stop offset=".45" stopColor="#141415" />
          <stop offset="1" stopColor="#050505" />
        </linearGradient>
        <linearGradient id={id('paint')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
        <pattern id={id('carbon')} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#1d1d1f" />
          <rect width="4" height="4" fill="#2c2c2f" />
          <rect x="4" y="4" width="4" height="4" fill="#2c2c2f" />
        </pattern>
        <radialGradient id={id('shadow')}>
          <stop offset="0" stopColor="#000" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={flipped ? 'translate(1000 0) scale(-1 1)' : undefined}>
        {shadow && <ellipse cx="510" cy="528" rx="430" ry="22" fill={`url(#${id('shadow')})`} />}

        {/* ---------- rear wheel ---------- */}
        <Wheel cx={255} cy={415} discR={44} />

        {/* chain + swingarm + shock */}
        <path d="M262 404 L452 336" stroke="#55585e" strokeWidth="5" />
        <path d="M262 428 L452 360" stroke="#55585e" strokeWidth="5" />
        <path d="M462 338 L472 364 L264 432 L248 402 Z" fill="#1f2124" />
        <path d="M300 404 L440 357" stroke="#3a3d42" strokeWidth="3" />
        <path d="M455 300 L430 345" stroke="#c9a227" strokeWidth="12" strokeLinecap="round" />
        <circle cx="458" cy="350" r="13" fill="#2c2f33" stroke="#55585e" strokeWidth="3" />

        {/* subframe */}
        <path d="M470 290 L330 246 L300 236" stroke="#2b2d31" strokeWidth="9" fill="none" />

        {/* ---------- licence plate hanger / tail tidy ---------- */}
        {v.has('tail_tidy') ? (
          <g>
            <path d="M300 250 L272 278" stroke="#151515" strokeWidth="8" />
            <rect x="238" y="270" width="40" height="24" rx="2" fill="#f4f4f4" stroke="#222" strokeWidth="2" transform="rotate(-8 258 282)" />
          </g>
        ) : (
          <g>
            <path d="M312 250 C290 274 250 294 222 306" stroke="#151515" strokeWidth="9" fill="none" />
            <rect x="188" y="294" width="54" height="32" rx="2" fill="#f4f4f4" stroke="#222" strokeWidth="2" transform="rotate(-6 215 310)" />
          </g>
        )}
        {/* rear indicators */}
        {v.has('led_indicators') ? (
          <rect x="248" y="248" width="16" height="6" rx="3" fill="#ffb020" />
        ) : (
          <g>
            <path d="M268 254 L246 258" stroke="#111" strokeWidth="4" />
            <rect x="234" y="252" width="16" height="12" rx="4" fill="#f39a1e" />
          </g>
        )}

        {/* ---------- engine ---------- */}
        <path d="M478 292 L548 252 L652 252 L668 300 L650 398 L606 428 L502 428 L470 394 Z" fill="#2a2c30" />
        {[280, 292, 304, 316].map((y) => (
          <path key={y} d={`M${566 + (y - 280) * 0.6} ${y} L${652 - (y - 280) * 0.2} ${y}`} stroke="#3c3f45" strokeWidth="4" />
        ))}
        <circle cx="530" cy="380" r="30" fill="#33363b" stroke="#484c52" strokeWidth="4" />
        <circle cx="530" cy="380" r="9" fill="#55585e" />
        <rect x="590" y="345" width="48" height="40" rx="6" fill="#33363b" />

        {/* ---------- exhaust ---------- */}
        {akra ? (
          <g>
            {/* titanium headers */}
            {[0, 7, 14].map((o) => (
              <path key={o} d={`M${652 - o} ${330 + o} C${668 - o} ${400 + o} ${640 - o} ${446 - o / 2} ${560} ${452 - o / 3} L500 448`}
                stroke={`url(#${id('ti')})`} strokeWidth="8" fill="none" strokeLinecap="round" />
            ))}
            <path d="M505 448 C470 444 455 435 440 426" stroke={`url(#${id('ti')})`} strokeWidth="14" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {[0, 7, 14].map((o) => (
              <path key={o} d={`M${652 - o} ${330 + o} C${666 - o} ${392 + o} ${640 - o} ${420} ${600} ${428}`}
                stroke="#6f737a" strokeWidth="8" fill="none" strokeLinecap="round" />
            ))}
            <path d="M462 422 L606 420 L596 456 L476 458 Z" fill="#33363b" />
            <path d="M462 422 L476 458" stroke="#1a1a1a" strokeWidth="6" />
            <rect x="452" y="428" width="14" height="22" rx="3" fill="#1a1b1d" />
          </g>
        )}

        {/* belly pan */}
        {v.has('belly_pan') && (
          <g>
            <path d="M486 402 L650 392 L634 450 C590 462 540 464 504 456 Z" fill={P} />
            <path d="M486 402 L650 392 L634 450 C590 462 540 464 504 456 Z" fill={`url(#${id('paint')})`} />
            <path d="M520 430 L620 424" stroke={S} strokeWidth="5" />
          </g>
        )}

        {/* frame spar */}
        <path d="M672 214 L560 262 L470 322" stroke="#2f3236" strokeWidth="18" fill="none" strokeLinejoin="round" />
        {v.has('frame_protectors') && (
          <g>
            <circle cx="512" cy="300" r="13" fill="#0e0e0e" />
            <circle cx="512" cy="300" r="6" fill="#3a3d42" />
          </g>
        )}

        {/* footpeg + rearset */}
        <path d="M460 330 L430 352" stroke="#8b8f96" strokeWidth="6" strokeLinecap="round" />
        <circle cx="428" cy="354" r="6" fill="#bfc3c8" />

        {/* ---------- tail + seats ---------- */}
        <path d="M530 250 L512 282 L430 290 L330 262 L210 196 L216 181 L300 196 L405 232 L470 240 L530 240 Z" fill={P} />
        <path d="M530 250 L512 282 L430 290 L330 262 L210 196 L216 181 L300 196 L405 232 L470 240 L530 240 Z" fill={`url(#${id('paint')})`} />
        <path d="M330 262 L430 290 L470 272 L362 248 Z" fill={S} />
        <path d="M352 256 L452 280" stroke={A} strokeWidth="3" />
        <text x="370" y="276" fontFamily="Barlow Condensed" fontWeight="700" fontStyle="italic" fontSize="20" fill={P} transform="rotate(14 370 276)">660</text>
        <rect x="206" y="182" width="14" height="10" rx="3" fill="#e0202f" />
        <path d="M405 240 C450 232 500 234 532 240 L528 255 C490 251 445 252 408 256 Z" fill="#141414" />
        {v.has('seat_cowl') ? (
          <g>
            <path d="M280 194 C320 180 375 202 410 230 L408 246 C362 238 320 224 282 208 Z" fill={P} />
            <path d="M280 194 C320 180 375 202 410 230 L408 246 C362 238 320 224 282 208 Z" fill={`url(#${id('paint')})`} />
            <path d="M298 196 C330 190 368 206 398 228" stroke={S} strokeWidth="5" fill="none" />
          </g>
        ) : (
          <path d="M286 196 C330 204 372 218 408 232 L408 246 C362 238 320 224 284 208 Z" fill="#141414" />
        )}
        {v.has('tail_pack') && (
          <g transform="rotate(16 340 190)">
            <rect x="290" y="160" width="100" height="40" rx="8" fill="#1a1a1a" />
            <rect x="296" y="166" width="88" height="6" rx="3" fill="#2f2f2f" />
            <path d="M300 200 L300 210 M380 200 L380 210" stroke="#000" strokeWidth="4" />
          </g>
        )}

        {/* ---------- tank ---------- */}
        <path d="M518 242 C528 192 578 158 630 150 L668 156 L674 214 C632 236 572 246 518 250 Z" fill={P} />
        <path d="M518 242 C528 192 578 158 630 150 L668 156 L674 214 C632 236 572 246 518 250 Z" fill={`url(#${id('paint')})`} />
        <path d="M548 230 C590 212 632 202 670 198" stroke={S} strokeWidth="4" fill="none" opacity=".7" />
        {v.has('tank_pad') && <rect x="526" y="210" width="34" height="16" rx="5" fill="#111" opacity=".85" transform="rotate(-40 543 218)" />}
        {v.has('tank_bag') && (
          <g transform="rotate(-14 622 138)">
            <rect x="574" y="118" width="96" height="40" rx="10" fill="#1b1b1b" />
            <rect x="582" y="122" width="80" height="12" rx="4" fill="#3a5a78" opacity=".55" />
          </g>
        )}

        {/* ---------- front wheel (behind fork) ---------- */}
        <Wheel cx={765} cy={415} discR={64} front />

        {/* ---------- fork ---------- */}
        <path d="M656 162 L714 296" stroke="#1a1a1a" strokeWidth="20" strokeLinecap="round" />
        <path d="M712 292 L762 410" stroke="#a9adb3" strokeWidth="13" strokeLinecap="round" />
        <circle cx="765" cy="415" r="11" fill="#2c2f33" stroke="#9aa0a6" strokeWidth="3" />
        {/* ---------- fairing ---------- */}
        <path
          d="M668 152 L702 140 C792 152 852 196 882 232 L872 248 C840 252 806 258 776 266 L748 274 L712 326 L694 388 L590 402 L548 360 L530 300 L552 262 L604 246 L674 214 Z"
          fill={P}
        />
        <path
          d="M668 152 L702 140 C792 152 852 196 882 232 L872 248 C840 252 806 258 776 266 L748 274 L712 326 L694 388 L590 402 L548 360 L530 300 L552 262 L604 246 L674 214 Z"
          fill={`url(#${id('paint')})`}
        />
        {/* secondary side panel + accent */}
        <path d="M610 300 L744 290 L712 330 L696 384 L610 394 L590 350 Z" fill={S} />
        <path d="M598 288 L768 276" stroke={A} strokeWidth="4" />
        {[0, 18, 36].map((o) => (
          <path key={o} d={`M${636 + o} 352 L${662 + o} 316`} stroke="#111" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" />
        ))}
        {/* headlight + DRL */}
        <path d="M784 254 C815 246 846 242 874 244 L866 254 C838 257 810 262 788 268 Z" fill="#141518" />
        <path d="M800 254 L864 248" stroke="#e8f3ff" strokeWidth="3" strokeLinecap="round" />
        {/* front indicators */}
        {v.has('led_indicators') ? (
          <rect x="736" y="226" width="14" height="5" rx="2.5" fill="#ffb020" />
        ) : (
          <g>
            <path d="M746 234 L730 238" stroke="#111" strokeWidth="4" />
            <rect x="720" y="232" width="14" height="11" rx="4" fill="#f39a1e" />
          </g>
        )}

        {/* screen */}
        <path
          d="M690 142 Q716 92 792 112 L814 162 Q762 144 700 146 Z"
          fill={v.has('tinted_screen') ? '#0d0f12' : '#bcd3e6'}
          opacity={v.has('tinted_screen') ? 0.85 : 0.45}
          stroke="#222"
          strokeWidth="2"
        />
        {/* mirror */}
        <path d="M744 146 L752 124" stroke="#111" strokeWidth="5" />
        <path d="M738 112 L784 108 L782 126 L742 128 Z" fill="#141414" />
        {/* clip-on */}
        <path d="M656 162 L618 174" stroke="#111" strokeWidth="7" strokeLinecap="round" />

        {v.has('fork_protectors') && <rect x="770" y="404" width="24" height="22" rx="6" fill="#0d0d0d" />}
        {/* caliper */}
        <rect x="770" y="350" width="22" height="46" rx="8" fill="#26282c" transform="rotate(30 781 373)" />
        {/* front fender */}
        <path d="M700 318 Q766 284 832 322 L824 332 Q766 300 708 328 Z" fill={P} />
        <path d="M700 318 Q766 284 832 322 L824 332 Q766 300 708 328 Z" fill={`url(#${id('paint')})`} />

        {/* ---------- Akrapovič silencer (in front of swingarm) ---------- */}
        {akra && (
          <g transform="rotate(-14 382 404)">
            <path d="M444 392 L462 398 L462 412 L444 418 Z" fill={`url(#${id('ti')})`} />
            <rect x="300" y="380" width="146" height="48" rx="14" fill={`url(#${id('sleeve')})`} />
            <path d="M300 380 L300 428 L282 422 L282 386 Z" fill={`url(#${id('carbon')})`} />
            <circle cx="290" cy="404" r="9" fill="#0a0a0a" stroke={`url(#${id('ti')})`} strokeWidth="3" />
            <rect x="322" y="396" width="74" height="16" rx="2" fill="#0b0b0b" stroke="#6b6b6b" strokeWidth="1" />
            <text x="359" y="408" textAnchor="middle" fontFamily="Barlow" fontWeight="600" fontSize="10" fill="#e8e8e8" letterSpacing="1">AKRAPOVIČ</text>
            <path d="M316 384 L430 384" stroke="#fff" strokeOpacity=".18" strokeWidth="3" />
          </g>
        )}
      </g>
    </svg>
  )
}

function Wheel({ cx, cy, discR, front }: { cx: number; cy: number; discR: number; front?: boolean }) {
  const spokes = [0, 60, 120, 180, 240, 300]
  return (
    <g>
      <circle cx={cx} cy={cy} r="108" fill="#161616" />
      <circle cx={cx} cy={cy} r="104" fill="none" stroke="#2a2a2a" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="86" fill="#0e0e0e" />
      <circle cx={cx} cy={cy} r="82" fill="none" stroke="#2b2b2b" strokeWidth="5" />
      {spokes.map((a) => (
        <g key={a} transform={`rotate(${a + (front ? 15 : 0)} ${cx} ${cy})`}>
          <path d={`M${cx - 4} ${cy - 14} L${cx - 10} ${cy - 80} L${cx - 2} ${cy - 80} Z`} fill="#1d1d1f" />
          <path d={`M${cx + 4} ${cy - 14} L${cx + 12} ${cy - 80} L${cx + 4} ${cy - 80} Z`} fill="#1d1d1f" />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={discR} fill="none" stroke="#9aa0a6" strokeWidth={front ? 11 : 8} />
      <circle cx={cx} cy={cy} r={discR} fill="none" stroke="#5b6066" strokeWidth="2" strokeDasharray="3 7" />
      <circle cx={cx} cy={cy} r="18" fill="#2c2f33" />
      <circle cx={cx} cy={cy} r="7" fill="#9aa0a6" />
    </g>
  )
}
