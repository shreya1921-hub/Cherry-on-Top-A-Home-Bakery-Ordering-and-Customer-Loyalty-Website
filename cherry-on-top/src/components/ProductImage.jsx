import { useState, useId } from 'react'

// Shows the real photo if product.image is set, otherwise a drawn illustration.
const palettes = [
  { match: /red velvet/, base: '#C2304F', cream: '#FFF6F2', accent: '#8E1B36' },
  { match: /black forest/, base: '#5A3325', cream: '#FFF6F2', accent: '#C2304F' },
  { match: /chocolate|truffle|fudge|walnut|oreo/, base: '#6B3A2A', cream: '#F6E3D6', accent: '#3F2016' },
  { match: /butterscotch/, base: '#E3A94B', cream: '#FFF3D6', accent: '#B9791F' },
  { match: /pineapple/, base: '#F4D35E', cream: '#FFFBEA', accent: '#E8A317' },
  { match: /strawberry/, base: '#F59BB5', cream: '#FFF1F5', accent: '#D6456F' },
]
const pick = (name) => palettes.find((p) => p.match.test(name.toLowerCase())) ?? { base: '#F2A0B5', cream: '#FFF3F6', accent: '#B83A6B' }

const Sparkle = ({ x: xs, y: ys, r: rs, fill }) => {
  const x = Number(xs), y = Number(ys), r = Number(rs)
  return (
  <path d={`M${x} ${y - r} Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y} Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r} Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y} Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}Z`} fill={fill} />
  )
}

function Cake({ c, custom }) {
  return (
    <>
      <ellipse cx="200" cy="262" rx="150" ry="14" fill="#7a2e45" opacity=".12" />
      <rect x="60" y="236" width="280" height="16" rx="8" fill="#C9A06A" />
      <rect x="85" y="165" width="230" height="75" rx="14" fill={c.base} />
      <rect x="85" y="192" width="230" height="12" fill={c.cream} />
      <rect x="108" y="108" width="184" height="62" rx="12" fill={c.base} />
      <rect x="108" y="132" width="184" height="11" fill={c.cream} />
      {custom && <rect x="85" y="205" width="230" height="14" fill="#B83A6B" opacity=".85" />}
      <path d="M100 112 Q100 94 120 94 H280 Q300 94 300 112 V118 H100Z" fill={c.cream} />
      {[130, 165, 205, 245, 275].map((x, i) => (
        <rect key={x} x={x - 7} y="112" width="14" height={[20, 32, 16, 28, 22][i]} rx="7" fill={c.cream} />
      ))}
      {custom ? (
        <Sparkle x="200" y="68" r="26" fill="#C9A06A" />
      ) : (
        [165, 200, 235].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={i === 1 ? 80 : 86} r="12" fill={c.accent} />
            <circle cx={x - 4} cy={i === 1 ? 76 : 82} r="3.5" fill="#fff" opacity=".6" />
          </g>
        ))
      )}
      <Sparkle x="90" y="80" r="12" fill="#C9A06A" />
      <Sparkle x="318" y="100" r="10" fill="#F2A0B5" />
    </>
  )
}

function Brownie({ c }) {
  return (
    <>
      <ellipse cx="200" cy="256" rx="150" ry="12" fill="#7a2e45" opacity=".12" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={100 + (i % 2) * 12} y={200 - i * 48} width="190" height="42" rx="9" fill={c.base} />
          <rect x={100 + (i % 2) * 12} y={200 - i * 48} width="190" height="11" rx="5" fill={c.accent} opacity=".55" />
          <path d={`M${140 + (i % 2) * 12} ${215 - i * 48} l14 8 l12 -6 M${220 + (i % 2) * 12} ${212 - i * 48} l12 9 l14 -5`} stroke={c.accent} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
        </g>
      ))}
      {[150, 190, 235, 270].map((x, i) => <ellipse key={x} cx={x} cy={112 + (i % 2) * 5} rx="14" ry="9" fill="#C99A62" transform={`rotate(${i * 25 - 20} ${x} 112)`} />)}
      {[130, 175, 215, 255, 285].map((x) => <circle key={x} cx={x} cy="96" r="3" fill="#fff" opacity=".8" />)}
      <Sparkle x="320" y="90" r="12" fill="#C9A06A" />
    </>
  )
}

function Cupcake({ c }) {
  return (
    <>
      <ellipse cx="200" cy="262" rx="110" ry="12" fill="#7a2e45" opacity=".12" />
      <polygon points="125,165 275,165 255,254 145,254" fill="#E8C28A" />
      {[150, 175, 200, 225, 250].map((x, i) => <line key={x} x1={x - 8 + i * 0} y1="168" x2={x - 4 + (i - 2) * 4} y2="252" stroke="#C9A06A" strokeWidth="5" opacity=".9" />)}
      <ellipse cx="200" cy="160" rx="84" ry="26" fill={c.base} />
      <ellipse cx="200" cy="128" rx="64" ry="24" fill={c.base} />
      <ellipse cx="200" cy="98" rx="42" ry="22" fill={c.base} />
      <path d="M185 80 Q200 50 215 80Z" fill={c.base} />
      <path d="M150 160 Q200 175 250 160 M160 130 Q200 143 240 130 M172 100 Q200 111 228 100" stroke="#fff" strokeWidth="4" fill="none" opacity=".35" strokeLinecap="round" />
      {[[160, 150, 20], [235, 142, -30], [205, 118, 50], [185, 96, -10], [220, 100, 35]].map(([x, y, r], i) => (
        <rect key={i} x={x} y={y} width="12" height="4" rx="2" fill={['#fff', '#C9A06A', '#F2A0B5'][i % 3]} transform={`rotate(${r} ${x} ${y})`} />
      ))}
      <Sparkle x="300" y="90" r="13" fill="#C9A06A" />
      <Sparkle x="95" y="120" r="9" fill="#F2A0B5" />
    </>
  )
}

function Jar({ c, id }) {
  const layers = [[100, 22, c.cream], [122, 40, c.base], [162, 24, c.cream], [186, 44, c.base], [230, 30, c.cream]]
  return (
    <>
      <ellipse cx="200" cy="262" rx="100" ry="11" fill="#7a2e45" opacity=".12" />
      <defs><clipPath id={id}><rect x="130" y="98" width="140" height="158" rx="22" /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x="130" y="98" width="140" height="158" fill="#fff" />
        {layers.map(([y, h, f]) => <rect key={y} x="130" y={y} width="140" height={h} fill={f} />)}
      </g>
      <rect x="130" y="98" width="140" height="158" rx="22" fill="none" stroke="#7a2e45" strokeWidth="4" opacity=".35" />
      <rect x="142" y="112" width="10" height="120" rx="5" fill="#fff" opacity=".4" />
      <rect x="136" y="72" width="128" height="28" rx="7" fill="#C9A06A" />
      <circle cx="200" cy="64" r="10" fill={c.accent} />
      <Sparkle x="305" y="110" r="12" fill="#C9A06A" />
      <Sparkle x="92" y="150" r="9" fill="#F2A0B5" />
    </>
  )
}

export default function ProductImage({ product }) {
  const [broken, setBroken] = useState(false)
  const id = 'jar' + useId().replace(/:/g, '')

  if (product.image && !broken) {
    return <img src={product.image} alt={product.name} loading="lazy" onError={() => setBroken(true)} />
  }

  const c = pick(product.name)
  const cat = product.category
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={product.name}>
      {cat === 'Brownies' ? <Brownie c={c} /> : cat === 'Cupcakes' ? <Cupcake c={c} /> : cat === 'Jar Cakes' ? <Jar c={c} id={id} /> : <Cake c={c} custom={cat === 'Custom'} />}
    </svg>
  )
}
