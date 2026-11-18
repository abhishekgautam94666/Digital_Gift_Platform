
import { useState, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function Login() {
    const navigate = useNavigate()
    const location = useLocation()
    const { setUser } = useAuth()

    const requestRef = useRef(false)

    const [form, setForm] = useState({
        email: '',
        password: '',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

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

        if (requestRef.current) return

        setError('')

        const email = form.email.trim().toLowerCase()
        const password = form.password

        // 1. Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!email || email.length > 254 || !emailRegex.test(email)) {
            return setError('Please enter a valid email address.')
        }

        // 2. Password validation
        if (!password) {
            return setError('Please enter your password.')
        }

        if (new TextEncoder().encode(password).length > 72) {
            return setError('Password must not exceed 72 bytes.')
        }

        try {
            requestRef.current = true
            setLoading(true)

            // 3. Login API request
            const { data } = await api.post('/api/auth/login', {
                email,
                password,
            })

            // 4. Save logged-in user
            setUser(data.user)

            // 5. Redirect after successful login
            navigate('/account', { replace: true })

        } catch (err) {
            const status = err.response?.status
            const message = err.response?.data?.message

            if (status === 401) {
                setError('Invalid email or password.')
            } else if (status === 403) {
                setError(message || 'Please verify your email before login.')
            } else if (status === 429) {
                setError(message || 'Too many login attempts. Please try again later.')
            } else {
                setError(message || 'Login failed. Please try again.')
            }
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
                        WELCOME BACK ♡
                    </p>

                    <h1 className="text-3xl font-bold text-secondary">
                        Welcome <span className="italic text-primary">back.</span>
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-muted-text">
                        Sign in to continue creating beautiful memories.
                    </p>
                </div>

                {location.state?.verified && (
                    <p className="mb-5 rounded-xl bg-soft-rose p-3 text-sm text-primary-dark">
                        Email verified successfully! Please sign in.
                    </p>
                )}

                {location.state?.passwordReset && (
                    <p className="mb-4 text-sm text-green-600">
                        Password reset successfully. Please login.
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Email */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            maxLength={254}
                            disabled={loading}
                            required
                            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-60"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-secondary">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Enter your password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                disabled={loading}
                                required
                                className="w-full rounded-xl border border-border bg-background px-4 py-3 pr-16 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-60"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                disabled={loading}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-primary-dark"
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    {/*  Forgot Password? */}
                    <div className="text-right">
                        <button
                            type="button"
                            onClick={() => navigate('/forgot-password')}
                            className="text-sm font-medium text-primary hover:underline"
                        >
                            Forgot Password?
                        </button>
                    </div>

                    {/* Error */}
                    {error && (
                        <p
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-full bg-primary py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Signing In...' : 'Sign In →'}
                    </button>

                </form>

                <p className="mt-6 text-center text-sm text-muted-text">
                    Don't have an account?{' '}
                    <Link
                        to="/register"
                        className="font-semibold text-primary-dark hover:underline"
                    >
                        Create account
                    </Link>
                </p>

            </div>
        </div>
    )
}

export default Login
