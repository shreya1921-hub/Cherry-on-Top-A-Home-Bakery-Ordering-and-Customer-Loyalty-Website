/* eslint-disable react-hooks/refs -- this demo page reads refs during render on purpose, to show render counts */
import { memo, useState, useCallback, useMemo, useRef, Profiler } from 'react'
import useRenderCount from '../hooks/useRenderCount.js'
import { CONFIG } from '../config.js'

// Hidden demo page (open /performance): shows WHEN components re-render and how React.memo,
// useCallback and useMemo stop wasted re-renders.

function Box({ id, title, note, onClick }) {
  const renders = useRenderCount()
  return (
    <div className="card pad perf-box">
      <h3>{title}</h3>
      <p className="small muted">{note}</p>
      <p>Rendered <strong data-testid={`renders-${id}`}>{renders}</strong> time(s)</p>
      {onClick && <button className="btn btn-outline btn-sm" onClick={onClick}>Child button</button>}
    </div>
  )
}
const MemoBox = memo(Box)

// deliberately slow work, to show why useMemo helps
function countPrimes(limit) {
  const sieve = new Array(limit + 1).fill(true)
  sieve[0] = sieve[1] = false
  for (let i = 2; i * i <= limit; i += 1) {
    if (sieve[i]) for (let j = i * i; j <= limit; j += i) sieve[j] = false
  }
  return sieve.filter(Boolean).length
}

export default function Performance() {
  const [clicks, setClicks] = useState(0)
  const [text, setText] = useState('')
  const [limit, setLimit] = useState(200000)
  const lastRender = useRef(0)
  const calcRuns = useRef(0)

  const stableClick = useCallback(() => {}, []) // same function every render
  const primes = useMemo(() => {
    calcRuns.current += 1
    return countPrimes(limit)
  }, [limit])

  const onRender = (id, phase, actualDuration) => { lastRender.current = actualDuration }

  return (
    <section className="section container">
      <h1 className="section-title">Performance demo</h1>
      <p className="center muted">
        Mode: {CONFIG.mode}. In development, React StrictMode renders twice on purpose; run <code>npm run build</code> and{' '}
        <code>npm run preview</code> to see the real counts.
      </p>

      <div className="card pad">
        <button className="btn" onClick={() => setClicks((c) => c + 1)}>Re-render the parent ({clicks})</button>{' '}
        <label className="inline">Type here (unrelated state){' '}
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="typing re-renders the parent too" />
        </label>
      </div>

      <Profiler id="perf-demo" onRender={onRender}>
        <div className="grid">
          <Box id="plain" title="Plain component" note="Re-renders every time the parent does." />
          <MemoBox id="memo" title="React.memo" note="Same props, so it is skipped." />
          <MemoBox id="inline" title="memo + new function each time" note="A new onClick every render breaks memo." onClick={() => {}} />
          <MemoBox id="callback" title="memo + useCallback" note="A stable function keeps memo working." onClick={stableClick} />
        </div>
      </Profiler>

      <div className="card pad">
        <h2>useMemo</h2>
        <p>Prime numbers up to <strong>{limit.toLocaleString('en-IN')}</strong>: <strong data-testid="primes">{primes}</strong></p>
        <p>
          The expensive calculation has run <strong data-testid="calc-runs">{calcRuns.current}</strong> time(s). Clicking the parent button or typing does
          not run it again, only changing the limit does.
        </p>
        <button className="btn btn-outline btn-sm" onClick={() => setLimit((l) => l + 100000)}>Increase limit</button>
        <p className="small muted">Profiler: the previous render took {lastRender.current.toFixed(2)} ms.</p>
      </div>
    </section>
  )
}
