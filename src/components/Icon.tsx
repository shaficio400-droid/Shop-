import type { ReactNode } from 'react'
import type { IconName } from '../data'

export type GlyphName =
  | IconName
  | 'home'
  | 'explore'
  | 'bell'
  | 'user'
  | 'search'
  | 'plus'
  | 'minus'
  | 'check'
  | 'close'
  | 'chevron'
  | 'arrow'
  | 'trash'
  | 'sun'
  | 'moon'
  | 'sparkle'
  | 'sliders'
  | 'shield'
  | 'help'
  | 'card'
  | 'globe'
  | 'truck'
  | 'tag'
  | 'clock'

const GLYPHS: Record<GlyphName, ReactNode> = {
  home: (
    <>
      <path d="M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4h-4.1v-6.1H9.5v6.1H5.4A1.4 1.4 0 0 1 4 19z" />
    </>
  ),
  explore: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m14.9 9.1-1.7 4.1-4.1 1.7 1.7-4.1z" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8.8a6 6 0 1 0-12 0c0 4.2-1.7 5.4-1.7 5.4h15.4S18 13 18 8.8Z" />
      <path d="M10.2 18.2a2 2 0 0 0 3.6 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.4" r="3.6" />
      <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.4" />
      <path d="m16 16 4 4" />
    </>
  ),
  plus: <path d="M12 5.5v13M5.5 12h13" />,
  minus: <path d="M5.5 12h13" />,
  check: <path d="m5 12.6 4.4 4.4L19 7.4" />,
  close: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  chevron: <path d="m9.5 6.5 5.5 5.5-5.5 5.5" />,
  arrow: (
    <>
      <path d="M7.5 16.5 16.5 7.5" />
      <path d="M9.8 7.5h6.7v6.7" />
    </>
  ),
  trash: (
    <>
      <path d="M5.5 7.5h13" />
      <path d="M9.5 7.5V5.6h5v1.9" />
      <path d="M7 7.5 8 20h8l1-12.5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  sparkle: (
    <>
      <path d="M12 3.6 13.7 9 19 10.6 13.7 12.3 12 17.7 10.3 12.3 5 10.6 10.3 9z" />
      <path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 8h8M16 8h4M4 16h4M12 16h8" />
      <circle cx="14" cy="8" r="2.2" />
      <circle cx="10" cy="16" r="2.2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5.2 6v6.1c0 4 2.9 7 6.8 8.4 3.9-1.4 6.8-4.4 6.8-8.4V6z" />
      <path d="m9.2 11.8 2 2 3.6-3.6" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.4a2.5 2.5 0 0 1 4.9.6c0 1.7-2.5 2-2.5 3.6" />
      <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.6" />
      <path d="M3 10.2h18M6.5 15h3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.6 12h16.8" />
      <path d="M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5S14.4 18.1 12 20.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5Z" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6.5h9.5v10H3z" />
      <path d="M12.5 10h4l3 3v3.5h-7z" />
      <circle cx="7" cy="18" r="1.7" />
      <circle cx="16.5" cy="18" r="1.7" />
    </>
  ),
  tag: (
    <>
      <path d="M4 11.4V4.6c0-.3.3-.6.6-.6h6.8c.2 0 .4.1.5.2l7.5 7.5c.3.3.3.7 0 1l-6.6 6.6c-.3.3-.7.3-1 0L4.2 12c-.1-.1-.2-.3-.2-.6Z" />
      <circle cx="8.4" cy="8.4" r="1.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  grain: (
    <>
      <path d="M12 21V6.5" />
      <path d="M12 10.4c-1.9 0-3.4-1.5-3.4-3.4 1.9 0 3.4 1.5 3.4 3.4Z" />
      <path d="M12 10.4c1.9 0 3.4-1.5 3.4-3.4-1.9 0-3.4 1.5-3.4 3.4Z" />
      <path d="M12 15.2c-1.9 0-3.4-1.5-3.4-3.4 1.9 0 3.4 1.5 3.4 3.4Z" />
      <path d="M12 15.2c1.9 0 3.4-1.5 3.4-3.4-1.9 0-3.4 1.5-3.4 3.4Z" />
      <path d="M12 20c-1.9 0-3.4-1.5-3.4-3.4 1.9 0 3.4 1.5 3.4 3.4Z" />
      <path d="M12 20c1.9 0 3.4-1.5 3.4-3.4-1.9 0-3.4 1.5-3.4 3.4Z" />
    </>
  ),
  bottle: (
    <>
      <path d="M9.6 8.4h4.8V19a1.6 1.6 0 0 1-1.6 1.6h-1.6A1.6 1.6 0 0 1 9.6 19z" />
      <path d="M10.7 8.4V5.7h2.6v2.7" />
      <path d="M10.9 4h2.2" />
      <path d="M9.6 12.4h4.8" />
    </>
  ),
  pasta: (
    <>
      <path d="M4.2 11.4h15.6a7.8 7.8 0 0 1-15.6 0Z" />
      <path d="M8.4 11.4c0-2.8 1.4-4.8 3.6-5.8" />
      <path d="M12.4 11.4c0-2.4 1.2-4.2 2.9-5.2" />
      <path d="M6.4 20h11.2" />
    </>
  ),
  soap: (
    <>
      <path d="M8.4 9.4h7.2V20H8.4z" />
      <path d="M11 9.4V6.6h2v2.8" />
      <path d="M12 6.6V4.2h3.2" />
      <path d="M8.4 13.4h7.2" />
    </>
  ),
  coffee: (
    <>
      <path d="M4.6 8.4h11.2v4.8a5.2 5.2 0 0 1-5.2 5.2H9.8a5.2 5.2 0 0 1-5.2-5.2z" />
      <path d="M15.8 9.8h1.6a2.3 2.3 0 0 1 0 4.6h-1.6" />
      <path d="M4.2 21h13.2" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c-8.2 0-13 3.7-13 9a5 5 0 0 0 5 5c5.4 0 8-5 8-14Z" />
      <path d="M4.4 20c1.6-5 5-8.6 10-10.6" />
    </>
  ),
  milk: (
    <>
      <path d="M9 3.6h6v2.8l1.8 2.7V20a.9.9 0 0 1-.9.9H8.1a.9.9 0 0 1-.9-.9V9.1L9 6.4z" />
      <path d="M7.2 12.4h9.6" />
    </>
  ),
  egg: <path d="M12 3.8c3.2 0 5.8 4 5.8 7.8a5.8 5.8 0 0 1-11.6 0c0-3.8 2.6-7.8 5.8-7.8Z" />,
  bread: (
    <>
      <path d="M4 10.4c0-2 1.6-3.4 3.5-3.4h9c1.9 0 3.5 1.4 3.5 3.4S18.4 13.8 16.5 13.8H7.5C5.6 13.8 4 12.4 4 10.4Z" />
      <path d="M5.4 13.8v5.1c0 .8.6 1.4 1.4 1.4h10.4c.8 0 1.4-.6 1.4-1.4v-5.1" />
      <path d="M9.6 10.4v2M14.4 10.4v2" />
    </>
  ),
  spray: (
    <>
      <path d="M8.4 9.6h6.4V20H8.4z" />
      <path d="M10.8 9.6V6.6h1.8v3" />
      <path d="M16 5.4h4M18.2 3.4v1M18.2 7.4v1M20.4 6.4h1.2" />
      <path d="M8.4 13.6h6.4" />
    </>
  ),
  drop: <path d="M12 3.6c3 3.4 5 5.9 5 8.4a5 5 0 0 1-10 0c0-2.5 2-5 5-8.4Z" />,
  bag: (
    <>
      <path d="M5.6 8.2h12.8L19.4 20H4.6z" />
      <path d="M9.2 8.2V6.6a2.8 2.8 0 0 1 5.6 0v1.6" />
    </>
  ),
}

type IconProps = {
  name: GlyphName
  size?: number
  strokeWidth?: number
  className?: string
}

export function Icon({ name, size = 20, strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[name]}
    </svg>
  )
}
