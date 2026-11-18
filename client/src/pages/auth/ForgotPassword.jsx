
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

function ForgotPassword() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const requestRef = useRef(false)

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (requestRef.current) return

        const normalizedEmail = email.trim().toLowerCase()

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError('Please enter a valid email address.')
            return
        }

        try {
            requestRef.current = true
            setLoading(true)
            setError('')
            setSuccess('')

            await api.post('/api/auth/forgot-password', {
                email: normalizedEmail,
            })

            setSuccess('If your account exists, a password reset OTP will be sent.')

            navigate('/verify-reset-otp', {
                state: { email: normalizedEmail },
            })
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong. Please try again.'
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
                        Forgot Password?
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-muted-text">
                        Enter your registered email address. We'll send you an OTP to
                        reset your password.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value)
                                setError('')
                            }}
                            placeholder="Enter your email"
                            maxLength={254}
                            disabled={loading}
                            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-secondary outline-none transition focus:border-primary"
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
                        disabled={loading}
                        className="w-full rounded-xl bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Sending...' : 'Send OTP'}
                    </button>
                </form>

                <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="mt-6 w-full text-center text-sm font-medium text-primary hover:underline"
                >
                    Back to Login
                </button>
            </div>
        </div>
    )
}

export default ForgotPassword
