
import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0)

const formatNumber = (value) =>
    new Intl.NumberFormat('en-IN').format(Number(value) || 0)

const getArray = (data, keys) => {
    for (const key of keys) {
        if (Array.isArray(data?.[key])) return data[key]
    }
    return []
}

function MetricCard({ title, value, subtitle }) {
    return (
        <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-sm font-medium text-muted-text">{title}</p>
            <h3 className="mt-3 text-2xl font-bold text-secondary">{value}</h3>
            {subtitle && (
                <p className="mt-2 text-xs text-muted-text">{subtitle}</p>
            )}
        </div>
    )
}

function BarChart({ title, items, labelKey, valueKey, currency = false }) {
    const values = items.map((item) => Number(item?.[valueKey]) || 0)
    const maxValue = Math.max(...values, 1)

    return (
        <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-semibold text-secondary">{title}</h2>

            {items.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-text">
                    No data available
                </p>
            ) : (
                <div className="mt-6 space-y-5">
                    {items.map((item, index) => {
                        const value = Number(item?.[valueKey]) || 0
                        const width = Math.max((value / maxValue) * 100, value > 0 ? 2 : 0)

                        return (
                            <div key={item?._id || item?.[labelKey] || index}>
                                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                                    <span className="truncate font-medium text-secondary">
                                        {item?.[labelKey] || `Item ${index + 1}`}
                                    </span>
                                    <span className="shrink-0 text-muted-text">
                                        {currency ? formatCurrency(value) : formatNumber(value)}
                                    </span>
                                </div>

                                <div className="h-2.5 overflow-hidden rounded-full bg-soft-rose">
                                    <div
                                        className="h-full rounded-full bg-primary transition-all duration-500"
                                        style={{ width: `${width}%` }}
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </section>
    )
}

function Analytics() {
    const [overview, setOverview] = useState(null)
    const [revenueTrend, setRevenueTrend] = useState([])
    const [growthTrend, setGrowthTrend] = useState([])
    const [templatePerformance, setTemplatePerformance] = useState([])
    const [giftConversion, setGiftConversion] = useState(null)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const results = await Promise.all([
                api.get('/api/admin/analytics/overview'),
                api.get('/api/admin/analytics/revenue-trend'),
                api.get('/api/admin/analytics/growth-trend'),
                api.get('/api/admin/analytics/template-performance'),
                api.get('/api/admin/analytics/gift-conversion'),
            ])

            const [
                overviewResponse,
                revenueResponse,
                growthResponse,
                templateResponse,
                conversionResponse,
            ] = results

            setOverview(overviewResponse.data.analytics)

            setRevenueTrend(
                revenueResponse.data.revenueTrend?.trend || []
            )

            setGrowthTrend(
                growthResponse.data.growthTrend?.trend || []
            )

            setTemplatePerformance(
                templateResponse.data.performance || []
            )

            setGiftConversion(
                conversionResponse.data.giftConversion ||
                conversionResponse.data.conversion ||
                conversionResponse.data
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load analytics. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchAnalytics()
    }, [fetchAnalytics])

    if (loading) {
        return (
            <div className="rounded-2xl border border-border bg-surface p-12 text-center text-sm text-muted-text">
                Loading analytics...
            </div>
        )
    }

    if (error) {
        return (
            <div className="space-y-4">
                <div>
                    <h1 className="text-2xl font-bold text-secondary">Analytics</h1>
                    <p className="mt-1 text-sm text-muted-text">
                        Monitor your platform performance.
                    </p>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>

                <button
                    type="button"
                    onClick={fetchAnalytics}
                    className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                    Try Again
                </button>
            </div>
        )
    }

    const metrics = [
        {
            title: 'Total Revenue',
            value: formatCurrency(overview?.totalRevenue),
            subtitle: 'Total successful payment revenue',
        },
        {
            title: 'Total Users',
            value: formatNumber(overview?.totalUsers),
            subtitle: 'Registered platform users',
        },
        {
            title: 'Total Orders',
            value: formatNumber(overview?.totalPayments),
            subtitle: 'Total payment orders',
        },
        {
            title: 'Total Gifts',
            value: formatNumber(overview?.totalGifts),
            subtitle: 'Gifts created on the platform',
        },
    ]

    const conversionRate =
        giftConversion?.conversionRate ??
        giftConversion?.conversion ??
        giftConversion?.rate

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-secondary">
                        Analytics
                    </h1>
                    <p className="mt-1 text-sm text-muted-text">
                        Monitor your platform performance and growth.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchAnalytics}
                    className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-secondary transition hover:bg-soft-rose"
                >
                    Refresh Data
                </button>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map((metric) => (
                    <MetricCard key={metric.title} {...metric} />
                ))}
            </div>

            {/* Conversion */}
            <section className="rounded-2xl border border-border bg-surface p-5">
                <p className="text-sm font-medium text-muted-text">
                    Gift Conversion Rate
                </p>
                <h2 className="mt-3 text-3xl font-bold text-secondary">
                    {conversionRate == null
                        ? '—'
                        : `${Number(conversionRate).toFixed(2)}%`}
                </h2>
                <p className="mt-2 text-xs text-muted-text">
                    Based on the conversion data returned by your backend.
                </p>
            </section>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <BarChart
                    title="Revenue Trend"
                    items={revenueTrend}
                    labelKey="period"
                    valueKey="revenue"
                    currency
                />

                <BarChart
                    title="User Growth"
                    items={growthTrend}
                    labelKey="period"
                    valueKey="newUsers"
                />
            </div>

            {/* Template Performance */}
            <BarChart
                title="Template Performance"
                items={templatePerformance}
                labelKey="title"
                valueKey="totalGifts"
            />
        </div>
    )
}

export default Analytics
