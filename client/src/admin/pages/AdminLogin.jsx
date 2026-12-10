
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

function AdminLogin() {
    const navigate = useNavigate()
    const { setUser } = useAuth()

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

    // Send OTP
    const handleSendOtp = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        const normalizedEmail = email.trim().toLowerCase()

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError('Please enter a valid email address.')
            return
        }

        try {
            setLoading(true)

            const { data } = await api.post('/api/auth/send-otp', {
                email: normalizedEmail,
            })

            setEmail(normalizedEmail)
            setOtpSent(true)
            setCooldown(60)

            setSuccess(data.message || 'OTP sent successfully. Please check your email.')

        } catch (err) {
            const remainingSeconds = err.response?.data?.remainingSeconds

            if (remainingSeconds > 0) {
                setCooldown(remainingSeconds)
            }

            setError(
                err.response?.data?.message ||
                'Failed to send OTP. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    // Verify OTP and check admin role
    const handleVerifyOtp = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (!/^\d{6}$/.test(otp)) {
            setError('Please enter a valid 6-digit OTP.')
            return
        }

        try {
            setLoading(true)

            const { data } = await api.post('/api/auth/verify-otp', {
                email: email.trim().toLowerCase(),
                otp,
            })

            if (!data.user) {
                throw new Error('User information not received.')
            }

            // Only admin can access admin dashboard
            if (data.user.role !== 'admin') {
                setUser(data.user)

                setError(
                    'Access denied. This email is not registered as an admin account.'
                )
                return
            }

            setUser(data.user)

            navigate('/admin/dashboard', { replace: true })

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'OTP verification failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    // Resend OTP
    const handleResendOtp = async () => {
        if (cooldown > 0 || loading) return

        setError('')
        setSuccess('')

        try {
            setLoading(true)

            const { data } = await api.post('/api/auth/resend-otp', {
                email: email.trim().toLowerCase(),
            })

            setCooldown(60)
            setOtp('')
            setSuccess(data.message || 'A new OTP has been sent.')

        } catch (err) {
            const remainingSeconds = err.response?.data?.remainingSeconds

            if (remainingSeconds > 0) {
                setCooldown(remainingSeconds)
            }

            setError(
                err.response?.data?.message ||
                'Failed to resend OTP.'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleChangeEmail = () => {
        setOtpSent(false)
        setOtp('')
        setCooldown(0)
        setError('')
        setSuccess('')
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">

            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">

                {/* Header */}
                <div className="text-center mb-8">

                    <div className="w-16 h-16 rounded-2xl bg-soft-rose flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">🎁</span>
                    </div>

                    <h1 className="text-3xl font-bold text-secondary">
                        Admin Login
                    </h1>

                    <p className="text-muted-text mt-2">
                        {otpSent
                            ? `Enter the verification code sent to ${email}`
                            : 'Sign in securely using your admin email.'
                        }
                    </p>
                </div>

                {/* Email Form */}
                {!otpSent ? (
                    <form onSubmit={handleSendOtp} className="space-y-5">

                        <div>
                            <label className="block text-sm font-semibold text-secondary mb-2">
                                Admin Email Address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                required
                                autoComplete="email"
                                maxLength={254}
                                className="w-full px-4 py-3 rounded-xl border border-border outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                            />
                        </div>

                        {error && (
                            <div role="alert" className="bg-red-50 text-red-600 text-sm p-3 rounded-xl">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div role="status" className="bg-green-50 text-green-700 text-sm p-3 rounded-xl">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary hover:bg-primary text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
                        >
                            {loading ? 'Sending OTP...' : 'Send Admin OTP'}
                        </button>

                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-5">

                        <div>
                            <label className="block text-sm font-semibold text-secondary mb-2">
                                Enter 6-Digit OTP
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                                }
                                placeholder="000000"
                                maxLength={6}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-border outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 text-center text-2xl tracking-[0.5em] font-semibold"
                            />
                        </div>

                        {error && (
                            <div role="alert" className="bg-red-50 text-red-600 text-sm p-3 rounded-xl">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div role="status" className="bg-green-50 text-green-700 text-sm p-3 rounded-xl">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full bg-primary hover:bg-primary text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
                        >
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </button>

                        <div className="flex items-center justify-between text-sm">

                            <button
                                type="button"
                                onClick={handleChangeEmail}
                                disabled={loading}
                                className="text-secondary hover:text-primary font-medium"
                            >
                                Change Email
                            </button>

                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={loading || cooldown > 0}
                                className="text-primary font-semibold disabled:text-muted-text disabled:cursor-not-allowed"
                            >
                                {cooldown > 0
                                    ? `Resend in ${cooldown}s`
                                    : 'Resend OTP'
                                }
                            </button>

                        </div>

                    </form>
                )}

                <p className="text-center text-xs text-muted-text mt-8">
                    Secure Administration Portal
                </p>

            </div>
        </div>
    )
}

export default AdminLogin
