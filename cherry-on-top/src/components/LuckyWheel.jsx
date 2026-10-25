import { useRef, useState } from 'react'
import { PRIZES } from '../utils/loyalty.js'

const SLICE = 360 / PRIZES.length
const COLORS = ['#F9CBD7', '#F2A0B5', '#FCE1EA', '#E9809F', '#FFF3F6', '#F7B6C9', '#FBD5E0']
const point = (deg, r = 140) => [150 + r * Math.sin((deg * Math.PI) / 180), 150 - r * Math.cos((deg * Math.PI) / 180)]

// Equal chance for every prize (rejection sampling, so no modulo bias)
function randomIndex(n) {
  const limit = Math.floor(0x100000000 / n) * n
  const buf = new Uint32Array(1)
  do { crypto.getRandomValues(buf) } while (buf[0] >= limit)
  return buf[0] % n
}

// onSpin(prize) must save the result first (returns a promise); then the wheel animates to it.
export default function LuckyWheel({ onSpin, onFinished, disabled }) {
  const wheelRef = useRef(null) // useRef: we move the wheel element directly
  const rotation = useRef(0)
  const [spinning, setSpinning] = useState(false)

  const spin = async () => {
    setSpinning(true)
    const index = randomIndex(PRIZES.length)
    const prize = PRIZES[index]
    try {
      await onSpin(prize)
    } catch {
      setSpinning(false)
      return
    }
    const centre = index * SLICE + SLICE / 2
    const current = rotation.current % 360
    rotation.current += 360 * 5 + ((360 - centre - current) % 360 + 360) % 360
    wheelRef.current.style.transform = `rotate(${rotation.current}deg)`
    setTimeout(() => { setSpinning(false); onFinished(prize) }, 4200)
  }

  return (
    <div className="wheel-wrap">
      <div className="wheel-pointer" aria-hidden="true">▼</div>
      <svg ref={wheelRef} className="wheel" viewBox="0 0 300 300" role="img" aria-label="Lucky draw wheel">
        {PRIZES.map((prize, i) => {
          const [x1, y1] = point(i * SLICE)
          const [x2, y2] = point((i + 1) * SLICE)
          const mid = i * SLICE + SLICE / 2
          return (
            <g key={prize}>
              <path d={`M150 150 L${x1} ${y1} A140 140 0 0 1 ${x2} ${y2} Z`} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="2" />
              <g transform={`rotate(${mid - 90} 150 150)`}>
                <text x="195" y="154" textAnchor="middle" fontSize="13" fontWeight="600" fill="#7a2e45">{prize}</text>
              </g>
            </g>
          )
        })}
        <circle cx="150" cy="150" r="16" fill="#B83A6B" stroke="#fff" strokeWidth="3" />
      </svg>
      <button className="btn" onClick={spin} disabled={spinning || disabled}>{spinning ? 'Spinning...' : 'Spin the wheel'}</button>
    </div>
  )
}
