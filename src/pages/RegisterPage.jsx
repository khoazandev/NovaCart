import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { emailPattern, getSafeRedirectPath } from '../utils/validation.js'

const initialFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function RegisterPage() {
  const { isAuthenticated, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formValues, setFormValues] = useState(initialFormValues)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const redirectPath = getSafeRedirectPath(location.state?.from)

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

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const trimmedEmail = formValues.email.trim()

    if (!formValues.name.trim() || !trimmedEmail || !formValues.password) {
      setError('Name, email, and password are required.')
      return
    }

    if (!emailPattern.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (formValues.password.length < 6) {
      setError('Password must have at least 6 characters.')
      return
    }

    if (formValues.password !== formValues.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    const result = await register(formValues)
    setIsSubmitting(false)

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
          <h1>Create account</h1>
          <p>Create a mock account to unlock checkout flow.</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="register-name">Name</label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                value={formValues.name}
                onChange={handleChange}
                placeholder="Nguyen Van A"
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formValues.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formValues.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
              />
            </div>

            <div className="field-group">
              <label htmlFor="register-confirm-password">Confirm password</label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={formValues.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
              />
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="button auth-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" state={location.state}>
              Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default RegisterPage
