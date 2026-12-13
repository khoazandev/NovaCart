import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from './ErrorBoundary.jsx'
import Footer from './Footer.jsx'
import Header from './Header.jsx'

function RouteLoadingFallback() {
  return (
    <section className="page-section">
      <div className="container narrow-container">
        <div className="state-box" role="status" aria-live="polite">
          <p className="eyebrow">Loading</p>
          <h2>Loading page...</h2>
          <p>Please wait while the page is prepared.</p>
        </div>
      </div>
    </section>
  )
}

function MainLayout() {
  const location = useLocation()

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
