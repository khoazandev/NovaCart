import { Component } from 'react'
import { Link } from 'react-router-dom'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false })
    }
  }

  componentDidCatch(error, errorInfo) {
    if (typeof this.props.onError === 'function') {
      this.props.onError(error, errorInfo)
    }
  }

  handleReset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-section">
          <div className="container narrow-container">
            <div className="state-box" role="alert">
              <p className="eyebrow">Something went wrong</p>
              <h1>Unexpected application error</h1>
              <p>
                We hit an unexpected issue while rendering this page. You can try
                again or return to the home page.
              </p>
              <div className="detail-actions">
                <button
                  type="button"
                  className="button"
                  onClick={this.handleReset}
                >
                  Try again
                </button>
                <Link
                  to="/"
                  className="button button-secondary"
                  onClick={this.handleReset}
                >
                  Go home
                </Link>
              </div>
            </div>
          </div>
        </section>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
