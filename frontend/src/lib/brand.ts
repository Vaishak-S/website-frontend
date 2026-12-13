/**
 * Every logo on the site comes from the project's images/logo folder (imported through the @logo alias,
 * see vite.config.ts). To change the brand mark, replace the files there and keep the same names,
 * or point these imports at new file names. Nothing else in the code needs to change.
 */
import logoOnDark from '@logo/TRIUNPH-logo-white.png'
import logoOnLight from '@logo/TRIUNPH-logo-black.png'
import favicon from '@logo/TRIUNPH-favicon.svg'

export const BRAND_NAME = 'TRIUNPH'

export const LOGO = {
  /** full logo (emblem + name) for dark backgrounds: header, footer */
  onDark: logoOnDark,
  /** full logo for light backgrounds */
  onLight: logoOnLight,
  /** browser-tab icon */
  favicon,
}
