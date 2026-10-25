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
          <Link to="/inspiration">Dessert inspiration</Link>
          <Link to="/signup">Create account</Link>
          <Link to="/baker-login">Baker login</Link>
        </nav>
        <div>
          <h2>Find us</h2>
          <p>{CONFIG.address}</p>
          {has(CONFIG.phone) && <p>{CONFIG.phone}</p>}
          {has(CONFIG.email) && <p>{CONFIG.email}</p>}
          {has(CONFIG.instagram) && <a href={CONFIG.instagram} target="_blank" rel="noreferrer">Instagram</a>}
        </div>
      </div>
      <p className="copyright">
        © {new Date().getFullYear()} {CONFIG.name} · Academic project, not a real business
        {has(CONFIG.ownerName) && ` · Project by ${CONFIG.ownerName}`}
      </p>
    </footer>
  )
}
