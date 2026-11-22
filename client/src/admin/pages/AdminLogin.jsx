
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

function AdminLogin() {
    const navigate = useNavigate()
    const { setUser } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')

        try {
            setLoading(true)

            const { data } = await api.post('/api/auth/login', {
                email,
                password,
            })

            if (data.user?.role !== 'admin') {
                // Do not keep a normal customer logged in
                await api.post('/api/auth/logout')
                setUser(null)

                setError('Access denied. Admin account required.')
                return
            }

            setUser(data.user)
            navigate('/admin/dashboard', { replace: true })

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Login failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">

            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">

                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-soft-rose flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">🎁</span>
                    </div>

                    <h1 className="text-3xl font-bold text-secondary">
                        Admin Login
                    </h1>

                    <p className="text-muted-text mt-2">
                        Welcome back! Sign in to manage your platform.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>
                        <label className="block text-sm font-semibold text-secondary mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@example.com"
                            required
                            autoComplete="username"
                            className="w-full px-4 py-3 rounded-xl border border-border outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-secondary mb-2">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                autoComplete="current-password"
                                className="w-full px-4 py-3 rounded-xl border border-border outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-text"
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary hover:bg-primary disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
                    >
                        {loading ? 'Signing in...' : 'Sign In to Admin'}
                    </button>

                </form>

                <p className="text-center text-xs text-muted-text mt-8">
                    Secure Administration Portal
                </p>

            </div>
        </div>
    )
}

export default AdminLogin
