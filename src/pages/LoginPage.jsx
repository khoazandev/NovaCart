import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const initialFormValues = {
  email: '',
  password: '',
}

function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formValues, setFormValues] = useState(initialFormValues)
  const [error, setError] = useState('')
  const redirectPath = location.state?.from?.pathname || '/'

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }))

    if (error) {
      setError('')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!formValues.email.trim() || !formValues.password) {
      setError('Email and password are required.')
      return
    }

    const result = login(formValues)

    if (!result.success) {
      setError(result.message)
      return
    }

    navigate(redirectPath, { replace: true })
  }

  return (
    <section className="page-section">
      <div className="container narrow-container">
        <div className="auth-card">
          <p className="eyebrow">Account</p>
          <h1>Login</h1>
          <p>Access checkout and keep your mock shopping flow connected.</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={formValues.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="field-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                name="password"
                type="password"
                value={formValues.password}
                onChange={handleChange}
                placeholder="Enter your password"
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="button auth-submit">
              Login
            </button>
          </form>

          <p className="auth-switch">
            New to NovaCart? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default LoginPage
