import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const initialFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function RegisterPage() {
  const { isAuthenticated, register } = useAuth()
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState(initialFormValues)
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/" replace />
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

    if (!formValues.name.trim() || !formValues.email.trim() || !formValues.password) {
      setError('Name, email, and password are required.')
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

    const result = register(formValues)

    if (!result.success) {
      setError(result.message)
      return
    }

    navigate('/')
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
                value={formValues.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="button auth-submit">
              Create account
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default RegisterPage
