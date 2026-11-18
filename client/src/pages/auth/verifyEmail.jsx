
import { useState, useRef, useEffect } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  Navigate,
} from 'react-router-dom'
import api from '../../services/api'

function VerifyEmail() {
  const navigate = useNavigate()
  const location = useLocation()

  const email = location.state?.email?.trim().toLowerCase() || ''

  const verifyRequestRef = useRef(false)
  const resendRequestRef = useRef(false)

  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return

    const timer = setTimeout(() => {
      setCountdown((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown])

  // Verify OTP
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (verifyRequestRef.current || resendRequestRef.current) return

    setError('')
    setSuccess('')

    if (!/^\d{6}$/.test(otp)) {
      return setError('Please enter a valid 6-digit OTP.')
    }

    try {
      verifyRequestRef.current = true
      setLoading(true)

      await api.post('/api/auth/verify-email', {
        email,
        otp,
      })

      navigate('/login', {
        replace: true,
        state: { verified: true },
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'OTP verification failed. Please try again.'
      )
    } finally {
      verifyRequestRef.current = false
      setLoading(false)
    }
  }

  // Resend OTP
  const handleResendOtp = async () => {
    if (
      resendRequestRef.current ||
      verifyRequestRef.current ||
      resendLoading ||
      countdown > 0
    ) {
      return
    }

    try {
      resendRequestRef.current = true
      setResendLoading(true)
      setError('')
      setSuccess('')

      await api.post('/api/auth/resend-otp', { email })

      setOtp('')
      setCountdown(60)
      setSuccess('A new OTP has been sent. Please check your email.')
    } catch (err) {
      const response = err.response?.data

      if (response?.remainingSeconds > 0) {
        setCountdown(response.remainingSeconds)
      }

      setError(
        response?.message || 'Failed to resend OTP. Please try again.'
      )
    } finally {
      resendRequestRef.current = false
      setResendLoading(false)
    }
  }

  if (!email) {
    return <Navigate to="/register" replace />
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-8 shadow-sm">

        <div className="mb-8">
          <p className="mb-3 inline-block rounded-full bg-soft-rose px-4 py-2 text-xs font-semibold text-primary-dark">
            ONE LAST STEP ♡
          </p>

          <h1 className="text-3xl font-bold text-secondary">
            Verify your <span className="italic text-primary">email.</span>
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-text">
            We've sent a verification code to your email address.
          </p>

          <p className="mt-2 text-sm font-semibold text-secondary">
            {email}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary">
              6-Digit Verification Code
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                setError('')
                setSuccess('')
              }}
              disabled={loading || resendLoading}
              className="w-full rounded-xl border border-border bg-background px-4 py-4 text-center text-2xl font-bold tracking-[12px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-60"
              required
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="rounded-xl bg-green-50 p-3 text-sm text-green-700"
            >
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || resendLoading || otp.length !== 6}
            className="w-full rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Verify Email →'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={
              loading ||
              resendLoading ||
              countdown > 0
            }
            className="text-sm font-semibold text-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resendLoading
              ? 'Sending OTP...'
              : countdown > 0
                ? `Resend OTP in ${countdown}s`
                : 'Resend OTP'}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-text">
          Already verified?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary-dark"
          >
            Sign in
          </Link>
        </p>

        <p className="mt-4 text-center text-xs text-muted-text">
          Didn't receive the code? Check your spam folder.
        </p>

      </div>
    </div>
  )
}

export default VerifyEmail
