import { media } from '../lib/media'

/**
 * Studio side-profile of the Daytona 660.
 * All bike images share one 1920x905 canvas, scaled by wheelbase and aligned on the ground line
 * (see scripts/prepare_bike_images.py), so switching colour or fitting the Race Kit never makes the bike jump.
 *
 * Only packs with `fitted_images` (the Race Kit) change the picture. Individual accessories never do:
 * they are shown as product images in the accessory list.
 */
export const BIKE_COLOURS = ['satin-graphite', 'carnival-red', 'cosmic-yellow'] as const
const bikeFile = (colour: string) => `configurator-bike-${colour}.webp`

interface Fittable {
  name: string
  fitted_images: Record<string, string>
}

export interface BikeView {
  file: string
  /** colour actually shown (may differ from the chosen one if a fitted shot only exists in another colour) */
  shownColour: string
  /** pack whose fitted image is shown, if any */
  fittedBy?: Fittable
}

/** The most recently selected pack that has a fitted shot wins; prefer the chosen colour. */
export function pickBikeView(colour: string, fitted: Fittable[] = []): BikeView {
  const withImages = [...fitted].reverse().filter((p) => p.fitted_images && Object.keys(p.fitted_images).length)
  for (const p of withImages) {
    if (p.fitted_images[colour]) return { file: p.fitted_images[colour], shownColour: colour, fittedBy: p }
  }
  const p = withImages[0]
  if (p) {
    const [c, file] = Object.entries(p.fitted_images)[0]
    return { file, shownColour: c, fittedBy: p }
  }
  const c = (BIKE_COLOURS as readonly string[]).includes(colour) ? colour : BIKE_COLOURS[0]
  return { file: bikeFile(c), shownColour: c }
}

interface Props {
  /** colour slug, used when no `view` is given */
  colour?: string
  view?: BikeView
  flipped?: boolean
  className?: string
  alt?: string
  priority?: boolean
}

const ALL_FILES = new Set<string>(BIKE_COLOURS.map(bikeFile))

/** Every known bike image is stacked and cross-faded, so changes feel instant once loaded. */
export default function PhotoBike({ colour = 'satin-graphite', view, flipped, className = '', alt, priority }: Props) {
  const v = view ?? pickBikeView(colour)
  const files = new Set(ALL_FILES)
  files.add(v.file)
  return (
    <div className={`relative select-none ${className}`} style={{ aspectRatio: '1920 / 905', transform: flipped ? 'scaleX(-1)' : undefined }}>
      {[...files].map((f) => (
        <img
          key={f}
          src={media(f)}
          alt={f === v.file ? (alt ?? 'Daytona 660') : ''}
          aria-hidden={f !== v.file}
          draggable={false}
          loading={priority || f === v.file ? 'eager' : 'lazy'}
          className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500"
          style={{ opacity: f === v.file ? 1 : 0 }}
        />
      ))}
    </div>
  )
}
