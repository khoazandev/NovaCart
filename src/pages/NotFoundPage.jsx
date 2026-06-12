import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="page-section">
      <div className="container narrow-container">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p>The page you opened does not exist.</p>
        <Link to="/" className="button">
          Go home
        </Link>
      </div>
    </section>
  )
}

export default NotFoundPage
