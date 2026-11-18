
import { useState, useRef } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import api from '../../services/api'

function ResetPassword() {
  const navigate = useNavigate()
  const location = useLocation()

  const email = location.state?.email || ''
  const resetToken = location.state?.resetToken || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const requestRef = useRef(false)

  if (!email || !resetToken) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (requestRef.current) return

    if (
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      setError(
        'Password must have 8-72 bytes, uppercase, lowercase, number and special character.'
      )
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      requestRef.current = true
      setLoading(true)
      setError('')

      await api.post('/api/auth/reset-password', {
        email,
        resetToken,
        newPassword: password,
      })

      navigate('/login', {
        replace: true,
        state: { passwordReset: true },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reset password. Please try again.'
      )
    } finally {
      requestRef.current = false
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-bold text-secondary">
            Create New Password
          </h1>
          <p className="mt-3 text-sm text-muted-text">
            Choose a strong password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              New Password
            </label>

            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              placeholder="Enter new password"
              autoComplete="new-password"
              disabled={loading}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-secondary outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Confirm Password
            </label>

            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                setError('')
              }}
              placeholder="Confirm new password"
              autoComplete="new-password"
              disabled={loading}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-secondary outline-none focus:border-primary"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-muted-text">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show password
          </label>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ResetPassword
