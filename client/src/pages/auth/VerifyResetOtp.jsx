
import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import api from '../../services/api'

function VerifyResetOtp() {
  const navigate = useNavigate()
  const location = useLocation()

  const email = location.state?.email?.trim().toLowerCase() || ''

  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const requestRef = useRef(false)
  const resendRef = useRef(false)

  useEffect(() => {
    if (countdown <= 0) return

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown])

  if (!email) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (requestRef.current) return

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.')
      return
    }

    try {
      requestRef.current = true
      setLoading(true)
      setError('')

      const { data } = await api.post(
        '/api/auth/verify-reset-password-otp',
        { email, otp }
      )

      navigate('/reset-password', {
        state: {
          email,
          resetToken: data.resetToken,
        },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'OTP verification failed. Please try again.'
      )
    } finally {
      requestRef.current = false
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendRef.current || countdown > 0) return

    try {
      resendRef.current = true
      setResending(true)
      setError('')
      setSuccess('')

      await api.post('/api/auth/resend-reset-password-otp', {
        email,
      })

      setOtp('')
      setCountdown(60)
      setSuccess('If your account exists, a new OTP will be sent.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to resend OTP. Please try again.'
      )
    } finally {
      resendRef.current = false
      setResending(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">

        <div className="mb-7 text-center">
          <h1 className="text-3xl font-bold text-secondary">
            Verify OTP
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-text">
            Enter the 6-digit OTP sent to your registered email address.
          </p>

          <p className="mt-2 break-all text-sm font-medium text-secondary">
            {email}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              Enter OTP
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                setError('')
              }}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              disabled={loading || resending}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-center text-xl tracking-[0.5em] text-secondary outline-none transition focus:border-primary"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          {success && (
            <p className="text-sm text-green-600">{success}</p>
          )}

          <button
            type="submit"
            disabled={loading || resending || otp.length !== 6}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-text">
            Didn't receive the OTP?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={countdown > 0 || resending || loading}
            className="mt-2 text-sm font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-text disabled:no-underline"
          >
            {resending
              ? 'Sending...'
              : countdown > 0
                ? `Resend OTP in ${countdown}s`
                : 'Resend OTP'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/forgot-password')}
          className="mt-5 w-full text-center text-sm font-medium text-primary hover:underline"
        >
          Back
        </button>
      </div>
    </div>
  )
}

export default VerifyResetOtp
