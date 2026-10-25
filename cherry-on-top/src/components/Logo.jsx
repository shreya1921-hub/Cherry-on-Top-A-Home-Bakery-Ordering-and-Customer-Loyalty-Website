import { useState } from 'react'
import logoSvg from '../assets/logo.svg'
import logoPng from '../assets/logo.png'

// The logo is bundled with the code (src/assets), so it shows no matter how the site is opened.
// If the SVG ever fails to load, the PNG version is used instead.
export default function Logo({ size = 44, className = '', alt = '' }) {
  const [useFallback, setUseFallback] = useState(false)
  return (
    <img
      className={className}
      src={useFallback ? logoPng : logoSvg}
      onError={() => setUseFallback(true)}
      alt={alt}
      width={size}
      height={size}
    />
  )
}
