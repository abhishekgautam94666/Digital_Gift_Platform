
import { useEffect, useMemo, useState } from 'react'
import api from '../../services/api'
import StatCard from '../components/StatCard'

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount || 0)

const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })

const stats = [
    {
        key: 'totalUsers',
        title: 'Total Users',
        icon: '♙',
        color: 'bg-blue-50 text-blue-600',
    },
    {
        key: 'totalGifts',
        title: 'Total Gifts',
        icon: '🎁',
        color: 'bg-purple-50 text-purple-600',
    },
    {
        key: 'totalOrders',
        title: 'Total Orders',
        icon: '▤',
        color: 'bg-amber-50 text-amber-600',
    },
    {
        key: 'totalRevenue',
        title: 'Total Revenue',
        icon: '₹',
        color: 'bg-soft-rose text-primary',
        currency: true,
    },
    {
        key: 'activeGifts',
        title: 'Active Gifts',
        icon: '✦',
        color: 'bg-green-50 text-green-600',
    },
    {
        key: 'expiredGifts',
        title: 'Expired Gifts',
        icon: '◷',
        color: 'bg-red-50 text-red-600',
    },
]

function Dashboard() {
    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchDashboard = async () => {
        try {
            setLoading(true)
            setError('')

            const { data } = await api.get('/api/admin/dashboard')

            if (!data.success) {
                throw new Error('Failed to fetch dashboard data')
            }

            setDashboard(data.dashboard)
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load dashboard. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboard()
    }, [])

    const maxRevenue = useMemo(() => {
        const values =
            dashboard?.monthlyRevenue?.map((item) => item.revenue) || []

        return Math.max(...values, 1)
    }, [dashboard])

    if (loading) {
        return (
            <div className="flex min-h-100 items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-soft-rose border-t-primary" />
                    <p className="mt-4 text-sm text-muted-text">
                        Loading dashboard...
                    </p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <h2 className="font-semibold text-red-700">
                    Something went wrong
                </h2>
                <p className="mt-2 text-sm text-red-600">{error}</p>
                <button
                    onClick={fetchDashboard}
                    className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                    Try Again
                </button>
            </div>
        )
    }

    const statistics = dashboard?.statistics || {}
    const monthlyRevenue = dashboard?.monthlyRevenue || []
    const recentOrders = dashboard?.recentOrders || []

    return (
        <div className="space-y-8">

            {/* Page Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-widest text-primary">
                        OVERVIEW
                    </p>
                    <h1 className="mt-2 text-2xl font-bold text-secondary sm:text-3xl">
                        Dashboard
                    </h1>
                    <p className="mt-2 text-sm text-muted-text">
                        Welcome back! Here's your platform performance.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-xs font-medium text-muted-text">
                        Live platform data
                    </span>
                </div>
            </div>

            {/* Statistics */}
            <section>
                <div className="mb-4">
                    <h2 className="font-semibold text-secondary">
                        Platform Statistics
                    </h2>
                    <p className="mt-1 text-xs text-muted-text">
                        Your overall business performance
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {stats.map((item) => (
                        <StatCard
                            key={item.key}
                            title={item.title}
                            value={
                                item.currency
                                    ? formatCurrency(statistics[item.key])
                                    : (statistics[item.key] || 0).toLocaleString('en-IN')
                            }
                            icon={item.icon}
                            color={item.color}
                        />
                    ))}
                </div>
            </section>

            {/* Revenue Chart */}
            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-semibold text-secondary">
                            Revenue Overview
                        </h2>
                        <p className="mt-1 text-xs text-muted-text">
                            Monthly successful payment revenue
                        </p>
                    </div>

                    <span className="rounded-lg bg-soft-rose px-3 py-2 text-xs font-semibold text-primary">
                        Last 6 Months
                    </span>
                </div>

                <div className="mt-8 flex h-64 items-end gap-3 sm:gap-6">
                    {monthlyRevenue.map((item) => {
                        const height = item.revenue > 0
                            ? Math.max((item.revenue / maxRevenue) * 100, 5)
                            : 2

                        return (
                            <div
                                key={item.month}
                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                            >
                                <span className="mb-2 text-center text-[10px] font-semibold text-secondary sm:text-xs">
                                    {formatCurrency(item.revenue)}
                                </span>

                                <div className="flex h-42.5 w-full items-end justify-center">
                                    <div
                                        title={`${item.month}: ${formatCurrency(item.revenue)}`}
                                        style={{ height: `${height}%` }}
                                        className="w-full max-w-16.25 rounded-t-lg bg-primary transition-all duration-500 hover:bg-primary-dark"
                                    />
                                </div>

                                <span className="mt-3 text-xs text-muted-text">
                                    {new Date(`${item.month}-01T00:00:00`).toLocaleDateString(
                                        'en-IN',
                                        { month: 'short' }
                                    )}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </section>

            {/* Recent Orders */}
            <section className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:px-6">
                    <div>
                        <h2 className="font-semibold text-secondary">
                            Recent Orders
                        </h2>
                        <p className="mt-1 text-xs text-muted-text">
                            Latest payment transactions
                        </p>
                    </div>

                    <span className="rounded-lg bg-background px-3 py-2 text-xs text-muted-text">
                        {recentOrders.length} Orders
                    </span>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="p-10 text-center text-sm text-muted-text">
                        No orders found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-175 text-left">
                            <thead className="bg-background text-xs uppercase tracking-wider text-muted-text">
                                <tr>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Gift</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Date</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-border">
                                {recentOrders.map((order) => (
                                    <tr
                                        key={order._id}
                                        className="transition hover:bg-background/70"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-semibold text-secondary">
                                                {order.userId?.name || 'Unknown User'}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-text">
                                                {order.userId?.email || '—'}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium text-secondary">
                                                {order.giftId
                                                    ? `${order.giftId.yourName} → ${order.giftId.recipientName}`
                                                    : 'Gift unavailable'}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-text">
                                                {order.giftId?.templateId || '—'}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4 text-sm font-semibold text-secondary">
                                            {formatCurrency(order.amount / 100)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${order.status === 'paid'
                                                    ? 'bg-green-50 text-green-700'
                                                    : order.status === 'failed'
                                                        ? 'bg-red-50 text-red-700'
                                                        : 'bg-amber-50 text-amber-700'
                                                    }`}
                                            >
                                                {order.status}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-muted-text">
                                            {formatDate(order.createdAt)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

        </div>
    )
}

export default Dashboard
