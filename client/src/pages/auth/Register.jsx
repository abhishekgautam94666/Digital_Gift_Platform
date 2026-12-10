
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function Register() {
    const navigate = useNavigate()
    const { setUser } = useAuth()

    const requestRef = useRef(false)

    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const [otpSent, setOtpSent] = useState(false)

    const [cooldown, setCooldown] = useState(0)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // OTP resend countdown
    useEffect(() => {
        if (cooldown <= 0) return

        const timer = setTimeout(() => {
            setCooldown((prev) => Math.max(0, prev - 1))
        }, 1000)

        return () => clearTimeout(timer)
    }, [cooldown])

    const handleEmailChange = (e) => {
        setEmail(e.target.value)
        setError('')
    }

    const handleOtpChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6)
        setOtp(value)
        setError('')
    }

    // Send registration OTP
    const handleSendOtp = async (e) => {
        e.preventDefault()

        if (requestRef.current) return

        setError('')
        setSuccess('')

        const normalizedEmail = email.trim().toLowerCase()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            !normalizedEmail ||
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return setError('Please enter a valid email address.')
        }

        try {
            requestRef.current = true
            setLoading(true)

            const { data } = await api.post('/api/auth/send-otp', {
                email: normalizedEmail,
            })

            setEmail(normalizedEmail)
            setOtpSent(true)
            setOtp('')
            setCooldown(60)

            setSuccess(
                data.message || 'Verification code sent successfully. Please check your email.'
            )

        } catch (err) {
            const data = err.response?.data

            if (err.response?.status === 429) {
                if (data?.remainingSeconds) {
                    setCooldown(data.remainingSeconds)
                }

                setError(data?.message || 'Please wait before requesting another OTP.')
            } else {
                setError(data?.message || 'Unable to send OTP. Please try again.')
            }
        } finally {
            requestRef.current = false
            setLoading(false)
        }
    }

    // Verify registration OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault()

        if (requestRef.current) return

        setError('')
        setSuccess('')

        if (!/^\d{6}$/.test(otp)) {
            return setError('Please enter a valid 6-digit OTP.')
        }

        try {
            requestRef.current = true
            setLoading(true)

            const { data } = await api.post('/api/auth/verify-otp', {
                email: email.trim().toLowerCase(),
                otp,
            })

            setUser(data.user)
            navigate('/account', { replace: true })

        } catch (err) {
            const status = err.response?.status
            const message = err.response?.data?.message

            if (status === 429) {
                setError(message || 'Too many attempts. Please try again later.')
            } else {
                setError(message || 'OTP verification failed. Please try again.')
            }
        } finally {
            requestRef.current = false
            setLoading(false)
        }
    }

    // Resend registration OTP
    const handleResendOtp = async () => {
        if (requestRef.current || cooldown > 0) return

        setError('')
        setSuccess('')

        try {
            requestRef.current = true
            setLoading(true)

            const { data } = await api.post('/api/auth/resend-otp', {
                email: email.trim().toLowerCase(),
            })

            setOtp('')
            setCooldown(60)

            setSuccess(
                data.message || 'A new verification code has been sent.'
            )

        } catch (err) {
            const data = err.response?.data

            if (err.response?.status === 429) {
                if (data?.remainingSeconds) {
                    setCooldown(data.remainingSeconds)
                }

                setError(data?.message || 'Please wait before requesting another OTP.')
            } else {
                setError(data?.message || 'Unable to resend OTP. Please try again.')
            }
        } finally {
            requestRef.current = false
            setLoading(false)
        }
    }

    // Change email
    const handleChangeEmail = () => {
        setOtpSent(false)
        setOtp('')
        setCooldown(0)
        setError('')
        setSuccess('')
    }

    return (
        <div className="min-h-[75vh] flex items-center justify-center bg-background px-4 py-12">
            <div className="w-full max-w-md rounded-3xl border border-border bg-white p-8 shadow-sm">

                {/* Header */}
                <div className="mb-8">
                    <p className="mb-3 inline-block rounded-full bg-soft-rose px-4 py-2 text-xs font-semibold text-primary-dark">
                        MADE WITH LOVE ♡
                    </p>

                    <h1 className="text-3xl font-bold text-secondary">
                        {otpSent ? (
                            <>
                                Verify your <span className="italic text-primary">email.</span>
                            </>
                        ) : (
                            <>
                                Create your <span className="italic text-primary">account.</span>
                            </>
                        )}
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-muted-text">
                        {otpSent
                            ? `We've sent a 6-digit verification code to ${email}.`
                            : 'Join us and start creating beautiful surprises for your favourite people.'}
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <p
                        role="alert"
                        className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600"
                    >
                        {error}
                    </p>
                )}

                {/* Success */}
                {success && (
                    <p
                        role="status"
                        className="mb-5 rounded-xl bg-soft-rose p-3 text-sm text-primary-dark"
                    >
                        {success}
                    </p>
                )}

                {!otpSent ? (
                    /* Email Registration Form */
                    <form onSubmit={handleSendOtp} className="space-y-5">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-secondary">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={handleEmailChange}
                                autoComplete="email"
                                maxLength={254}
                                disabled={loading}
                                required
                                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-60"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Sending OTP...' : 'Create Account →'}
                        </button>

                    </form>
                ) : (
                    /* OTP Verification Form */
                    <form onSubmit={handleVerifyOtp} className="space-y-5">

                        <div>
                            <label className="mb-2 block text-sm font-medium text-secondary">
                                Enter 6-Digit OTP
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                placeholder="000000"
                                value={otp}
                                onChange={handleOtpChange}
                                maxLength={6}
                                disabled={loading}
                                required
                                className="w-full rounded-xl border border-border bg-background px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-60"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Verifying...' : 'Verify & Create Account →'}
                        </button>

                        <div className="flex items-center justify-between text-sm">
                            <button
                                type="button"
                                onClick={handleChangeEmail}
                                disabled={loading}
                                className="font-medium text-primary-dark hover:underline disabled:opacity-60"
                            >
                                Change Email
                            </button>

                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={loading || cooldown > 0}
                                className="font-medium text-primary-dark hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {cooldown > 0
                                    ? `Resend in ${cooldown}s`
                                    : 'Resend OTP'}
                            </button>
                        </div>

                    </form>
                )}

                <p className="mt-6 text-center text-sm text-muted-text">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="font-semibold text-primary-dark hover:underline"
                    >
                        Sign in
                    </Link>
                </p>

            </div>
        </div>
    )
}

export default Register
