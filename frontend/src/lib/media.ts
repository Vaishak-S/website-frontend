/** Media paths (public/media). BASE_URL keeps them working in the relative static build too. */
export const media = (file: string) => `${import.meta.env.BASE_URL}media/${file}`

/** Bike shown with the Akrapovič Racing Line fitted (studio shot, Satin Graphite). */
export const AKRA_FITTED_VIEW = { file: 'configurator-bike-satin-graphite-akrapovic-racing-line.webp', shownColour: 'satin-graphite' }
export const AKRA_PRODUCT_IMG = media('accessory-akrapovic-racing-line-titanium.webp')

export const IMG = {
  neonPair: media('photo-neon-wall-two-bikes-night.webp'),
  neonPairSm: media('photo-neon-wall-two-bikes-night-sm.webp'),
  nightBridge: media('photo-night-bridge-riding.webp'),
  trackPair: media('photo-racetrack-two-bikes-cornering.webp'),
  trackKnee: media('photo-racetrack-knee-down-yellow.webp'),
  roadBlack: media('photo-mountain-road-black-bike.webp'),
  sideStreet: media('photo-side-profile-street-owner.webp'),
  filmTitle: media('still-title-card.webp'),
  filmDash: media('still-tft-dashboard.webp'),
  filmTank: media('still-fuel-tank-closeup.webp'),
  filmHeadlight: media('still-led-headlights-closeup.webp'),
  filmPlaza: media('still-city-plaza-night.webp'),
  filmCanyon: media('still-canyon-road-riding.webp'),
  heroLoop: media('video-hero-loop-night-closeups.mp4'),
  film: media('video-full-film-night-ride.mp4'),
}

/** Responsive srcset for photos exported at 1920 and 960 wide. */
export const srcSet = (name: string) => `${media(`${name}-sm.webp`)} 960w, ${media(`${name}.webp`)} 1920w`
