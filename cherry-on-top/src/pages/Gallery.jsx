
import { useState, useEffect, useRef } from 'react'
import useFetch from '../hooks/useFetch.js'
import Modal from '../components/Modal.jsx'
import { galleryImages as localImages } from '../data/gallery.js'

const STEP = 6

export default function Gallery() {
  const { data: remoteImages } = useFetch('/gallery')
  const [visible, setVisible] = useState(STEP)
  const [selected, setSelected] = useState(null)
  const sentinel = useRef(null)

  const images = [
    ...(remoteImages || []).map(i => ({
      id: i.id,
      src: i.src,
      alt: i.alt
    })),
    ...localImages
  ]

  const shown = images.slice(0, visible)

  useEffect(() => {
    const el = sentinel.current

    if (!el || !('IntersectionObserver' in window)) {
      return undefined
    }

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setVisible(v => Math.min(v + STEP, images.length))
      }
    }, { rootMargin: '180px' })

    observer.observe(el)

    return () => observer.disconnect()
  }, [images.length])

  return (
    <section className="section container">
      <div className="gallery-heading">
        <div>
          <h1 className="section-title">Our Gallery</h1>
          <p className="center muted">
            A little inspiration from our kitchen.
          </p>
        </div>
      </div>

      <div className="gallery">
        {shown.map((img, i) => (
          <button
            key={img.id || img.src + i}
            className="gallery-item"
            onClick={() => setSelected(img)}
            aria-label={`Enlarge: ${img.alt}`}
          >
            <img src={img.src} alt={img.alt} loading="lazy" />
          </button>
        ))}
      </div>

      {shown.length < images.length && (
        <div ref={sentinel} className="status">
          <span className="spinner" aria-hidden="true" />
          Loading more...
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Gallery"
        wide
      >
        {selected && (
          <img
            className="full-photo"
            src={selected.src}
            alt={selected.alt}
          />
        )}
      </Modal>
    </section>
  )
}
