import { BRAND_NAME, LOGO } from '../lib/brand'

/** The brand logo, loaded from images/logo (see lib/brand.ts). `dark` = dark logo for light backgrounds. */
export default function Brand({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  return (
    <img
      src={dark ? LOGO.onLight : LOGO.onDark}
      alt={`${BRAND_NAME} Motorcycles`}
      className={`h-[26px] w-auto select-none ${className}`}
      draggable={false}
    />
  )
}
