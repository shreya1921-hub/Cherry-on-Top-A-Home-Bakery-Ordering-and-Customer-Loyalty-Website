
import { Link } from 'react-router-dom'
import { CONFIG, has } from '../config.js'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="script">{CONFIG.name}</p>
          <p>{CONFIG.tagline}.</p>
        </div>

        <nav aria-label="Footer">
          <h2>Explore</h2>
          <Link to="/menu">Menu</Link>
          <Link to="/inspiration">Dessert Inspiration</Link>
          <Link to="/signup">Create Account</Link>
        </nav>

        <div>
          <h2>Find Us</h2>
          <p>{CONFIG.address}</p>

          {has(CONFIG.phone) && <p>{CONFIG.phone}</p>}
          {has(CONFIG.email) && <p>{CONFIG.email}</p>}

          {has(CONFIG.instagram) && (
            <a href={CONFIG.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
          )}

          {has(CONFIG.whatsapp) && (
            <p>{CONFIG.whatsapp}</p>
          )}
        </div>
      </div>

      <p className="copyright">
        © {new Date().getFullYear()} {CONFIG.name}
        {' '}· Academic project, not a real business
      </p>
    </footer>
  )
}
