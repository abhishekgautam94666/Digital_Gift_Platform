
import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'

function Register() {
  const navigate = useNavigate()
  const requestRef = useRef(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Email typo suggestions
  const getEmailSuggestion = (email) => {
    const typoDomains = {
      'gmai.com': 'gmail.com',
      'gmial.com': 'gmail.com',
      'gamil.com': 'gmail.com',
      'gmail.co': 'gmail.com',
      'yaho.com': 'yahoo.com',
      'yahoo.co': 'yahoo.com',
      'outlok.com': 'outlook.com',
      'hotnail.com': 'hotmail.com',
    }

    const [name, domain] = email.split('@')

    if (name && typoDomains[domain]) {
      return `${name}@${typoDomains[domain]}`
    }

    return ''
  }

  const emailSuggestion = getEmailSuggestion(
    form.email.trim().toLowerCase()
  )

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Prevent duplicate requests
    if (requestRef.current) return

    setError('')

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const password = form.password

    // Name validation
    if (name.length < 2 || name.length > 80) {
      return setError('Name must be between 2 and 80 characters.')
    }

    const nameRegex = /^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*$/u

    if (!nameRegex.test(name)) {
      return setError('Name can contain only letters, spaces, hyphens and apostrophes.')
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (email.length > 254 || !emailRegex.test(email)) {
      return setError('Please enter a valid email address.')
    }

    // Email typo check
    if (emailSuggestion) {
      return setError(`Did you mean ${emailSuggestion}? Please correct your email.`)
    }

    // Password validation
    if (password.length < 8) {
      return setError('Password must be at least 8 characters.')
    }

    if (new TextEncoder().encode(password).length > 72) {
      return setError('Password must not exceed 72 bytes.')
    }

    if (!/[A-Z]/.test(password)) {
      return setError('Password must contain at least one uppercase letter.')
    }

    if (!/[a-z]/.test(password)) {
      return setError('Password must contain at least one lowercase letter.')
    }

    if (!/[0-9]/.test(password)) {
      return setError('Password must contain at least one number.')
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      return setError('Password must contain at least one special character.')
    }

    // Confirm password
    if (password !== form.confirmPassword) {
      return setError('Password and confirm password do not match.')
    }

    try {
      requestRef.current = true
      setLoading(true)

      await api.post('/api/auth/register', {
        name,
        email,
        password,
      })

      navigate('/verify-email', {
        state: { email },
      })

    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      )
    } finally {
      requestRef.current = false
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-8 shadow-sm">

        <div className="mb-8">
          <p className="mb-3 inline-block rounded-full bg-soft-rose px-4 py-2 text-xs font-semibold text-primary-dark">
            MADE WITH LOVE ♡
          </p>

          <h1 className="text-3xl font-bold text-secondary">
            Create your <span className="italic text-primary">account.</span>
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-text">
            Start creating beautiful surprises for your favourite people.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Full Name
            </label>

            <input
              name="name"
              type="text"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              maxLength={80}
              autoComplete="name"
              required
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Email Address
            </label>

            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              maxLength={254}
              autoComplete="email"
              required
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            />

            {emailSuggestion && (
              <p className="mt-2 text-xs text-primary-dark">
                Did you mean{' '}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      email: emailSuggestion,
                    }))
                  }
                  className="font-semibold underline"
                >
                  {emailSuggestion}
                </button>
                ?
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Password
            </label>

            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-16 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-primary-dark"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <p className="mt-2 text-xs text-muted-text">
              Minimum 8 characters, uppercase, lowercase, number and special character.
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Confirm Password
            </label>

            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account →'}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-muted-text">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-dark"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  )
}

export default Register
