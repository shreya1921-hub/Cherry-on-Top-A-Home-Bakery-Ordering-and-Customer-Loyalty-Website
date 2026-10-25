import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="section container center">
      <p className="script big">Oops!</p>
      <h1>404 - Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn">Back to home</Link>
    </section>
  )
}
