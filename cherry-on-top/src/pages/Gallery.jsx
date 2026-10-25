import { useState, useEffect, useRef } from 'react'
import { galleryImages } from '../data/gallery.js'
import Modal from '../components/Modal.jsx'

const STEP = 3

export default function Gallery() {
  const [visible, setVisible] = useState(STEP)
  const [selected, setSelected] = useState(null)
  const sentinel = useRef(null)

  // Infinite scroll: when the bottom marker comes into view, show a few more photos
  useEffect(() => {
    const el = sentinel.current
    if (!el) return undefined
    if (!('IntersectionObserver' in window)) {
      setVisible(galleryImages.length)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => entries[0].isIntersecting && setVisible((v) => Math.min(v + STEP, galleryImages.length)),
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="section container">
      <h1 className="section-title">Gallery</h1>
      <p className="center muted">Sample images for demo purposes.</p>
      <div className="gallery">
        {galleryImages.slice(0, visible).map((img) => (
          <button key={img.src} className="gallery-item" onClick={() => setSelected(img)} aria-label={`Enlarge: ${img.alt}`}>
            <img src={img.src} alt={img.alt} loading="lazy" />
          </button>
        ))}
      </div>
      {visible < galleryImages.length && <div ref={sentinel} className="status"><span className="spinner" aria-hidden="true" /> Loading more...</div>}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Gallery" wide>
        {selected && <img className="full-photo" src={selected.src} alt={selected.alt} />}
      </Modal>
    </section>
  )
}
