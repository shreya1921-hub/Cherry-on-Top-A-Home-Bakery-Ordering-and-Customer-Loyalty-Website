import { useEffect, useRef, useId } from 'react'

// Reusable popup: closes with Esc, the close button, or a click outside
export default function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={ref}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  )
}
